import React from 'react';
import { TrendingUp, TrendingDown, Minus, ShieldAlert, Activity } from 'lucide-react';
import type { StanceSnapshot } from '../types';
import { AGENT_CONFIGS } from '../data/defaultPrompts';

interface StanceRadarProps {
  snapshots: StanceSnapshot[];
}

export const StanceRadar: React.FC<StanceRadarProps> = ({ snapshots }) => {
  return (
    <div className="flex flex-col bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
        <div className="flex items-center gap-2">
          <Activity size={16} className="text-[#1e3a5f]" />
          <div>
            <h4 className="text-xs font-bold text-slate-900">Opinion Shifts &amp; Stance Drift</h4>
            <p className="text-[11px] text-slate-500">Initial vs. post-debate agent scores</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-3 text-[10px] text-slate-500">
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-300" />Initial</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#1e3a5f]" />Final</span>
        </div>
      </div>

      {/* Agents List with dual-marker comparison track */}
      <div className="flex flex-col gap-2.5">
        {snapshots.map((snap) => {
          const config = AGENT_CONFIGS[snap.agentRole];
          const isUp = snap.shiftDelta > 0;
          const isDown = snap.shiftDelta < 0;
          const initPct = Math.max(0, Math.min(100, snap.initialScore * 10));
          const finalPct = Math.max(0, Math.min(100, snap.postDebateScore * 10));

          return (
            <div
              key={snap.agentRole}
              className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-semibold text-slate-900 truncate">{config.displayName}</span>
                  <span className="text-[10px] text-slate-500 hidden 2xl:inline truncate">({config.title})</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border ${
                    isUp
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : isDown
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}>
                    {isUp && <TrendingUp size={10} />}
                    {isDown && <TrendingDown size={10} />}
                    {!isUp && !isDown && <Minus size={10} />}
                    <span>{isUp ? `+${snap.shiftDelta.toFixed(1)}` : snap.shiftDelta.toFixed(1)}</span>
                  </span>

                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono uppercase ${
                    snap.statusTag === 'VETO_TRIGGERED'
                      ? 'bg-rose-100 text-rose-800 border border-rose-300 font-bold'
                      : 'bg-white text-slate-500 border border-slate-200'
                  }`}>
                    {snap.statusTag === 'VETO_TRIGGERED' && <ShieldAlert size={9} className="mr-0.5 inline" />}
                    {snap.statusTag.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* Dual-marker comparison track */}
              <div className="flex items-center gap-3 text-[11px] font-mono">
                <span className="text-[10px] text-slate-500 w-14">Init {snap.initialScore.toFixed(1)}</span>

                <div className="flex-1 h-2 bg-slate-200 rounded-full relative">
                  <div
                    className="absolute top-0 bottom-0 left-0 bg-[#1e3a5f] rounded-full transition-all duration-500"
                    style={{ width: `${finalPct}%` }}
                  />
                  <span
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-white border-2 border-slate-400"
                    style={{ left: `${initPct}%` }}
                    title={`Initial: ${snap.initialScore.toFixed(1)}`}
                  />
                  <span
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#1e3a5f] border-2 border-white shadow-sm"
                    style={{ left: `${finalPct}%` }}
                    title={`Final: ${snap.postDebateScore.toFixed(1)}`}
                  />
                </div>

                <span className="text-[10px] font-bold text-[#1e3a5f] w-16 text-right">
                  {snap.postDebateScore.toFixed(1)}/10
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
