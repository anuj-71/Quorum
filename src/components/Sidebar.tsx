import React from 'react';
import {
  LayoutDashboard, Users, Bot, MessageSquare, Scale,
  FileText, ShieldCheck, Wifi, Plus, Trophy, Briefcase
} from 'lucide-react';
import type { CandidateProfile } from '../types';

export type ActiveNavView = 'dashboard' | 'candidates' | 'aipanel' | 'debates' | 'decisions' | 'evidence';

interface SidebarProps {
  activeView: ActiveNavView;
  onSelectView: (view: ActiveNavView) => void;
  candidate: CandidateProfile | null;
  serverMode: 'LIVE_GEMINI' | 'OFFLINE_DEMO' | null;
  onOpenUpload: () => void;
  onOpenAudit: () => void;
  onOpenCompare?: () => void;
  onOpenJobDescription?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  candidate,
  serverMode,
  onOpenUpload,
  onOpenAudit,
  onOpenCompare,
  onOpenJobDescription
}) => {
  const navItems = [
    { id: 'dashboard' as ActiveNavView, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'candidates' as ActiveNavView, label: 'Candidates', icon: Users },
    { id: 'aipanel' as ActiveNavView, label: 'AI Panel (Stage 1)', icon: Bot },
    { id: 'debates' as ActiveNavView, label: 'Panel Debates (Stage 2)', icon: MessageSquare },
    { id: 'decisions' as ActiveNavView, label: 'Decisions (Stage 3)', icon: Scale },
    { id: 'evidence' as ActiveNavView, label: 'Evidence Room', icon: FileText },
  ];

  return (
    <aside className="w-full md:w-64 bg-[#f4f7fb] border-r border-[#d9e3ee] flex flex-col justify-between md:h-dvh p-3 md:p-4 md:overflow-y-auto select-none shrink-0 font-sans">
      {/* Top Section */}
      <div className="flex flex-col gap-2 md:gap-6">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-lg bg-[#153e62] flex items-center justify-center text-white shadow-2xs font-mono font-bold text-sm">
            🏛️
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-[#17283b]">Quorum</h1>
            <p className="text-[10px] text-[#485a6f]">Multi-Agent Deliberation Panel</p>
          </div>
        </div>

        {/* Primary Action Button */}
        <button
          type="button"
          onClick={onOpenUpload}
          className="w-full flex items-center justify-center gap-2 bg-[#153e62] hover:bg-[#235983] text-white py-2 px-3 rounded-md text-xs font-semibold shadow-xs transition-all cursor-pointer"
        >
          <Plus size={14} />
          <span>New Interview</span>
        </button>

        {/* Navigation Links */}
        <nav aria-label="Workspace" className="flex md:flex-col flex-wrap gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                aria-current={isActive ? 'page' : undefined}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer text-left ${
                  isActive
                    ? 'bg-white text-[#153e62] shadow-2xs font-semibold border border-[#d9e3ee]'
                    : 'text-[#485a6f] hover:text-[#17283b] hover:bg-white/60'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-[#153e62]' : 'text-[#575e70]'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="hidden md:flex flex-col gap-3 pt-3 border-t border-[#d9e3ee]">
        {/* Candidate Context Pill */}
        {candidate && (
          <div className="p-2.5 rounded-lg bg-white border border-[#d9e3ee] shadow-2xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[9px] font-mono text-[#575e70] uppercase font-bold">Active Subject</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </div>
            <div className="text-xs font-bold text-[#17283b] truncate">{candidate.name}</div>
            <div className="text-[10px] text-[#485a6f] truncate">{candidate.targetRole}</div>
          </div>
        )}

        {/* Utilities & Modals */}
        <div className="flex flex-col gap-1">
          {onOpenJobDescription && (
            <button
              type="button"
              onClick={onOpenJobDescription}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[11px] text-[#485a6f] hover:text-[#153e62] hover:bg-white transition-colors cursor-pointer text-left"
            >
              <Briefcase size={14} className="text-[#153e62]" />
              <span>Job Spec (02_JD.pdf)</span>
            </button>
          )}

          {onOpenCompare && (
            <button
              type="button"
              onClick={onOpenCompare}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[11px] text-[#485a6f] hover:text-[#153e62] hover:bg-white transition-colors cursor-pointer text-left"
            >
              <Trophy size={14} className="text-amber-600" />
              <span>Compare Candidates A vs B</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAudit}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[11px] text-[#485a6f] hover:text-[#153e62] hover:bg-white transition-colors cursor-pointer text-left"
          >
            <ShieldCheck size={14} className="text-emerald-600" />
            <span>Provider request log</span>
          </button>

          {/* Permanent Live Gemini API Indicator (Zero user input needed) */}
          <div
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[11px] font-semibold border text-emerald-800 border-emerald-300 bg-emerald-50 shadow-2xs select-none"
          >
            <Wifi size={13} className="text-emerald-600 shrink-0" />
            <span>{serverMode === 'LIVE_GEMINI' ? 'Gemini configured' : 'Sample mode'}</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
