import React from 'react';
import { RotateCcw, Trophy, Briefcase } from 'lucide-react';
import type { ActiveNavView } from './Sidebar';

interface TopHeaderProps {
  activeView: ActiveNavView;
  onOpenUpload?: () => void;
  onReset: () => void;
  isDeliberating: boolean;
  isSample: boolean;
  onOpenCompare?: () => void;
  onOpenJobDescription?: () => void;
}

const VIEW_META: Record<ActiveNavView, { title: string; subtitle: string }> = {
  dashboard: { title: 'Overview', subtitle: 'Start a live review or inspect prepared cases' },
  candidates: { title: 'Candidates', subtitle: 'Manage loaded resumes and transcripts' },
  aipanel: { title: 'AI Panel', subtitle: 'Stage 1 — Four independent evaluators' },
  debates: { title: 'Panel Debates', subtitle: 'Stage 2 — Cross-examination & stance shifts' },
  decisions: { title: 'Decisions', subtitle: 'Stage 3 — Non-averaging Bayesian synthesis' },
  evidence: { title: 'Evidence Room', subtitle: 'Line-exact citations & ground truth' },
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeView,
  onReset,
  isDeliberating,
  isSample,
  onOpenCompare,
  onOpenJobDescription
}) => {
  const meta = VIEW_META[activeView];

  return (
    <header className="h-14 px-4 md:px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 z-20 font-sans">
      <div className="flex items-center gap-3 min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-slate-900 font-semibold text-sm truncate">{meta.title}</span>
            <span className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
              isDeliberating
                ? 'bg-blue-50 text-blue-700 border-blue-200 animate-pulse'
                : isSample
                ? 'bg-slate-100 text-slate-600 border-slate-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}>
              {isDeliberating ? 'Deliberating…' : isSample ? 'Sample case' : 'Live interview'}
            </span>
          </div>
          <p className="hidden lg:block text-[11px] text-slate-500 leading-tight truncate">{meta.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onOpenJobDescription && (
          <button
            type="button"
            onClick={onOpenJobDescription}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
          >
            <Briefcase size={13} className="text-slate-500" />
            <span>JD Spec</span>
          </button>
        )}

        {onOpenCompare && (
          <button
            type="button"
            onClick={onOpenCompare}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
          >
            <Trophy size={13} className="text-amber-600" />
            <span>Compare</span>
          </button>
        )}

        <button
          type="button"
          onClick={onReset}
          title="Reset to default sample"
          aria-label="Reset pipeline"
          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <RotateCcw size={15} />
        </button>
      </div>
    </header>
  );
};
