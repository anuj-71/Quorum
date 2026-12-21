import type { AuditLogEntry, AgentRole } from '../types';

export type ServerMode = 'LIVE_GEMINI' | 'OFFLINE_DEMO';

export async function fetchServerStatus(): Promise<ServerMode> {
  try {
    const response = await fetch('/api/status', { signal: AbortSignal.timeout(5000) });
    if (response.ok && (await response.json()).keyConfigured === true) return 'LIVE_GEMINI';
  } catch {
    // The static sample workspace has no API server.
  }
  return 'OFFLINE_DEMO';
}

export async function executeLlmCall(
  prompt: string,
  systemPrompt: string,
  options: { callType: AuditLogEntry['callType']; agentRole?: AgentRole; signal?: AbortSignal }
): Promise<{ text: string; auditLog: AuditLogEntry }> {
  const dispatchedAt = new Date().toISOString();
  const response = await fetch('/api/llm', {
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
