import React from 'react';
import { X, ShieldCheck, Cpu, CheckCircle2, Lock } from 'lucide-react';
import type { AuditLogEntry } from '../types';

interface AuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: AuditLogEntry[];
}

export const AuditModal: React.FC<AuditModalProps> = ({ isOpen, onClose, logs }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200 font-sans">
      <div className="bg-white border border-[#d9e3ee] rounded-xl max-w-3xl w-full flex flex-col shadow-2xl overflow-hidden text-[#17283b]">
        {/* Header */}
        <div className="p-4 px-5 border-b border-[#d9e3ee] flex items-center justify-between bg-[#f4f7fb]">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-[#00875a]" />
            <h3 className="text-sm font-bold text-[#17283b]">Provider request log</h3>
          </div>
          <button
            type="button"
            className="p-1 rounded text-[#485a6f] hover:text-[#17283b] hover:bg-white transition-colors cursor-pointer"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs">
          {/* Isolation Banner */}
          <div className="flex items-start gap-3 p-3.5 bg-[#edf3fa] rounded-lg border border-[#d9e3ee]">
            <Lock size={20} className="text-[#153e62] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[#153e62] text-xs">Independent panel requests</div>
              <div className="text-xs text-[#485a6f] mt-0.5 leading-relaxed">
                Stage 1 Agent calls are dispatched as separate, parallel HTTP payloads with no prior panel replies before the debate round.
              </div>
            </div>
          </div>

          {/* Audit Logs Table */}
          <div className="border border-[#d9e3ee] rounded-lg overflow-x-auto">
            {!logs.length && <p className="p-3">No live panel requests in this session.</p>}
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#f4f7fb] border-b border-[#d9e3ee] text-[#485a6f] font-mono text-[10px] uppercase">
                  <th className="py-2.5 px-3">Pipeline Stage</th>
                  <th className="py-2.5 px-3">Target</th>
                  <th className="py-2.5 px-3">Dispatched</th>
                  <th className="py-2.5 px-3">Duration</th>
                  <th className="py-2.5 px-3">Tokens</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d9e3ee] font-mono text-[11px]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#f4f7fb]">
                    <td className="py-2 px-3 text-[#153e62] font-medium">{log.callType}</td>
                    <td className="py-2 px-3">
                      {log.agentRole ? (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#edf3fa] text-[#153e62] border border-[#d9e3ee]">
                          {log.agentRole.toUpperCase()}
                        </span>
                      ) : (
                        <span className="text-[#485a6f]">GLOBAL</span>
                      )}
                    </td>
                    <td className="py-2 px-3 text-[#485a6f]">{new Date(log.dispatchedAt).toLocaleTimeString()}</td>
                    <td className="py-2 px-3 font-semibold text-[#17283b]">{log.durationMs}ms</td>
                    <td className="py-2 px-3 text-[#485a6f]">{log.inputTokenCount ?? '-'} / {log.outputTokenCount ?? '-'}</td>
                    <td className="py-2 px-3">
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-[10px]">
                        <CheckCircle2 size={11} /> Completed
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center gap-1.5 text-[#485a6f] text-[11px]">
            <Cpu size={13} className="text-[#153e62]" />
            <span>Token counts are reported by the provider when available.</span>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 px-5 border-t border-[#d9e3ee] flex justify-end bg-[#f4f7fb]">
          <button
            type="button"
            className="px-4 py-1.5 rounded-md bg-[#153e62] hover:bg-[#235983] text-white text-xs font-semibold shadow-xs cursor-pointer"
            onClick={onClose}
          >
            Close Audit Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
