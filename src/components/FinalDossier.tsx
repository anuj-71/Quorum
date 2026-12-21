import React from 'react';
import { Award, ShieldAlert, CheckCircle2, Download, Scale, AlertOctagon, HelpCircle, ArrowUpRight } from 'lucide-react';
import type { EvidenceQuote, FinalDecisionDossier } from '../types';
import { AGENT_CONFIGS } from '../data/defaultPrompts';

interface FinalDossierProps {
  dossier: FinalDecisionDossier;
  candidateName: string;
  onSelectCitation: (quote: EvidenceQuote) => void;
}

export const FinalDossier: React.FC<FinalDossierProps> = ({
  dossier,
  candidateName,
  onSelectCitation
}) => {
  const isPositiveHire = dossier.recommendation === 'STRONG_HIRE' || dossier.recommendation === 'HIRE';

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(dossier, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `quorum_dossier_${dossier.candidateId}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="flex flex-col gap-5 pb-12 font-sans fade-in">
      {/* Decision Hero */}
      <div className={`p-6 sm:p-7 rounded-2xl border ${
        dossier.isVetoTriggered
          ? 'bg-rose-50/70 border-rose-200'
          : isPositiveHire
          ? 'bg-emerald-50/70 border-emerald-200'
          : 'bg-amber-50/70 border-amber-200'
      }`}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center border bg-white ${
              dossier.isVetoTriggered
                ? 'text-rose-700 border-rose-200'
                : isPositiveHire
                ? 'text-emerald-700 border-emerald-200'
                : 'text-amber-700 border-amber-200'
            }`}>
              {dossier.isVetoTriggered ? <ShieldAlert size={22} /> : isPositiveHire ? <Award size={22} /> : <AlertOctagon size={22} />}
            </div>

            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#78716c]">
                EXECUTIVE DECISION SYNTHESIS
              </div>
              <h2 className={`font-serif text-2xl sm:text-3xl font-medium tracking-tight mt-0.5 ${
                dossier.isVetoTriggered ? 'text-rose-950' : isPositiveHire ? 'text-emerald-950' : 'text-amber-950'
              }`}>
                {dossier.recommendation.replace(/_/g, ' ')}
              </h2>
              <div className="text-xs text-[#57534e] mt-0.5">
                Candidate: <span className="font-semibold text-[#1a1a18]">{candidateName}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end bg-white px-4 py-2.5 rounded-xl border border-[#e6e2da]">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#78716c]">Confidence</div>
            <div className="text-2xl font-semibold font-mono text-[#134e4a] leading-tight mt-0.5">
              {dossier.confidencePercentage}%
            </div>
          </div>
        </div>
      </div>

      {/* Dealbreaker Veto */}
      {dossier.isVetoTriggered && dossier.vetoDetails && (
        <div className="p-5 rounded-2xl bg-white border border-rose-200 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-rose-800 font-semibold text-xs">
            <ShieldAlert size={15} />
            <span>Dealbreaker raised by {AGENT_CONFIGS[dossier.vetoDetails.triggeringAgent]?.displayName}</span>
          </div>
          <p className="text-sm text-[#44403c] leading-relaxed">{dossier.vetoDetails.reason}</p>
          {dossier.vetoDetails.dealbreakerEvidence && (
            <button
              type="button"
              className="text-left p-3 rounded-lg bg-[#faf9f6] border border-[#e6e2da] text-xs text-[#1a1a18] hover:border-rose-300 flex items-center justify-between gap-2 cursor-pointer transition-colors"
              onClick={() => onSelectCitation(dossier.vetoDetails!.dealbreakerEvidence)}
            >
              <span>Line {dossier.vetoDetails.dealbreakerEvidence.lineNumber}: "{dossier.vetoDetails.dealbreakerEvidence.quoteText.slice(0, 100)}…"</span>
              <span className="inline-flex items-center gap-0.5 text-[#134e4a] text-[11px] font-medium shrink-0">
                View source <ArrowUpRight size={12} />
              </span>
            </button>
          )}
        </div>
      )}

      {/* Rationale */}
      <div className="p-5 rounded-2xl bg-white border border-[#e6e2da] flex flex-col gap-1.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#134e4a]">
          <Scale size={14} />
          <span>Non-Averaging Evidence Synthesis Architecture</span>
        </div>
        <p className="text-sm text-[#57534e] leading-relaxed">{dossier.nonAveragingRationale}</p>
      </div>

      {/* Evidence Weight Matrix */}
      <div className="p-5 rounded-2xl bg-white border border-[#e6e2da] flex flex-col gap-3">
        <h4 className="text-xs font-semibold text-[#1a1a18]">Evidence weight matrix</h4>
        <div className="overflow-x-auto border border-[#e6e2da] rounded-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#e6e2da] bg-[#faf9f6] text-[#78716c] font-mono text-[10px] uppercase">
                <th className="py-2.5 px-3.5">Dimension</th>
                <th className="py-2.5 px-3.5">Reviewer</th>
                <th className="py-2.5 px-3.5">Base</th>
                <th className="py-2.5 px-3.5">Evidence</th>
                <th className="py-2.5 px-3.5">Survival</th>
                <th className="py-2.5 px-3.5 text-right">Effective</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efece6] font-mono">
              {dossier.evidenceWeights.map((w, i) => {
                const config = AGENT_CONFIGS[w.agentSource];
                return (
                  <tr key={i} className="hover:bg-[#faf9f6]">
                    <td className="py-2.5 px-3.5 font-medium text-[#1a1a18] font-sans">{w.category}</td>
                    <td className="py-2.5 px-3.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-sans text-[#44403c]">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: config?.neonColor || '#134e4a' }} />
                        {config?.displayName}
                      </span>
                    </td>
                    <td className="py-2.5 px-3.5 text-[#78716c]">{w.rawWeight}</td>
                    <td className="py-2.5 px-3.5 text-[#78716c]">{w.qualityMultiplier.toFixed(1)}×</td>
                    <td className="py-2.5 px-3.5 text-[#78716c]">{w.debateSurvivalScore.toFixed(1)}×</td>
                    <td className="py-2.5 px-3.5 text-right font-semibold text-[#134e4a]">{w.finalEffectiveWeight} pts</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Breakdown Table */}
      {dossier.scoringBreakdown && dossier.scoringBreakdown.length > 0 && (
        <div className="p-5 rounded-2xl bg-white border border-[#e6e2da] flex flex-col gap-3">
          <h4 className="text-xs font-semibold text-[#1a1a18]">Reviewer stance evolution</h4>
          <div className="overflow-x-auto border border-[#e6e2da] rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#e6e2da] bg-[#faf9f6] text-[#78716c] font-mono text-[10px] uppercase">
                  <th className="py-2.5 px-3.5">Reviewer</th>
                  <th className="py-2.5 px-3.5">Initial</th>
                  <th className="py-2.5 px-3.5">Final</th>
                  <th className="py-2.5 px-3.5">Weight</th>
                  <th className="py-2.5 px-3.5">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efece6]">
                {dossier.scoringBreakdown.map((item, i) => {
                  const config = AGENT_CONFIGS[item.agent];
                  const initialScore = dossier.stanceSnapshots.find((s) => s.agentRole === item.agent)?.initialScore ?? item.finalScore;
                  return (
                    <tr key={i} className="hover:bg-[#faf9f6]">
                      <td className="py-2.5 px-3.5 font-medium text-[#1a1a18]">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: config?.neonColor || '#134e4a' }} />
                          <span>{config?.displayName || item.agent}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3.5 font-mono text-[#78716c]">{initialScore.toFixed(1)}/10</td>
                      <td className="py-2.5 px-3.5 font-mono font-semibold text-[#134e4a]">{item.finalScore.toFixed(1)}/10</td>
                      <td className="py-2.5 px-3.5 font-mono text-[#44403c]">{item.evidenceWeight} pts</td>
                      <td className="py-2.5 px-3.5 text-[#57534e] text-xs leading-relaxed">{item.justification}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Strengths & Open Questions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#e6e2da] flex flex-col gap-2.5">
          <h4 className="text-xs font-semibold text-[#1a1a18] flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-emerald-700" /> Supported strengths
          </h4>
          <ul className="flex flex-col gap-2">
            {dossier.keyStrengths.map((str, idx) => (
              <li key={idx} className="text-xs text-[#57534e] flex items-start gap-2 leading-relaxed">
                <span className="text-emerald-700 font-bold">•</span>
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#e6e2da] flex flex-col gap-2.5">
          <h4 className="text-xs font-semibold text-[#1a1a18] flex items-center gap-1.5">
            <HelpCircle size={14} className="text-amber-700" /> Unresolved tensions
          </h4>
          {dossier.unresolvedTensions.length > 0 ? (
            <div className="flex flex-col gap-2">
              {dossier.unresolvedTensions.map((t, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-[#faf9f6] border border-[#e6e2da] flex flex-col gap-1 text-xs">
                  <div className="font-semibold text-[#1a1a18]">{t.topic}</div>
                  <div className="text-[11px] text-[#57534e] space-y-0.5">
                    {t.positions && t.positions.length > 0 ? (
                      t.positions.map((pos, pIdx) => <div key={pIdx}>• {pos}</div>)
                    ) : (
                      <>
                        {t.agentA && <div><strong>{AGENT_CONFIGS[t.agentA]?.displayName}:</strong> {t.viewA}</div>}
                        {t.agentB && <div><strong>{AGENT_CONFIGS[t.agentB]?.displayName}:</strong> {t.viewB}</div>}
                      </>
                    )}
                  </div>
                  {t.decisionImpact && (
                    <div className="text-[11px] text-[#134e4a] mt-1 pt-1 border-t border-[#e6e2da]">
                      Impact: {t.decisionImpact}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[#78716c] text-xs py-1">No unresolved disagreements remain across the panel.</p>
          )}
        </div>
      </div>

      {/* Export */}
      <div>
        <button
          type="button"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#134e4a] hover:bg-[#0f3f3c] text-white text-xs font-medium transition-colors cursor-pointer"
          onClick={handleExportJson}
        >
          <Download size={14} />
          <span>Export decision JSON</span>
        </button>
      </div>
    </div>
  );
};
