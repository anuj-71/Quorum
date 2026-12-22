import type { AuditLogEntry, AgentRole } from '../types';

export type ServerMode = 'LIVE_GEMINI' | 'OFFLINE_DEMO' | 'WAKING';

const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) || '').replace(/\/$/, '');

export async function fetchServerStatus(retriesLeft = 3): Promise<ServerMode> {
  try {
    const response = await fetch(`${API_BASE}/api/status`, { signal: AbortSignal.timeout(8000) });
    if (response.ok && (await response.json()).keyConfigured === true) return 'LIVE_GEMINI';
    if ([502, 503, 504].includes(response.status) && retriesLeft > 0) {
      await new Promise((r) => setTimeout(r, 4000));
      return fetchServerStatus(retriesLeft - 1);
    }
  } catch {
    if (retriesLeft > 0) {
      await new Promise((r) => setTimeout(r, 4000));
      return fetchServerStatus(retriesLeft - 1);
    }
  }
  return 'OFFLINE_DEMO';
}

export async function executeLlmCall(
  prompt: string,
  systemPrompt: string,
  options: { callType: AuditLogEntry['callType']; agentRole?: AgentRole; signal?: AbortSignal }
): Promise<{ text: string; auditLog: AuditLogEntry }> {
  const dispatchedAt = new Date().toISOString();
  const response = await fetch(`${API_BASE}/api/llm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, systemPrompt, callType: options.callType }),
    signal: AbortSignal.any([AbortSignal.timeout(82000), ...(options.signal ? [options.signal] : [])])
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(typeof error?.error === 'string' ? error.error : 'Could not complete the Gemini request.');
  }
  const result = await response.json();
  if (result.mode !== 'LIVE_GEMINI' || typeof result.text !== 'string' || !result.text.trim()) {
    throw new Error('The AI provider did not return a result.');
  }
  return {
    text: result.text,
    auditLog: {
      id: crypto.randomUUID(),
      callType: options.callType,
      agentRole: options.agentRole,
      dispatchedAt,
      completedAt: new Date().toISOString(),
      durationMs: result.durationMs,
      inputTokenCount: result.inputTokenCount,
      outputTokenCount: result.outputTokenCount,
      isolationGuaranteed: false,
      modelUsed: result.modelUsed
    }
  };
}
