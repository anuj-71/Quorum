/**
 * Quorum â€” Secure Backend API Server
 *
 * This server is the ONLY place that touches the GEMINI_API_KEY.
 * The key is loaded from .env (gitignored) and never sent to the browser.
 * Key transport uses the secure 'x-goog-api-key' request header.
 * The frontend calls /api/llm â€” the key is injected here server-side.
 */

import 'dotenv/config';
import { createHash, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { getResponseSchema } from './response-schemas.js';

// 1. Startup Validation: Port
const rawPort = process.env.PORT || '3001';
const parsedPort = parseInt(rawPort, 10);
if (isNaN(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
  console.error(`[QUORUM SERVER] FATAL: Invalid PORT specified in environment: "${rawPort}". Must be 1-65535.`);
  process.exit(1);
}
const PORT = parsedPort;

// 2. Startup Validation: Gemini Model & Key
const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim();
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.1-flash-lite';

const VALID_MODEL_PATTERN = /^gemini-[a-zA-Z0-9.-]+$/;
if (![GEMINI_MODEL, FALLBACK_MODEL].every(model => VALID_MODEL_PATTERN.test(model))) {
  console.error('[QUORUM SERVER] Gemini model settings must be Gemini model identifiers.');
  process.exit(1);
}

if (!GEMINI_API_KEY) console.warn('[QUORUM SERVER] Sample mode. Set GEMINI_API_KEY to enable live interviews.');

const app = express();
app.disable('x-powered-by');

const production = process.env.NODE_ENV === 'production';
const accessPassword = process.env.DEPLOY_ACCESS_PASSWORD;
if (production && GEMINI_API_KEY && !accessPassword) {
  throw new Error('Set DEPLOY_ACCESS_PASSWORD before hosting live interviews.');
}

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
if (accessPassword) {
  const digest = value => createHash('sha256').update(value).digest();
  const expected = digest('quorum:' + accessPassword);
  app.use((req, res, next) => {
    const authorization = req.get('Authorization') ?? '';
    if (authorization.startsWith('Basic ')) {
      const supplied = Buffer.from(authorization.slice(6), 'base64').toString('utf8');
      if (timingSafeEqual(digest(supplied), expected)) return next();
    }
    res.set('WWW-Authenticate', 'Basic realm="Quorum", charset="UTF-8"');
    res.status(401).send('Sign in to Quorum.');
  });
}

// 3. CORS Configuration
const allowedOrigins = [
  process.env.ALLOWED_ORIGIN || 'http://localhost:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173'
];

if (!production) app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. same-origin proxy, curl, mobile)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    methods: ['GET', 'POST', 'OPTIONS']
  })
);

app.use(express.json({ limit: '128kb' }));

// 4. Rate Limiting: 60 requests/minute per IP
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests from this client. Rate limit exceeded (60 req/min).',
    mode: 'RATE_LIMITED',
    text: '{}'
  }
});

app.use('/api/', apiLimiter);

/**
 * GET /api/status
 * Returns whether the server has a valid API key configured.
 * The key itself is NEVER included in the response.
 */
app.get('/api/status', (_req, res) => {
  res.json({
    mode: GEMINI_API_KEY ? 'LIVE_GEMINI' : 'OFFLINE_DEMO',
    model: GEMINI_API_KEY ? GEMINI_MODEL : null,
    keyConfigured: !!GEMINI_API_KEY
  });
});

/**
 * POST /api/llm
 * Proxies a structured LLM call to Gemini API using x-goog-api-key header.
 *
 * Request body: { systemPrompt: string, prompt: string, callType: string, agentRole?: string }
 * Response:     { text: string, modelUsed: string, durationMs: number, inputTokenCount: number, outputTokenCount: number }
 */
