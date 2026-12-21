// Use a server-owned response schema for every panel and debate call.
const text = { type: 'string' };
const score = { type: 'number', minimum: 1, maximum: 10 };
const citation = {
  type: 'object',
  properties: {
    quoteText: text,
    source: { type: 'string', enum: ['resume', 'transcript'] },
    lineNumber: { type: 'integer', minimum: 1 },
    commentary: text,
    evidenceStatus: { type: 'string', enum: ['sufficient', 'insufficient', 'unverified'] }
  },
  required: ['quoteText', 'source', 'lineNumber', 'commentary', 'evidenceStatus']
};
const citations = { type: 'array', items: citation, maxItems: 3 };

const opinion = {
  type: 'object',
  properties: {
    score,
    confidence: { type: 'number', minimum: 0, maximum: 1 },
    verdict: { type: 'string', enum: ['STRONG_HIRE', 'HIRE', 'LEAN_HIRE', 'LEAN_NO_HIRE', 'NO_HIRE', 'CRITICAL_VETO'] },
    summaryHeadline: text,
    detailedAnalysis: text,
    strengths: citations,
    concerns: citations,
    redFlags: citations
  },
  required: ['score', 'confidence', 'verdict', 'summaryHeadline', 'detailedAnalysis', 'strengths', 'concerns']
};

const debate = {
  type: 'object',
  properties: {
    action: { type: 'string', enum: ['CHALLENGE', 'SUPPORT', 'CONCEDE', 'DEFEND', 'COUNTER_EVIDENCE', 'CLARIFY'] },
    statement: text,
    citedQuotes: citations,
    stanceShift: {
      type: ['object', 'null'],
      properties: { previousScore: score, newScore: score, reasonForShift: text },
      required: ['previousScore', 'newScore', 'reasonForShift']
    }
  },
  required: ['action', 'statement', 'citedQuotes']
};

export function getResponseSchema(callType) {
  if (callType === 'AGENT_ISOLATION_EVAL') return opinion;
  if (callType === 'DEBATE_TURN' || callType === 'RECRUITER_INTERJECTION') return debate;
}
