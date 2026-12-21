import React from 'react';
import { TrendingUp, TrendingDown, Minus, ShieldAlert, Activity } from 'lucide-react';
import type { StanceSnapshot } from '../types';
import { AGENT_CONFIGS } from '../data/defaultPrompts';

interface StanceRadarProps {
  snapshots: StanceSnapshot[];
}

export const StanceRadar: React.FC<StanceRadarProps> = ({ snapshots }) => {
  return (
    <div className="flex flex-col bg-white border border-[#e6e2da] rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#efece6] mb-3">
        <div className="flex items-center gap-2">
          <Activity size={15} className="text-[#134e4a]" />
          <div>
            <h4 className="text-xs font-semibold text-[#1a1a18]">Opinion Shifts &amp; Stance Drift</h4>
            <p className="text-[11px] text-[#78716c]">Initial vs. post-deliberation scores</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-3 text-[10px] text-[#78716c]">
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full border border-[#a8a29e] bg-white" />Before</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#134e4a]" />After</span>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {snapshots.map((snap) => {
          const config = AGENT_CONFIGS[snap.agentRole];
          const isUp = snap.shiftDelta > 0;
          const isDown = snap.shiftDelta < 0;
          const initPct = Math.max(0, Math.min(100, snap.initialScore * 10));
          const finalPct = Math.max(0, Math.min(100, snap.postDebateScore * 10));

          return (
            <div key={snap.agentRole} className="p-3 rounded-xl bg-[#faf9f6] border border-[#e6e2da] flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1a1a18] truncate">{config.displayName}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-medium border ${
                    isUp
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : isDown
                      ? 'bg-rose-50 text-rose-800 border-rose-200'
                      : 'bg-white text-[#57534e] border-[#e6e2da]'
                  }`}>
                    {isUp && <TrendingUp size={10} />}
                    {isDown && <TrendingDown size={10} />}
                    {!isUp && !isDown && <Minus size={10} />}
                    <span>{isUp ? `+${snap.shiftDelta.toFixed(1)}` : snap.shiftDelta.toFixed(1)}</span>
                  </span>

                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono uppercase ${
                    snap.statusTag === 'VETO_TRIGGERED'
                      ? 'bg-rose-50 text-rose-800 border border-rose-200 font-semibold'
                      : 'bg-white text-[#78716c] border border-[#e6e2da]'
                  }`}>
                    {snap.statusTag === 'VETO_TRIGGERED' && <ShieldAlert size={9} className="mr-0.5 inline" />}
                    {snap.statusTag.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[11px] font-mono">
                <span className="text-[10px] text-[#78716c] w-14">Init {snap.initialScore.toFixed(1)}</span>
                <div className="flex-1 h-1.5 bg-[#e6e2da] rounded-full relative">
                  <div
                    className="absolute top-0 bottom-0 left-0 bg-[#134e4a] rounded-full transition-all duration-500"
                    style={{ width: `${finalPct}%` }}
                  />
                  <span
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-white border-2 border-[#a8a29e]"
                    style={{ left: `${initPct}%` }}
                  />
                  <span
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#134e4a] border-2 border-white"
                    style={{ left: `${finalPct}%` }}
                  />
                </div>
                <span className="text-[10px] font-semibold text-[#134e4a] w-14 text-right">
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
