import { ArrowRight, FileText, Plus, Scale, UserCheck, MessageSquare } from 'lucide-react';
import { PRELOADED_SCENARIOS } from '../data/preloadedCandidates';
import type { CandidateProfile, FinalDecisionDossier, AgentOpinion, AgentRole } from '../types';
import type { ActiveNavView } from './Sidebar';

interface DashboardViewProps {
  candidate: CandidateProfile | null;
  opinions?: Record<AgentRole, AgentOpinion> | null;
  finalDossier: FinalDecisionDossier | null;
  onSelectScenario: (key: string) => void;
  onOpenUpload: () => void;
  onNavigate: (view: ActiveNavView) => void;
}

const badgeClass = (recommendation: FinalDecisionDossier['recommendation']) => {
  if (recommendation === 'STRONG_HIRE' || recommendation === 'HIRE') {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (recommendation === 'IMMEDIATE_VETO' || recommendation === 'NO_HIRE') {
    return 'bg-rose-50 text-rose-800 border-rose-200';
  }
  return 'bg-amber-50 text-amber-800 border-amber-200';
};

export function DashboardView({ candidate, finalDossier, onSelectScenario, onOpenUpload, onNavigate }: DashboardViewProps) {
  return (
    <div className="p-4 sm:p-7 lg:p-10 max-w-6xl mx-auto w-full flex flex-col gap-7 font-sans fade-in">
      {/* Editorial Intro */}
      <section className="bg-white border border-[#e6e2da] rounded-2xl p-6 sm:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="max-w-xl">
          <p className="text-[11px] font-mono uppercase tracking-widest text-[#134e4a] mb-3">
            Structured Hiring Review
          </p>
          <h2 className="font-serif text-3xl sm:text-[2.6rem] font-normal tracking-tight text-[#1a1a18] leading-[1.12]">
            Read the evidence before trusting the verdict.
          </h2>
          <p className="text-sm text-[#57534e] mt-3.5 leading-relaxed max-w-[52ch]">
            Submit a resume and interview transcript. Four independent reviewers evaluate the same record, question each other’s claims, and link every quote back to its line.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-6">
            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#134e4a] hover:bg-[#0f3f3c] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <Plus size={16} aria-hidden="true" />
              <span>Start interview</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('evidence')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#faf9f6] hover:bg-[#f3f1ec] border border-[#e6e2da] text-[#44403c] text-sm font-medium transition-colors cursor-pointer"
            >
              <FileText size={15} aria-hidden="true" />
              <span>Open source text</span>
            </button>
          </div>
        </div>

        {/* Clean Process Steps */}
        <ol className="flex flex-col gap-4 lg:w-72 shrink-0 border-t lg:border-t-0 lg:border-l border-[#e6e2da] pt-6 lg:pt-0 lg:pl-8">
          {[
            { icon: UserCheck, step: '01', title: 'Independent reviews', desc: 'Four reviewers score the same dossier separately.' },
            { icon: MessageSquare, step: '02', title: 'Deliberation', desc: 'Claims are challenged against verbatim transcript lines.' },
            { icon: Scale, step: '03', title: 'Final decision', desc: 'Weighted outcome preserves dealbreakers instead of averaging.' },
          ].map(({ icon: Icon, step, title, desc }) => (
            <li key={step} className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-md bg-[#eef6f5] border border-[#d6eae6] text-[#134e4a] flex items-center justify-center shrink-0 mt-0.5">
                <Icon size={14} aria-hidden="true" />
              </span>
              <div>
                <div className="text-xs font-semibold text-[#1a1a18]">
                  <span className="font-mono text-[#a8a29e] mr-1.5 font-normal">{step}</span>
                  {title}
                </div>
                <p className="text-xs text-[#78716c] leading-snug mt-0.5">{desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Prepared Cases + Open Case */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <section className="lg:col-span-2 bg-white border border-[#e6e2da] rounded-2xl p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-[#1a1a18]">Prepared dossiers</h3>
              <p className="text-xs text-[#78716c] mt-0.5">Walk through completed sample reviews without calling the API.</p>
            </div>
            <span className="text-[11px] font-mono text-[#78716c] shrink-0 whitespace-nowrap">
              {Object.keys(PRELOADED_SCENARIOS).length} dossiers
            </span>
          </div>

          <div className="flex flex-col divide-y divide-[#efece6] border border-[#e6e2da] rounded-xl overflow-hidden">
            {Object.entries(PRELOADED_SCENARIOS).map(([key, scenario]) => {
              const { profile, finalDossier: dossier } = scenario;
              const isCurrent = candidate?.id === profile.id;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => { onSelectScenario(key); onNavigate('aipanel'); }}
                  className={`flex items-center justify-between gap-4 p-4 text-left transition-colors cursor-pointer ${
                    isCurrent ? 'bg-[#faf9f6]' : 'bg-white hover:bg-[#faf9f6]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="text-sm font-semibold text-[#1a1a18]">{profile.name}</span>
                      <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded-full border uppercase ${badgeClass(dossier.recommendation)}`}>
                        {dossier.recommendation.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-[#78716c] mt-0.5 truncate">{profile.targetRole} · {profile.experienceYears} yrs</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:block text-right">
                      <div className="text-xs font-mono font-semibold text-[#1a1a18]">{dossier.confidencePercentage}%</div>
                      <div className="text-[10px] text-[#a8a29e]">confidence</div>
                    </div>
                    <ArrowRight size={15} className="text-[#a8a29e]" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {candidate && finalDossier && (
          <section className="bg-white border border-[#e6e2da] rounded-2xl p-5 flex flex-col gap-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#a8a29e]">Active dossier</span>
              <h3 className="font-serif text-xl font-medium text-[#1a1a18] mt-1">{candidate.name}</h3>
              <p className="text-xs text-[#78716c] mt-0.5">{candidate.targetRole}</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-lg bg-[#faf9f6] border border-[#e6e2da]">
                <div className="text-[10px] font-mono text-[#78716c] uppercase">Outcome</div>
                <div className="text-xs font-semibold text-[#1a1a18] mt-1 truncate">
                  {finalDossier.recommendation.replace(/_/g, ' ')}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#faf9f6] border border-[#e6e2da]">
                <div className="text-[10px] font-mono text-[#78716c] uppercase">Confidence</div>
                <div className="text-xs font-mono font-semibold text-[#1a1a18] mt-1">
                  {finalDossier.confidencePercentage}%
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate('aipanel')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[#e6e2da] hover:bg-[#faf9f6] text-xs font-medium text-[#44403c] cursor-pointer transition-colors"
              >
                <span>Read panel reviews</span>
                <ArrowRight size={14} className="text-[#a8a29e]" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('decisions')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[#e6e2da] hover:bg-[#faf9f6] text-xs font-medium text-[#44403c] cursor-pointer transition-colors"
              >
                <span>Open decision summary</span>
                <ArrowRight size={14} className="text-[#a8a29e]" />
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
