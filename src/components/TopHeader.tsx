import React from 'react';
import { RotateCcw, Plus, Search, Trophy, Briefcase } from 'lucide-react';
import type { ActiveNavView } from './Sidebar';

interface TopHeaderProps {
  activeView: ActiveNavView;
  onOpenUpload: () => void;
  onReset: () => void;
  isDeliberating: boolean;
  onOpenCompare?: () => void;
  onOpenJobDescription?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeView,
  onOpenUpload,
  onReset,
  isDeliberating,
  onOpenCompare,
  onOpenJobDescription
}) => {
  const getViewTitle = (view: ActiveNavView) => {
    switch (view) {
      case 'dashboard': return 'Dashboard';
      case 'candidates': return 'Candidates';
      case 'aipanel': return 'AI Panel (Stage 1: Independent Review)';
      case 'debates': return 'Panel Debates (Stage 2: Cross-Examination)';
      case 'decisions': return 'Decisions (Stage 3: Bayesian Synthesis)';
      case 'evidence': return 'Evidence Room & Ground Truth';
    }
  };

  return (
    <header className="h-16 px-6 bg-white border-b border-[#d9e3ee] flex items-center justify-between shrink-0 z-20 font-sans shadow-xs">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2">
        <span className="text-[#153e62] font-bold text-sm">
          {getViewTitle(activeView)}
        </span>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        {onOpenJobDescription && (
          <button
            type="button"
            onClick={onOpenJobDescription}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#d9e3ee] bg-white hover:bg-[#edf3fa] text-xs font-semibold text-[#17283b] shadow-2xs transition-colors cursor-pointer"
          >
            <Briefcase size={13} className="text-[#153e62]" />
            <span>02_JD Spec</span>
          </button>
        )}

        {onOpenCompare && (
          <button
            type="button"
            onClick={onOpenCompare}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#235983]/30 bg-[#235983]/10 hover:bg-[#235983]/20 text-xs font-semibold text-[#153e62] shadow-2xs transition-colors cursor-pointer"
          >
            <Trophy size={13} className="text-amber-600" />
            <span>Compare Candidates</span>
          </button>
        )}

        {/* Search */}
        <div className="relative hidden md:block">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#485a6f]" />
          <input
            type="text"
            placeholder="Search quotes & claims..."
            className="h-8 pl-8 pr-3 w-48 lg:w-56 bg-white border border-[#d9e3ee] rounded-md font-mono text-xs text-[#17283b] placeholder:text-[#485a6f]/60 focus:outline-none focus:border-[#153e62]"
          />
        </div>

        {isDeliberating && (
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#e7eefe] text-[#153e62] text-xs font-mono font-semibold animate-pulse border border-[#235983]/20">
            <span className="w-1.5 h-1.5 rounded-full bg-[#153e62] animate-ping" />
            <span>Deliberating...</span>
          </div>
        )}

        <button
          type="button"
          onClick={onOpenUpload}
          className="bg-[#153e62] text-white text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-[#235983] transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <Plus size={14} />
          <span>New Interview</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          title="Reset Pipeline"
          className="p-1.5 rounded-md border border-[#d9e3ee] text-[#485a6f] hover:text-[#153e62] hover:bg-[#edf3fa] transition-all cursor-pointer"
        >
          <RotateCcw size={15} />
        </button>
      </div>
    </header>
  );
};

