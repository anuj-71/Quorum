import React from 'react';
import {
  LayoutDashboard, Users, UserCheck, MessageSquare, Scale,
  FileText, ShieldCheck, Wifi, Plus, ArrowLeftRight, Briefcase, Loader2, Menu, X
} from 'lucide-react';
import type { CandidateProfile } from '../types';
import { ThemeToggle } from './ThemeToggle';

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
    { id: 'aipanel' as ActiveNavView, label: 'Panel Reviews', stage: '1', icon: UserCheck },
    { id: 'debates' as ActiveNavView, label: 'Deliberation', stage: '2', icon: MessageSquare },
    { id: 'decisions' as ActiveNavView, label: 'Decision', stage: '3', icon: Scale },
    { id: 'evidence' as ActiveNavView, label: 'Source Text', icon: FileText },
  ];

  const handleNav = (id: ActiveNavView) => {
    onSelectView(id);
    setMobileOpen(false);
  };

  const statusMeta =
    serverMode === 'LIVE_GEMINI'
      ? { label: 'Connected', dot: 'bg-emerald-600', cls: 'text-emerald-900 border-emerald-200/80 bg-emerald-50/70' }
      : serverMode === 'WAKING'
      ? { label: 'Waking server…', dot: 'bg-amber-500 animate-pulse', cls: 'text-amber-900 border-amber-200 bg-amber-50' }
      : serverMode === 'OFFLINE_DEMO'
      ? { label: 'Sample mode', dot: 'bg-stone-400', cls: 'text-stone-700 border-[#e6e2da] bg-[#f3f1ec]' }
      : { label: 'Connecting…', dot: 'bg-stone-400 animate-pulse', cls: 'text-stone-600 border-[#e6e2da] bg-[#f3f1ec]' };

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-[#e6e2da] shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-[#134e4a] flex items-center justify-center text-white">
            <Scale size={14} />
          </div>
          <span className="font-serif text-lg font-medium tracking-tight text-[#1a1a18]">Quorum</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium border ${statusMeta.cls}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
            {statusMeta.label}
          </span>
          <ThemeToggle />
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="p-1.5 rounded-md border border-[#e6e2da] text-[#57534e] hover:bg-[#f3f1ec] cursor-pointer"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Desktop Sidebar / Mobile Drawer */}
      <aside
        className={`${
          mobileOpen ? 'flex fixed inset-y-0 left-0 z-50 w-64 shadow-2xl' : 'hidden md:flex'
        } md:w-64 bg-white border-r border-[#e6e2da] flex-col justify-between md:h-dvh p-4 overflow-y-auto shrink-0 font-sans`}
      >
        <div className="flex flex-col gap-5">
          {/* Brand */}
          <div className="flex items-center justify-between px-1.5 pt-0.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#134e4a] flex items-center justify-center text-white">
                <Scale size={16} aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-serif text-lg font-medium tracking-tight text-[#1a1a18] leading-none">Quorum</h1>
                <p className="text-[11px] text-[#78716c] mt-0.5 leading-none">Hiring Review</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="md:hidden p-1 rounded text-[#57534e] hover:bg-[#f3f1ec] cursor-pointer"
              aria-label="Close menu"
            >
              <X size={16} />
            </button>
          </div>

          {/* Primary Action */}
          <button
            type="button"
            onClick={() => { setMobileOpen(false); onOpenUpload(); }}
            className="w-full flex items-center justify-center gap-2 bg-[#134e4a] hover:bg-[#0f3f3c] text-white py-2.5 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            <Plus size={15} />
            <span>New Interview</span>
          </button>

          {/* Navigation */}
          <nav aria-label="Workspace" className="flex flex-col gap-0.5">
            <div className="px-2.5 pb-1.5 text-[10px] font-mono uppercase tracking-widest text-[#a8a29e]">
              Review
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
                      ? 'bg-[#eef6f5] text-[#134e4a] font-semibold'
                      : 'text-[#57534e] hover:text-[#1a1a18] hover:bg-[#f6f4ef] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={15} className={isActive ? 'text-[#134e4a]' : 'text-[#78716c]'} />
                    <span>{item.label}</span>
                  </span>
                  {item.stage && (
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      isActive ? 'bg-white text-[#134e4a] border border-[#cce3df]' : 'text-[#a8a29e]'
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
        <div className="flex flex-col gap-3 pt-4 border-t border-[#e6e2da] mt-4">
          {candidate && (
            <div className="p-3 rounded-lg bg-[#faf9f6] border border-[#e6e2da]">
              <span className="text-[10px] font-mono text-[#78716c] uppercase tracking-wider block mb-1">Open dossier</span>
              <div className="text-xs font-semibold text-[#1a1a18] truncate">{candidate.name}</div>
              <div className="text-[11px] text-[#78716c] truncate">{candidate.targetRole}</div>
            </div>
          )}

          <div className="flex flex-col gap-0.5">
            {onOpenJobDescription && (
              <button
                type="button"
                onClick={() => { setMobileOpen(false); onOpenJobDescription(); }}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-[#57534e] hover:text-[#1a1a18] hover:bg-[#f6f4ef] transition-colors cursor-pointer text-left"
              >
                <Briefcase size={14} className="text-[#78716c]" />
                <span>Role Rubric</span>
              </button>
            )}

            {onOpenCompare && (
              <button
                type="button"
                onClick={() => { setMobileOpen(false); onOpenCompare(); }}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-[#57534e] hover:text-[#1a1a18] hover:bg-[#f6f4ef] transition-colors cursor-pointer text-left"
              >
                <ArrowLeftRight size={14} className="text-[#78716c]" />
                <span>Compare A vs B</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => { setMobileOpen(false); onOpenAudit(); }}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-[#57534e] hover:text-[#1a1a18] hover:bg-[#f6f4ef] transition-colors cursor-pointer text-left"
            >
              <ShieldCheck size={14} className="text-[#78716c]" />
              <span>Request log</span>
            </button>
          </div>

          <div
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border select-none ${statusMeta.cls}`}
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

      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-[#1a1a18]/30 z-40"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
};
