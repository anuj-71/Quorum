import type { AgentOpinion, AgentRole, AuditLogEntry, CandidateProfile } from '../types';
import { PROMPTS } from '../data/defaultPrompts';
import { executeLlmCall } from './llmClient';
import { validateQuotesList } from './citationValidator';

export interface EvaluationResult {
  opinions: Record<AgentRole, AgentOpinion>;
  auditLogs: AuditLogEntry[];
}

export async function runIsolatedAgentEvaluations(
  candidate: CandidateProfile,
  onProgress?: (role: AgentRole, status: 'dispatched' | 'completed') => void
): Promise<EvaluationResult> {
  const roles: AgentRole[] = ['technical', 'hr', 'hiring_manager', 'skeptic'];
  const auditLogs: AuditLogEntry[] = [];
  const opinions: Partial<Record<AgentRole, AgentOpinion>> = {};

  async function evaluate(role: AgentRole) {
    onProgress?.(role, 'dispatched');

    const promptPayload = `
CANDIDATE DOSSIER:
Name: ${candidate.name}
Role: ${candidate.targetRole}
Experience: ${candidate.experienceYears} years
Education: ${candidate.education}
Company: ${candidate.currentCompany}

RESUME:
${candidate.resumeRawText}

INTERVIEW TRANSCRIPT:
${candidate.transcriptRawText}
    `.trim();

    let systemPrompt = PROMPTS.technicalAgent;
    if (role === 'hr') systemPrompt = PROMPTS.hrAgent;
    if (role === 'hiring_manager') systemPrompt = PROMPTS.hiringManagerAgent;
    if (role === 'skeptic') systemPrompt = PROMPTS.skepticAgent;

    const { text, auditLog } = await executeLlmCall(promptPayload, systemPrompt, {
      callType: 'AGENT_ISOLATION_EVAL',
      agentRole: role
    });

    auditLogs.push(auditLog);

    let parsedOpinion: AgentOpinion | null = null;
    try {
      if (text && text !== '{}') {
        const json = JSON.parse(text);
        if (json.score !== undefined && json.summaryHeadline) {
          // Code-enforced evidence validation against source documents
          const validatedStrengths = validateQuotesList(json.strengths, candidate.resumeRawText, candidate.transcriptRawText);
          const validatedConcerns = validateQuotesList(json.concerns, candidate.resumeRawText, candidate.transcriptRawText);
          const validatedRedFlags = json.redFlags ? validateQuotesList(json.redFlags, candidate.resumeRawText, candidate.transcriptRawText) : undefined;

          parsedOpinion = {
            ...json,
            agentRole: role,
            strengths: validatedStrengths,
            concerns: validatedConcerns,
            redFlags: validatedRedFlags,
            executionTimestamp: auditLog.completedAt,
            isolationHash: `ISO-${role.slice(0, 3).toUpperCase()}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`
          };
        }
      }
    } catch {
      throw new Error('A panel response could not be read.');
    }
    if (!parsedOpinion) throw new Error('A panel response was incomplete.');

    opinions[role] = parsedOpinion;
    onProgress?.(role, 'completed');
  }

  for (let i = 0; i < roles.length; i += 2) {
    await Promise.all(roles.slice(i, i + 2).map(evaluate));
  }

  return {
    opinions: opinions as Record<AgentRole, AgentOpinion>,
    auditLogs
  };
}
