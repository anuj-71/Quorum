import React from 'react';
import {
  LayoutDashboard, Users, Bot, MessageSquare, Scale,
  FileText, ShieldCheck, Wifi, Plus, Trophy, Briefcase, Loader2, Menu, X
} from 'lucide-react';
import type { CandidateProfile } from '../types';

export type ActiveNavView = 'dashboard' | 'candidates' | 'aipanel' | 'debates' | 'decisions' | 'evidence';

interface SidebarProps {
  activeView: ActiveNavView;
  onSelectView: (view: ActiveNavView) => void;
  candidate: CandidateProfile | null;
  serverMode: 'LIVE_GEMINI' | 'OFFLINE_DEMO' | 'WAKING' | null;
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
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems = [
    { id: 'dashboard' as ActiveNavView, label: 'Overview', icon: LayoutDashboard },
    { id: 'candidates' as ActiveNavView, label: 'Candidates', icon: Users },
    { id: 'aipanel' as ActiveNavView, label: 'AI Panel', stage: '1', icon: Bot },
    { id: 'debates' as ActiveNavView, label: 'Panel Debates', stage: '2', icon: MessageSquare },
    { id: 'decisions' as ActiveNavView, label: 'Decisions', stage: '3', icon: Scale },
    { id: 'evidence' as ActiveNavView, label: 'Evidence Room', icon: FileText },
  ];

  const handleNav = (id: ActiveNavView) => {
    onSelectView(id);
    setMobileOpen(false);
  };

  const statusMeta =
    serverMode === 'LIVE_GEMINI'
      ? { label: 'Gemini Live', dot: 'bg-emerald-500', cls: 'text-emerald-800 border-emerald-200 bg-emerald-50/80' }
      : serverMode === 'WAKING'
      ? { label: 'Waking server…', dot: 'bg-amber-500 animate-pulse', cls: 'text-amber-800 border-amber-200 bg-amber-50' }
      : serverMode === 'OFFLINE_DEMO'
      ? { label: 'Sample mode', dot: 'bg-slate-400', cls: 'text-slate-700 border-slate-200 bg-slate-50' }
      : { label: 'Checking server', dot: 'bg-slate-400 animate-pulse', cls: 'text-slate-600 border-slate-200 bg-slate-50' };

  return (
    <>
      {/* Mobile Header Strip */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#1e3a5f] flex items-center justify-center text-white">
            <Scale size={15} />
          </div>
          <span className="text-sm font-bold tracking-tight text-slate-900">Quorum</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-semibold border ${statusMeta.cls}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
            {statusMeta.label}
          </span>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="p-1.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Desktop Sidebar + Mobile Drawer */}
      <aside
        className={`${
          mobileOpen ? 'flex fixed inset-y-0 left-0 z-50 w-64 shadow-2xl' : 'hidden md:flex'
        } md:w-64 bg-white border-r border-slate-200 flex-col justify-between md:h-dvh p-4 overflow-y-auto shrink-0 font-sans`}
      >
        <div className="flex flex-col gap-5">
          {/* Brand */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#1e3a5f] flex items-center justify-center text-white shadow-2xs">
                <Scale size={16} aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-tight text-slate-900 leading-tight">Quorum</h1>
                <p className="text-[11px] text-slate-500 leading-tight">Panel Deliberation</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="md:hidden p-1 rounded text-slate-500 hover:bg-slate-100 cursor-pointer"
              aria-label="Close menu"
            >
              <X size={16} />
            </button>
          </div>

          {/* Primary Action */}
          <button
            type="button"
            onClick={() => { setMobileOpen(false); onOpenUpload(); }}
            className="w-full flex items-center justify-center gap-2 bg-[#1e3a5f] hover:bg-[#162d4a] text-white py-2.5 px-3 rounded-lg text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <Plus size={15} />
            <span>New Interview</span>
          </button>

          {/* Navigation */}
          <nav aria-label="Workspace" className="flex flex-col gap-0.5">
            <div className="px-2.5 pb-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Workflow
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  aria-current={isActive ? 'page' : undefined}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] transition-colors cursor-pointer text-left ${
                    isActive
                      ? 'bg-slate-100 text-[#1e3a5f] font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={16} className={isActive ? 'text-[#1e3a5f]' : 'text-slate-400'} />
                    <span>{item.label}</span>
                  </span>
                  {item.stage && (
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      isActive ? 'bg-white text-[#1e3a5f] border border-slate-200' : 'text-slate-400'
                    }`}>
                      {item.stage}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col gap-3 pt-4 border-t border-slate-200 mt-4">
          {candidate && (
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Active Subject</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              </div>
              <div className="text-xs font-semibold text-slate-900 truncate">{candidate.name}</div>
              <div className="text-[11px] text-slate-500 truncate">{candidate.targetRole}</div>
            </div>
          )}

          <div className="flex flex-col gap-0.5">
            {onOpenJobDescription && (
              <button
                type="button"
                onClick={() => { setMobileOpen(false); onOpenJobDescription(); }}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer text-left"
              >
                <Briefcase size={14} className="text-slate-400" />
                <span>Job Spec (02_JD.pdf)</span>
              </button>
            )}

            {onOpenCompare && (
              <button
                type="button"
                onClick={() => { setMobileOpen(false); onOpenCompare(); }}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer text-left"
              >
                <Trophy size={14} className="text-amber-600" />
                <span>Compare A vs B</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => { setMobileOpen(false); onOpenAudit(); }}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer text-left"
            >
              <ShieldCheck size={14} className="text-slate-400" />
              <span>Provider request log</span>
            </button>
          </div>

          <div
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border select-none ${statusMeta.cls}`}
            role="status"
          >
            {serverMode === 'WAKING' || serverMode === null ? (
              <Loader2 size={13} className="animate-spin shrink-0" />
            ) : (
              <Wifi size={13} className="shrink-0" />
            )}
            <span>{statusMeta.label}</span>
          </div>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-slate-900/35 z-40"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
};
