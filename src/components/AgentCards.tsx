import React from 'react';
import { Cpu, Users, Briefcase, ShieldAlert, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import type { AgentOpinion, AgentRole, EvidenceQuote } from '../types';
import { AGENT_CONFIGS } from '../data/defaultPrompts';

interface AgentCardsProps {
  opinions: Record<AgentRole, AgentOpinion>;
  onSelectCitation: (quote: EvidenceQuote) => void;
  activeCitation: EvidenceQuote | null;
}

const getAgentIcon = (role: AgentRole) => {
  switch (role) {
    case 'technical': return <Cpu size={15} className="text-[#0f766e]" />;
    case 'hr': return <Users size={15} className="text-[#0369a1]" />;
    case 'hiring_manager': return <Briefcase size={15} className="text-[#b45309]" />;
    case 'skeptic': return <ShieldAlert size={15} className="text-[#be123c]" />;
  }
};

const getVerdictBadge = (verdict: AgentOpinion['verdict']) => {
  switch (verdict) {
    case 'STRONG_HIRE':
    case 'HIRE':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'LEAN_HIRE':
      return 'bg-[#eef6f5] text-[#134e4a] border-[#cce3df]';
    case 'LEAN_NO_HIRE':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'NO_HIRE':
    case 'CRITICAL_VETO':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    default:
      return 'bg-[#f3f1ec] text-[#57534e] border-[#e6e2da]';
  }
};

export const AgentCards: React.FC<AgentCardsProps> = ({
  opinions,
  onSelectCitation,
  activeCitation
}) => {
  const roles: AgentRole[] = ['technical', 'hr', 'hiring_manager', 'skeptic'];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 w-full pb-8 fade-in">
      {roles.map((role) => {
        const opinion = opinions[role];
        const config = AGENT_CONFIGS[role];
        if (!opinion) return null;

        const totalCitations = opinion.strengths.length + opinion.concerns.length + (opinion.redFlags?.length || 0);

        return (
          <article
            key={role}
            className="flex flex-col rounded-2xl border border-[#e6e2da] bg-white overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 sm:px-5 border-b border-[#efece6] bg-[#faf9f6]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-white border border-[#e6e2da] shrink-0">
                  {getAgentIcon(role)}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1a1a18] truncate">{config.displayName}</div>
                  <div className="text-[11px] text-[#78716c] truncate">{config.title}</div>
                </div>
              </div>

              <div className="flex items-baseline gap-0.5 bg-white px-2.5 py-1 rounded-md border border-[#e6e2da] shrink-0">
                <span className="text-base font-semibold font-mono text-[#1a1a18]">{opinion.score.toFixed(1)}</span>
                <span className="text-[11px] font-mono text-[#a8a29e]">/10</span>
              </div>
            </div>

            {/* Body */}
            <div className="flex flex-col p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className={`text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-full border uppercase tracking-wide ${getVerdictBadge(opinion.verdict)}`}>
                  {opinion.verdict.replace(/_/g, ' ')}
                </span>
                <span className="text-[11px] font-mono text-[#78716c]">
                  Confidence {(opinion.confidence * 100).toFixed(0)}%
                </span>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-[13px] font-semibold text-[#1a1a18] leading-snug">
                  {opinion.summaryHeadline}
                </h4>
                <p className="text-xs text-[#57534e] leading-relaxed">
                  {opinion.detailedAnalysis}
                </p>
              </div>
            </div>

            {/* Citations */}
            <div className="flex-1 bg-[#faf9f6] p-4 sm:px-5 border-t border-[#efece6]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-mono tracking-widest text-[#78716c]">Cited passages</span>
                <span className="text-[10px] font-mono text-[#a8a29e]">{totalCitations} quotes</span>
              </div>

              <div className="flex flex-col gap-1.5 max-h-[170px] overflow-y-auto pr-1 custom-scrollbar">
                {opinion.strengths.map((s, idx) => {
                  const isActive = activeCitation?.quoteText === s.quoteText;
                  return (
                    <button
                      key={`s-${idx}`}
                      type="button"
                      className={`text-left group flex items-start gap-2 p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                        isActive ? 'bg-[#eef6f5] border-[#134e4a] text-[#134e4a]' : 'bg-white border-[#e6e2da] text-[#44403c] hover:border-[#b7ddd8]'
                      }`}
                      onClick={() => onSelectCitation(s)}
                    >
                      <span className="text-[10px] font-mono bg-[#f3f1ec] text-[#134e4a] px-1.5 py-0.5 rounded shrink-0">
                        L{s.lineNumber}
                      </span>
                      <span className="line-clamp-1 flex-1">"{s.quoteText}"</span>
                      <ArrowUpRight size={13} className="shrink-0 text-[#a8a29e] group-hover:text-[#134e4a] mt-0.5" />
                    </button>
                  );
                })}

                {opinion.concerns.map((c, idx) => {
                  const isActive = activeCitation?.quoteText === c.quoteText;
                  return (
                    <button
                      key={`c-${idx}`}
                      type="button"
                      className={`text-left group flex items-start gap-2 p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                        isActive ? 'bg-amber-50 border-amber-400 text-amber-900' : 'bg-white border-[#e6e2da] text-[#44403c] hover:border-amber-300'
                      }`}
                      onClick={() => onSelectCitation(c)}
                    >
                      <span className="text-[10px] font-mono bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded border border-amber-200/70 shrink-0">
                        L{c.lineNumber}
                      </span>
                      <span className="line-clamp-1 flex-1">"{c.quoteText}"</span>
                      <ArrowUpRight size={13} className="shrink-0 text-[#a8a29e] group-hover:text-amber-700 mt-0.5" />
                    </button>
                  );
                })}

                {opinion.redFlags?.map((rf, idx) => {
                  const isActive = activeCitation?.quoteText === rf.quoteText;
                  return (
                    <button
                      key={`rf-${idx}`}
                      type="button"
                      className={`text-left group flex items-start gap-2 p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                        isActive ? 'bg-rose-50 border-rose-400 text-rose-900' : 'bg-white border-rose-200 text-rose-900 hover:border-rose-300'
                      }`}
                      onClick={() => onSelectCitation(rf)}
                    >
                      <span className="text-[10px] font-mono bg-rose-50 text-rose-800 px-1.5 py-0.5 rounded border border-rose-200 shrink-0">
                        Flag L{rf.lineNumber}
                      </span>
                      <span className="line-clamp-1 flex-1">"{rf.quoteText}"</span>
                      <ArrowUpRight size={13} className="shrink-0 text-rose-400 group-hover:text-rose-700 mt-0.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="bg-white px-4 sm:px-5 py-2.5 border-t border-[#efece6] flex items-center justify-between text-[11px] text-[#78716c]">
              <span className="inline-flex items-center gap-1.5 text-[#134e4a]">
                <CheckCircle2 size={13} />
                <span>Independent Review</span>
              </span>
              <span className="font-mono text-[10px] text-[#a8a29e]">
                {config.focusArea.split('&')[0].trim()}
              </span>
            </div>
          </article>
        );
      })}
    </div>
  );
};