app.post('/api/llm', async (req, res) => {
  const { systemPrompt, prompt, callType } = req.body ?? {};

  if (typeof systemPrompt !== 'string' || typeof prompt !== 'string' || !systemPrompt.trim() || !prompt.trim()) {
    return res.status(400).json({ error: 'A system prompt and an interview prompt are required.' });
  }

  // If no key is configured, return a clear offline signal
  if (!GEMINI_API_KEY) {
    return res.status(503).json({ error: 'The Gemini API key is not configured.' });
  }

  const startTime = Date.now();
  const disconnected = new AbortController();
  res.once('close', () => {
    if (!res.writableEnded) disconnected.abort();
  });

  const responseJsonSchema = getResponseSchema(callType);
  const models = [...new Set([GEMINI_MODEL, FALLBACK_MODEL])];
  const attemptPlan = [
    { model: models[0], timeout: 18000 },
    { model: models[1] ?? models[0], timeout: 20000 },
    { model: models[0], timeout: 22000 }
  ];
  const gatewayDeadline = AbortSignal.any([disconnected.signal, AbortSignal.timeout(66000)]);
  let lastStatus = null;
  let lastIncomplete = false;
  for (const [attempt, { model, timeout }] of attemptPlan.entries()) {
    const isLastAttempt = attempt === attemptPlan.length - 1;
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const body = JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: {
        responseMimeType: 'application/json',
        ...(responseJsonSchema ? { responseJsonSchema } : {}),
        maxOutputTokens: 2048,
        temperature: 0.2,
        ...(model.startsWith('gemini-3.') && model.includes('flash')
          ? { thinkingConfig: { thinkingLevel: 'LOW' } } : {})
      }
    });
    const requestDeadline = AbortSignal.timeout(timeout);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
        body,
        signal: AbortSignal.any([gatewayDeadline, requestDeadline])
      });
      if (response.ok) {
        const data = await response.json();
        const candidate = data.candidates?.[0];
        const text = candidate?.content?.parts?.filter(part => !part.thought)
          .map(part => part.text ?? '').join('').trim();
        if (!text || candidate.finishReason !== 'STOP') {
          lastIncomplete = true;
          console.warn(`Gemini incomplete response from ${model}: finishReason=${candidate?.finishReason ?? 'missing'}`);
          if (isLastAttempt) {
            return res.status(502).json({ error: 'Gemini did not finish the response.' });
          }
        } else {
          return res.json({
            text,
            modelUsed: model,
            mode: 'LIVE_GEMINI',
            durationMs: Date.now() - startTime,
            inputTokenCount: data.usageMetadata?.promptTokenCount ?? null,
            outputTokenCount: data.usageMetadata?.candidatesTokenCount ?? null
          });
        }
      } else {
        lastStatus = response.status;
        await response.body?.cancel();
        const retryable = [404, 429, 500, 502, 503, 504].includes(response.status);
        const canSwitchModel = response.status === 404 && models.length > 1;
        console.warn(`Gemini generation HTTP status from ${model}: ${response.status}`);
        if ((!retryable || (response.status === 404 && !canSwitchModel)) || isLastAttempt) {
          return res.status(response.status === 429 ? 429 : 502)
            .json({ error: `Gemini returned HTTP ${response.status}.` });
        }
      }
    } catch (error) {
      if (disconnected.signal.aborted) return;
      const timedOut = requestDeadline.aborted || gatewayDeadline.aborted;
      console.warn(`Gemini generation ended for ${model}:`, timedOut ? 'timeout' : (error?.name ?? 'network error'));
      if (isLastAttempt || gatewayDeadline.aborted) {
        return res.status(timedOut ? 504 : 502).json({
          error: timedOut ? 'Gemini timed out after retries.' : 'Could not reach Gemini.'
        });
      }
    }
    try {
      await delay(500 * (attempt + 1) + Math.floor(Math.random() * 350), undefined, { signal: gatewayDeadline });
    } catch {
      if (disconnected.signal.aborted) return;
      if (lastIncomplete) return res.status(502).json({ error: 'Gemini did not finish the response.' });
      if (lastStatus) return res.status(lastStatus === 429 ? 429 : 502).json({ error: `Gemini returned HTTP ${lastStatus}.` });
      return res.status(504).json({ error: 'Gemini timed out after retries.' });
    }
  }
});

if (production) {
  app.use(express.static(fileURLToPath(new URL('../dist/', import.meta.url))));
}

app.listen(PORT, process.env.HOST || '127.0.0.1', () => {
  console.log(`[QUORUM SERVER] Running on http://localhost:${PORT}`);
  console.log(`[QUORUM SERVER] Mode: ${GEMINI_API_KEY ? 'LIVE_GEMINI' : 'OFFLINE_DEMO'}`);
});
