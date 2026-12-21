import React from 'react';
import { Upload, ArrowRight, Trophy, Briefcase, AlertCircle } from 'lucide-react';
import { PRELOADED_SCENARIOS } from '../data/preloadedCandidates';
import type { CandidateProfile } from '../types';
import type { ActiveNavView } from './Sidebar';

interface CandidatesViewProps {
  currentCandidate: CandidateProfile | null;
  onSelectScenario: (key: string) => void;
  onOpenUpload: () => void;
  onNavigate: (view: ActiveNavView) => void;
  onOpenCompare?: () => void;
  onOpenJobDescription?: () => void;
}

export const CandidatesView: React.FC<CandidatesViewProps> = ({
  currentCandidate,
  onSelectScenario,
  onOpenUpload,
  onNavigate,
  onOpenCompare,
  onOpenJobDescription
}) => {
  return (
    <div className="flex flex-col gap-6 p-8 max-w-7xl mx-auto w-full font-sans text-[#17283b]">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-[#d9e3ee]">
        <div>
          <div className="text-[10px] font-mono font-bold text-[#153e62] uppercase tracking-wider mb-1">
            Official Benchmark Candidates & Scenarios
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#17283b]">
            Candidate Profiles & Multi-Agent Deliberation
          </h1>
          <p className="text-xs text-[#485a6f] mt-0.5">
            Select a candidate scenario to evaluate or upload a custom resume & transcript dossier.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onOpenJobDescription && (
            <button
              type="button"
              onClick={onOpenJobDescription}
              className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-[#edf3fa] text-[#17283b] border border-[#d9e3ee] rounded-md text-xs font-semibold shadow-2xs transition-all cursor-pointer"
            >
              <Briefcase size={14} className="text-[#153e62]" />
              <span>Job Spec (02_JD)</span>
            </button>
          )}

          {onOpenCompare && (
            <button
              type="button"
              onClick={onOpenCompare}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#235983] hover:bg-[#153e62] text-white rounded-md text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Trophy size={14} className="text-amber-300" />
              <span>Compare Candidates A vs B</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenUpload}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#153e62] hover:bg-[#235983] text-white rounded-md text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Upload size={14} />
            <span>Upload Custom Dossier</span>
          </button>
        </div>
      </div>

      {/* Candidate Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Object.entries(PRELOADED_SCENARIOS).map(([key, scenario]) => {
          const profile = scenario.profile;
          const isSelected = currentCandidate?.id === profile.id;
          const isCandidateA = key === 'candidate_a';

          return (
            <div
              key={key}
              className={`p-6 rounded-lg border flex flex-col justify-between transition-all duration-200 shadow-2xs ${
                isSelected
                  ? 'bg-white border-[#153e62] ring-2 ring-[#153e62]/20 shadow-md'
                  : 'bg-white border-[#d9e3ee] hover:border-[#153e62]/40'
              }`}
            >
              <div>
                {/* Official Problem Statement Tag */}
                {profile.officialArtifactId && (
                  <div className="mb-2.5">
                    <span className="text-[9px] font-mono font-bold bg-[#e7eefe] text-[#153e62] px-2 py-0.5 rounded border border-[#153e62]/15 uppercase">
                      {profile.officialArtifactId}
                    </span>
                  </div>
                )}

                {/* Archetype Badge */}
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase border ${
                    isCandidateA
                      ? 'bg-amber-50 text-amber-900 border-amber-200'
                      : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                  }`}>
                    {profile.archetypeTitle}
                  </span>

                  <span className="text-xs text-[#485a6f] font-mono">
                    {profile.experienceYears} YoE
                  </span>
                </div>

                {/* Candidate Name & Role */}
                <h3 className="text-base font-bold text-[#17283b] mb-0.5">{profile.name}</h3>
                <div className="text-xs text-[#485a6f] mb-3">{profile.targetRole} • {profile.currentCompany}</div>

                <p className="text-xs text-[#485a6f] leading-relaxed font-light mb-4">
                  {profile.archetypeDescription}
                </p>

                {/* Skills Cloud */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {profile.skills.slice(0, 4).map((s, i) => (
                    <span
                      key={i}
                      className={`text-[10px] px-2 py-0.5 rounded border font-medium ${
                        s.verified
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-[#edf3fa] text-[#485a6f] border-[#d9e3ee]'
                      }`}
                    >
                      {s.name}
                    </span>
                  ))}
                </div>

                {/* Missing / Unclear Info Audit Section (Problem Statement Rubric Compliance) */}
                {profile.missingInfoAudit && profile.missingInfoAudit.length > 0 && (
                  <div className="p-2.5 rounded-md bg-[#f4f7fb] border border-[#d9e3ee] mb-4 space-y-1">
                    <div className="text-[10px] font-mono font-bold text-[#485a6f] uppercase flex items-center gap-1">
                      <AlertCircle size={11} className="text-amber-600" />
                      <span>Missing / Unclear Info Handled:</span>
                    </div>
                    {profile.missingInfoAudit.slice(0, 1).map((m, idx) => (
                      <p key={idx} className="text-[10px] text-[#575e70] leading-snug">
                        • <strong>{m.field}</strong>: {m.impactOnScore}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="pt-3 border-t border-[#d9e3ee]">
                <button
                  type="button"
                  onClick={() => {
                    onSelectScenario(key);
                    onNavigate('aipanel');
                  }}
                  className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#153e62] text-white shadow-xs'
                      : 'bg-[#f4f7fb] hover:bg-[#edf3fa] text-[#17283b] border border-[#d9e3ee]'
                  }`}
                >
                  <span>Deliberate Candidate</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

