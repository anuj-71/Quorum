import type { AgentOpinion, AgentRole, CandidateProfile, DebateTurn } from '../types';
import { executeLlmCall } from './llmClient';
import { PROMPTS } from '../data/defaultPrompts';
import { validateQuotesList } from './citationValidator';

/**
 * Executes a sequential multi-agent debate where each turn is an independent LLM call
 * made specifically by the speaking agent reacting to prior turns, source evidence,
 * and their own initial evaluation.
 */
export async function generateDebateTurns(
  candidate: CandidateProfile,
  opinions: Record<AgentRole, AgentOpinion>
): Promise<DebateTurn[]> {
  const turns: DebateTurn[] = [];

  // Track dynamic current scores across turns as agents concede or harden positions
  const currentScores: Record<AgentRole, number> = {
    technical: opinions.technical?.score ?? 5.0,
    hr: opinions.hr?.score ?? 5.0,
    hiring_manager: opinions.hiring_manager?.score ?? 5.0,
    skeptic: opinions.skeptic?.score ?? 5.0
  };

  // Determine sequential cross-examination sequence
  const sequence: Array<{ speaker: AgentRole; target: AgentRole; round: number }> = [
    { speaker: 'skeptic', target: 'technical', round: 1 },
    { speaker: 'technical', target: 'skeptic', round: 1 },
    { speaker: 'hr', target: 'hiring_manager', round: 2 },
    { speaker: 'hiring_manager', target: 'technical', round: 2 },
    { speaker: 'skeptic', target: 'hiring_manager', round: 3 }
  ];

  for (let i = 0; i < sequence.length; i++) {
    const step = sequence[i];
    const speakerOpinion = opinions[step.speaker];
    const targetOpinion = opinions[step.target];

    // Format all previous turns into conversational context
    const priorTurnsFormatted = turns
      .map(
        (t) =>
          `[Round ${t.roundNumber}] ${t.speaker.toUpperCase()} -> ${
            t.targetAgent ? t.targetAgent.toUpperCase() : 'PANEL'
          } (${t.action}): "${t.statement}" ${
            t.stanceShift
              ? `[STANCE SHIFT: Score changed from ${t.stanceShift.previousScore} to ${t.stanceShift.newScore} because: "${t.stanceShift.reasonForShift}"]`
              : ''
          }`
      )
      .join('\n\n');

    // Pass the speaker's own initial evaluation, target's initial evaluation, evidence, and prior discussion
    const promptPayload = `
CANDIDATE: ${candidate.name} (Target Role: ${candidate.targetRole})

SOURCE EVIDENCE DOSSIER:
Resume Snippet:
${candidate.resumeRawText.slice(0, 1200)}

Transcript Snippet:
${candidate.transcriptRawText.slice(0, 1600)}

YOUR INITIAL EVALUATION (${step.speaker.toUpperCase()}):
- Score: ${speakerOpinion?.score}/10 (Verdict: ${speakerOpinion?.verdict})
- Headline: "${speakerOpinion?.summaryHeadline}"
- Core Strengths: ${speakerOpinion?.strengths.map((s) => `"${s.quoteText}" (Line ${s.lineNumber})`).join('; ') || 'None'}
- Core Concerns: ${speakerOpinion?.concerns.map((c) => `"${c.quoteText}" (Line ${c.lineNumber})`).join('; ') || 'None'}

TARGET AGENT TO ADDRESS (${step.target.toUpperCase()}):
- Score: ${targetOpinion?.score}/10 (Verdict: ${targetOpinion?.verdict})
- Headline: "${targetOpinion?.summaryHeadline}"

PRIOR DEBATE TURNS SO FAR:
${priorTurnsFormatted || 'None. You are initiating the opening challenge of the cross-examination.'}

YOUR CURRENT ROLE MANDATE:
You are the ${step.speaker.toUpperCase()} agent. Address the ${step.target.toUpperCase()} agent directly in response to what they stated or their initial position.
You must independently evaluate if their points are valid based on the source text:
- If challenged with verifiable evidence or flaws you overlooked, decide whether to DEFEND your position with counter-evidence or CONCEDE and revise your score.
- If challenging, point directly to a verifiable flaw, contradiction, or gap in the transcript/resume.
- If you change your score, populate the "stanceShift" field with your previous score, your new score, and the exact reason for the shift. If your score does not change, set "stanceShift": null.

OUTPUT MUST BE VALID JSON ONLY matching this exact schema:
{
  "action": "CHALLENGE" | "SUPPORT" | "CONCEDE" | "DEFEND" | "COUNTER_EVIDENCE",
  "statement": "Your verbatim spoken statement to @${step.target.toUpperCase()} (2-4 sentences, sharp, authentic, professional).",
  "citedQuotes": [
    {
      "quoteText": "verbatim quote from source text",
      "source": "resume" | "transcript",
      "lineNumber": 1,
      "relevanceScore": 0.95,
      "verifiability": "VERIFIED" | "DISPUTED" | "UNVERIFIABLE" | "INSUFFICIENT_DATA",
      "evidenceStatus": "sufficient" | "insufficient" | "unverified",
      "commentary": "brief note on significance"
    }
  ],
  "stanceShift": null
}

Or if revising score:
"stanceShift": {
  "previousScore": ${currentScores[step.speaker]},
  "newScore": 7.2,
  "reasonForShift": "Specific reason explaining why you conceded or adjusted your score"
}
`.trim();

    let systemPrompt = PROMPTS.technicalAgent;
    if (step.speaker === 'hr') systemPrompt = PROMPTS.hrAgent;
    if (step.speaker === 'hiring_manager') systemPrompt = PROMPTS.hiringManagerAgent;
    if (step.speaker === 'skeptic') systemPrompt = PROMPTS.skepticAgent;

    let parsedTurn: DebateTurn | null = null;
    try {
      const { text } = await executeLlmCall(promptPayload, systemPrompt, {
        callType: 'DEBATE_TURN',
        agentRole: step.speaker
      });

      if (text && text !== '{}') {
        const json = JSON.parse(text);
        if (json.statement) {
          // Code-enforced citation validation against candidate source text
          const validatedQuotes = validateQuotesList(json.citedQuotes, candidate.resumeRawText, candidate.transcriptRawText);

          parsedTurn = {
            id: `turn-${Date.now()}-${turns.length}`,
            roundNumber: step.round,
            speaker: step.speaker,
            targetAgent: step.target,
            action: json.action || 'CHALLENGE',
            statement: json.statement,
            citedQuotes: validatedQuotes,
            stanceShift: json.stanceShift || undefined,
            audioDurationSec: Math.max(10, Math.floor(json.statement.length / 15))
          };

          if (json.stanceShift?.newScore !== undefined) {
            currentScores[step.speaker] = json.stanceShift.newScore;
          }
        }
      }
    } catch (error) {
      throw new Error('A debate turn failed.', { cause: error });
    }
    if (!parsedTurn) throw new Error('A debate response was incomplete.');

    turns.push(parsedTurn);
  }

  return turns;
}

