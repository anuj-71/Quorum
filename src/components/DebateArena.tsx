import React from 'react';
import { ArrowRight, ArrowUpRight, ShieldAlert, CheckCircle2, AlertTriangle, MessageSquare } from 'lucide-react';
import type { DebateTurn, EvidenceQuote } from '../types';
import { AGENT_CONFIGS } from '../data/defaultPrompts';

interface DebateArenaProps {
  turns: DebateTurn[];
  activeTurnIndex: number;
  onSelectCitation: (quote: EvidenceQuote) => void;
  activeCitation: EvidenceQuote | null;
}

const getActionBadge = (action: DebateTurn['action']) => {
  switch (action) {
    case 'RAISE_VETO':
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 text-rose-800 border border-rose-200 rounded-full text-[10px] font-medium"><ShieldAlert size={11} /> Veto raised</span>;
    case 'CHALLENGE':
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 text-rose-800 border border-rose-200 rounded-full text-[10px] font-medium">Challenge</span>;
    case 'CONCEDE':
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-[10px] font-medium"><CheckCircle2 size={11} /> Concession</span>;
    case 'SUPPORT':
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#eef6f5] text-[#134e4a] border border-[#cce3df] rounded-full text-[10px] font-medium">Support</span>;
    case 'COUNTER_EVIDENCE':
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-[10px] font-medium"><AlertTriangle size={11} /> Counter-evidence</span>;
    default:
      return <span className="inline-flex items-center px-2 py-0.5 bg-[#f3f1ec] text-[#57534e] border border-[#e6e2da] rounded-full text-[10px] font-medium capitalize">{action.toLowerCase().replace(/_/g, ' ')}</span>;
  }
};

export const DebateArena: React.FC<DebateArenaProps> = ({
  turns,
  activeTurnIndex,
  onSelectCitation,
  activeCitation
}) => {
  return (
    <div className="flex flex-col w-full h-full bg-white rounded-2xl border border-[#e6e2da] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#efece6] bg-[#faf9f6] shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare size={15} className="text-[#134e4a]" />
          <h3 className="text-xs font-semibold text-[#1a1a18]">Deliberation transcript</h3>
        </div>
        <span className="text-[11px] font-mono text-[#78716c]">
          Round {turns[turns.length - 1]?.roundNumber || 1} · {turns.length} turns
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 custom-scrollbar bg-white">
        {turns.map((turn, index) => {
          const speakerConfig = AGENT_CONFIGS[turn.speaker];
          const targetConfig = turn.targetAgent ? AGENT_CONFIGS[turn.targetAgent] : null;
          const isActiveSpeaking = activeTurnIndex === index;

          return (
            <div
              key={turn.id || index}
              className={`flex flex-col max-w-[94%] ${
                turn.speaker === 'hiring_manager' || turn.speaker === 'hr' ? 'ml-auto items-end' : 'items-start'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1.5 text-xs">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: speakerConfig.neonColor }} />
                <span className="font-semibold text-[#1a1a18]">{speakerConfig.displayName}</span>
                {targetConfig && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#78716c]">
                    <ArrowRight size={10} />
                    {targetConfig.displayName}
                  </span>
                )}
              </div>

              <div
                className={`p-3.5 rounded-xl border text-[13px] leading-relaxed transition-colors ${
                  isActiveSpeaking
                    ? 'bg-[#eef6f5] border-[#134e4a] text-[#1a1a18]'
                    : 'bg-[#faf9f6] border-[#e6e2da] text-[#292524]'
                }`}
              >
                <div className="mb-2">{getActionBadge(turn.action)}</div>
                <div className="whitespace-pre-wrap">{turn.statement}</div>

                {turn.stanceShift && (
                  <div className="mt-3 p-2.5 bg-white border border-[#e6e2da] rounded-lg text-xs">
                    <span className="font-mono font-medium text-[#134e4a] block mb-0.5">
                      Score updated: {turn.stanceShift.previousScore.toFixed(1)} → {turn.stanceShift.newScore.toFixed(1)}
                    </span>
                    <p className="text-[#57534e]">{turn.stanceShift.reasonForShift}</p>
                  </div>
                )}

                {turn.citedQuotes && turn.citedQuotes.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-[#e6e2da] flex flex-wrap gap-1.5">
                    {turn.citedQuotes.map((q, qIdx) => {
                      const isActive = activeCitation?.quoteText === q.quoteText;
                      return (
                        <button
                          key={qIdx}
                          type="button"
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#134e4a] text-white border-[#134e4a]'
                              : 'bg-white text-[#57534e] border-[#e6e2da] hover:border-[#134e4a]'
                          }`}
                          onClick={() => onSelectCitation(q)}
                        >
                          <span className="font-mono font-medium">L{q.lineNumber}</span>
                          <span className="truncate max-w-[160px]">"{q.quoteText}"</span>
                          <ArrowUpRight size={11} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
