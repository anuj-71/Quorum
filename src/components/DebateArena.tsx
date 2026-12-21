import React from 'react';
import { Swords, ArrowRight, ExternalLink, ShieldAlert, CheckCircle2, AlertTriangle, MessageSquare } from 'lucide-react';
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
      return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-rose-100 text-rose-900 border-2 border-rose-400 rounded-md text-[11px] uppercase font-extrabold font-mono shadow-2xs"><ShieldAlert size={12} /> RAISING CRITICAL VETO</span>;
    case 'CHALLENGE':
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 text-rose-800 border border-rose-300 rounded text-[10px] uppercase font-bold font-mono"><Swords size={11} /> CHALLENGING</span>;
    case 'CONCEDE':
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded text-[10px] uppercase font-bold font-mono"><CheckCircle2 size={11} /> CONCEDING POINT</span>;
    case 'SUPPORT':
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-800 border border-indigo-200 rounded text-[10px] uppercase font-bold font-mono"><ArrowRight size={11} /> SUPPORTING</span>;
    case 'COUNTER_EVIDENCE':
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-300 rounded text-[10px] uppercase font-bold font-mono"><AlertTriangle size={11} /> COUNTER-EVIDENCE</span>;
    default:
      return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-50 text-gray-700 border border-gray-200 rounded text-[10px] uppercase font-bold font-mono">{action}</span>;
  }
};

export const DebateArena: React.FC<DebateArenaProps> = ({
  turns,
  activeTurnIndex,
  onSelectCitation,
  activeCitation
}) => {
  return (
    <div className="flex flex-col w-full h-full bg-white rounded-lg border border-[#d9e3ee] overflow-hidden shadow-2xs">
      {/* Header */}
      <div className="flex items-center justify-between p-3.5 px-4 border-b border-[#d9e3ee] bg-[#f4f7fb] sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <MessageSquare size={16} className="text-[#153e62]" />
          <h3 className="text-xs font-bold text-[#17283b]">Multi-Agent Live Deliberation</h3>
        </div>
        <div className="text-[10px] font-mono text-[#485a6f] bg-white px-2.5 py-0.5 rounded border border-[#d9e3ee]">
          Round {turns[turns.length - 1]?.roundNumber || 1} • {turns.length} Turns
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-white">
        {turns.map((turn, index) => {
          const speakerConfig = AGENT_CONFIGS[turn.speaker];
          const targetConfig = turn.targetAgent ? AGENT_CONFIGS[turn.targetAgent] : null;
          const isActiveSpeaking = activeTurnIndex === index;

          return (
            <div
              key={turn.id || index}
              className={`flex flex-col max-w-[90%] ${
                turn.speaker === 'hiring_manager' || turn.speaker === 'hr' ? 'self-end items-end' : 'self-start items-start'
              }`}
            >
              {/* Speaker Label */}
              <div className={`flex items-center gap-1.5 mb-1 text-xs ${
                turn.speaker === 'hiring_manager' || turn.speaker === 'hr' ? 'flex-row-reverse' : 'flex-row'
              }`}>
                <span className="font-bold text-[#17283b]">
                  {speakerConfig.displayName}
                </span>
                {targetConfig && (
                  <span className="flex items-center gap-1 text-[10px] text-[#485a6f]">
                    <ArrowRight size={10} />
                    <span className="font-medium">@{targetConfig.displayName}</span>
                  </span>
                )}
              </div>

              {/* Message Card */}
              <div
                className={`p-3.5 rounded-lg border text-xs leading-relaxed transition-all ${
                  turn.speaker === 'hiring_manager' || turn.speaker === 'hr'
                    ? 'bg-[#edf3fa] border-[#d9dff5] text-[#17283b]'
                    : 'bg-[#f4f7fb] border-[#d9e3ee] text-[#17283b]'
                } ${isActiveSpeaking ? 'ring-2 ring-[#153e62] shadow-md' : ''}`}
              >
                {/* Action Badge */}
                <div className="mb-2">
                  {getActionBadge(turn.action)}
                </div>

                {/* Statement */}
                <div className="text-xs text-[#17283b] whitespace-pre-wrap">
                  {turn.statement}
                </div>

                {/* Stance Shift */}
                {turn.stanceShift && (
                  <div className="mt-2.5 p-2 bg-indigo-50 border border-indigo-200 rounded-md text-[11px]">
                    <span className="font-bold text-[#153e62] font-mono block mb-0.5">
                      Opinion Shift: {turn.stanceShift.previousScore.toFixed(1)} ➔ {turn.stanceShift.newScore.toFixed(1)}
                    </span>
                    <p className="text-zinc-700 italic">"{turn.stanceShift.reasonForShift}"</p>
                  </div>
                )}

                {/* Citations */}
                {turn.citedQuotes && turn.citedQuotes.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-[#d9e3ee] flex flex-wrap gap-1.5">
                    {turn.citedQuotes.map((q, qIdx) => {
                      const isActive = activeCitation?.quoteText === q.quoteText;
                      return (
                        <button
                          key={qIdx}
                          type="button"
                          className={`flex items-center gap-1 px-2 py-1 rounded border text-[10px] transition-all cursor-pointer ${
                            isActive ? 'bg-[#153e62] text-white border-[#153e62]' : 'bg-white text-[#485a6f] border-[#d9e3ee] hover:border-[#153e62]'
                          }`}
                          onClick={() => onSelectCitation(q)}
                        >
                          <span className="font-mono font-bold">L{q.lineNumber}</span>
                          <span className="truncate max-w-[150px]">"{q.quoteText}"</span>
                          <ExternalLink size={9} />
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