export async function handleRecruiterInterjection(
  userQuestion: string,
  candidate: CandidateProfile,
  opinions: Record<AgentRole, AgentOpinion>,
  existingTurns: DebateTurn[]
): Promise<DebateTurn[]> {
  const nextRound =
    existingTurns.length > 0 ? existingTurns[existingTurns.length - 1].roundNumber + 1 : 4;

  const results: DebateTurn[] = [];

  // Sequential Call 1: Hiring Manager reacts to Executive Recruiter question
  const prompt1 = `
CANDIDATE: ${candidate.name} (Role: ${candidate.targetRole})
CURRENT PANEL STANDINGS:
- Technical (Evelyn): ${opinions.technical?.score}/10
- HR (Marcus): ${opinions.hr?.score}/10
- Hiring Manager (Sarah): ${opinions.hiring_manager?.score}/10
- Skeptic (Victor): ${opinions.skeptic?.score}/10

The Executive Recruiter (5th Chair) just interjected into the deliberation with this directive/question:
"${userQuestion}"

YOUR ROLE: You are Sarah Chen (Director of Engineering & Business ROI).
Respond directly to the Executive Recruiter's question from your perspective on execution milestones, ramp-up time, and business risk.
OUTPUT VALID JSON ONLY:
{
  "action": "CLARIFY" | "SUPPORT" | "CHALLENGE" | "DEFEND",
  "statement": "Your verbatim spoken response (2-3 sentences).",
  "citedQuotes": []
}
  `.trim();

  let turn1: DebateTurn | null = null;
  try {
    const { text } = await executeLlmCall(prompt1, PROMPTS.hiringManagerAgent, {
      callType: 'RECRUITER_INTERJECTION',
      agentRole: 'hiring_manager'
    });
    if (text && text !== '{}') {
      const parsed = JSON.parse(text);
      if (parsed.statement) {
        turn1 = {
          id: `interject-${Date.now()}-1`,
          roundNumber: nextRound,
          speaker: 'hiring_manager',
          targetAgent: 'technical',
          action: parsed.action || 'CLARIFY',
          statement: parsed.statement,
          citedQuotes: validateQuotesList(parsed.citedQuotes, candidate.resumeRawText, candidate.transcriptRawText),
          audioDurationSec: Math.max(10, Math.floor(parsed.statement.length / 15))
        };
      }
    }
  } catch (error) {
    throw new Error('The panel could not answer the question.', { cause: error });
  }
  if (!turn1) throw new Error('The panel response was incomplete.');
  results.push(turn1);

  // Sequential Call 2: HR reacts to BOTH Recruiter question and Hiring Manager's response
  const prompt2 = `
CANDIDATE: ${candidate.name} (Role: ${candidate.targetRole})
RECRUITER'S QUESTION: "${userQuestion}"

PRIOR RESPONSE FROM HIRING MANAGER (Sarah Chen):
"${turn1.statement}"

YOUR ROLE: You are Marcus Sterling (VP of People & Culture).
React to Sarah's proposed strategy and the Recruiter's question from a culture, retention, and team safety standpoint.
OUTPUT VALID JSON ONLY:
{
  "action": "CHALLENGE" | "SUPPORT" | "CLARIFY" | "DEFEND",
  "statement": "Your verbatim spoken response (2-3 sentences).",
  "citedQuotes": []
}
  `.trim();

  let turn2: DebateTurn | null = null;
  try {
    const { text } = await executeLlmCall(prompt2, PROMPTS.hrAgent, {
      callType: 'RECRUITER_INTERJECTION',
      agentRole: 'hr'
    });
    if (text && text !== '{}') {
      const parsed = JSON.parse(text);
      if (parsed.statement) {
        turn2 = {
          id: `interject-${Date.now()}-2`,
          roundNumber: nextRound,
          speaker: 'hr',
          targetAgent: 'hiring_manager',
          action: parsed.action || 'CHALLENGE',
          statement: parsed.statement,
          citedQuotes: validateQuotesList(parsed.citedQuotes, candidate.resumeRawText, candidate.transcriptRawText),
          audioDurationSec: Math.max(10, Math.floor(parsed.statement.length / 15))
        };
      }
    }
  } catch (error) {
    throw new Error('The panel could not answer the question.', { cause: error });
  }
  if (!turn2) throw new Error('The panel response was incomplete.');
  results.push(turn2);

  return results;
}
