import React from 'react';
import { RotateCcw, ArrowLeftRight, Briefcase } from 'lucide-react';
import type { ActiveNavView } from './Sidebar';
import { ThemeToggle } from './ThemeToggle';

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
  dashboard: { title: 'Overview', subtitle: 'Start a review or explore prepared candidate dossiers' },
  candidates: { title: 'Candidates', subtitle: 'Select a dossier or upload your own resume and transcript' },
  aipanel: { title: 'Panel Reviews', subtitle: 'Stage 1: Four independent evaluations with citations' },
  debates: { title: 'Deliberation', subtitle: 'Stage 2: Cross-examination and position updates' },
  decisions: { title: 'Decision', subtitle: 'Stage 3: Weighted outcome and rationale' },
  evidence: { title: 'Source Text', subtitle: 'Original resume and interview transcript lines' },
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
    <header className="h-14 px-4 md:px-7 bg-[#faf9f6]/90 backdrop-blur-sm border-b border-[#e6e2da] flex items-center justify-between gap-3 shrink-0 z-20 font-sans">
      <div className="flex items-center gap-3 min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="text-[#1a1a18] font-semibold text-sm truncate">{meta.title}</span>
            <span className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border ${
              isDeliberating
                ? 'bg-[#eef6f5] text-[#134e4a] border-[#b7ddd8] animate-pulse'
                : isSample
                ? 'bg-[#f3f1ec] text-[#57534e] border-[#e6e2da]'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}>
              {isDeliberating ? 'Reviewing…' : isSample ? 'Sample dossier' : 'Live review'}
            </span>
          </div>
          <p className="hidden lg:block text-[11px] text-[#78716c] leading-tight truncate">{meta.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onOpenJobDescription && (
          <button
            type="button"
            onClick={onOpenJobDescription}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#e6e2da] bg-white hover:bg-[#f3f1ec] text-xs font-medium text-[#44403c] transition-colors cursor-pointer"
          >
            <Briefcase size={13} className="text-[#78716c]" />
            <span>Rubric</span>
          </button>
        )}

        {onOpenCompare && (
          <button
            type="button"
            onClick={onOpenCompare}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#e6e2da] bg-white hover:bg-[#f3f1ec] text-xs font-medium text-[#44403c] transition-colors cursor-pointer"
          >
            <ArrowLeftRight size={13} className="text-[#78716c]" />
            <span>Compare</span>
          </button>
        )}

        <ThemeToggle className="hidden md:flex" />

        <button
          type="button"
          onClick={onReset}
          title="Reset to default sample"
          aria-label="Reset pipeline"
          className="p-1.5 rounded-md border border-[#e6e2da] bg-white text-[#78716c] hover:text-[#1a1a18] hover:bg-[#f3f1ec] transition-colors cursor-pointer"
        >
          <RotateCcw size={14} />
        </button>
      </div>
    </header>
  );
};
