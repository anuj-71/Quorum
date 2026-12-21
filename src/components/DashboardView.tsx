import { ArrowRight, FileText, Plus, Scale, Users, MessageSquare, ShieldCheck } from 'lucide-react';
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
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (recommendation === 'IMMEDIATE_VETO' || recommendation === 'NO_HIRE') {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  return 'bg-amber-50 text-amber-800 border-amber-200';
};

export function DashboardView({ candidate, finalDossier, onSelectScenario, onOpenUpload, onNavigate }: DashboardViewProps) {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full flex flex-col gap-6 font-sans">
      {/* Clean Executive Header Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#1e3a5f] font-semibold mb-2">
            <ShieldCheck size={13} />
            <span>Evidence-Grounded Hiring Panel</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight">
            Evaluate candidates with auditable multi-agent consensus.
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Submit a resume and transcript to run four independent reviewers, observe their cross-examination debate, and trace every claim back to its source line.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-5">
            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1e3a5f] hover:bg-[#162d4a] text-white text-sm font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              <Plus size={16} aria-hidden="true" />
              <span>Start Live Interview</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('evidence')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium transition-colors cursor-pointer"
            >
              <FileText size={15} aria-hidden="true" />
              <span>Inspect Evidence Room</span>
            </button>
          </div>
        </div>

        {/* Concise Workflow Pipeline */}
        <ol className="flex flex-col gap-2.5 lg:w-72 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 pt-5 lg:pt-0 lg:pl-6">
          {[
            { icon: Users, step: '01', title: 'Independent Panel', desc: '4 isolated evaluators score evidence' },
            { icon: MessageSquare, step: '02', title: 'Cross-Examination', desc: 'Structured debate & stance shifts' },
            { icon: Scale, step: '03', title: 'Bayesian Verdict', desc: 'Non-averaging synthesis with veto' },
          ].map(({ icon: Icon, step, title, desc }) => (
            <li key={step} className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 text-[#1e3a5f] flex items-center justify-center shrink-0 mt-0.5">
                <Icon size={14} aria-hidden="true" />
              </span>
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  <span className="font-mono text-slate-400 mr-1.5">{step}</span>
                  {title}
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">{desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Prepared Cases + Active Subject */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <section className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-2xs">
          <div className="flex items-baseline justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Prepared Benchmark Cases</h3>
              <p className="text-xs text-slate-500 mt-0.5">Explore real sample deliberations without spending API quota.</p>
            </div>
            <span className="text-[11px] font-mono text-slate-400 shrink-0 whitespace-nowrap">{Object.keys(PRELOADED_SCENARIOS).length} cases</span>
          </div>

          <div className="flex flex-col divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
            {Object.entries(PRELOADED_SCENARIOS).map(([key, scenario]) => {
              const { profile, finalDossier: dossier } = scenario;
              const isCurrent = candidate?.id === profile.id;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => { onSelectScenario(key); onNavigate('aipanel'); }}
                  className={`flex items-center justify-between gap-4 p-4 text-left transition-colors cursor-pointer ${
                    isCurrent ? 'bg-slate-50' : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="text-sm font-semibold text-slate-900">{profile.name}</span>
                      <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border uppercase ${badgeClass(dossier.recommendation)}`}>
                        {dossier.recommendation.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{profile.targetRole} · {profile.experienceYears} yrs</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:block text-right">
                      <div className="text-xs font-mono font-semibold text-slate-900">{dossier.confidencePercentage}%</div>
                      <div className="text-[10px] text-slate-400">confidence</div>
                    </div>
                    <ArrowRight size={16} className="text-slate-400" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Case Card */}
        {candidate && finalDossier && (
          <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col gap-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">Open Case</span>
              <h3 className="text-base font-bold text-slate-900 mt-1">{candidate.name}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{candidate.targetRole}</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Verdict</div>
                <div className="text-xs font-bold text-slate-900 mt-0.5 truncate">
                  {finalDossier.recommendation.replace(/_/g, ' ')}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Confidence</div>
                <div className="text-xs font-mono font-bold text-slate-900 mt-0.5">
                  {finalDossier.confidencePercentage}%
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate('aipanel')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer transition-colors"
              >
                <span>Open Panel Review</span>
                <ArrowRight size={14} className="text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('decisions')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer transition-colors"
              >
                <span>View Final Verdict</span>
                <ArrowRight size={14} className="text-slate-400" />
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
