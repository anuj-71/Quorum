import { useState, useCallback, useEffect, Suspense, lazy } from 'react';
import { Sidebar, type ActiveNavView } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { DashboardView } from './components/DashboardView';
import { CandidatesView } from './components/CandidatesView';
import { AgentCards } from './components/AgentCards';
import { StanceRadar } from './components/StanceRadar';
import { DebateArena } from './components/DebateArena';
import { VoiceStudio } from './components/VoiceStudio';
import { RecruiterInterjection } from './components/RecruiterInterjection';
import { FinalDossier } from './components/FinalDossier';
import { DossierViewer } from './components/DossierViewer';

// Lazy-load heavy dialog components for maximum efficiency and instant initial render
const UploadModal = lazy(() => import('./components/UploadModal').then(m => ({ default: m.UploadModal })));
const AuditModal = lazy(() => import('./components/AuditModal').then(m => ({ default: m.AuditModal })));
const JobDescriptionModal = lazy(() => import('./components/JobDescriptionModal').then(m => ({ default: m.JobDescriptionModal })));
const CandidateComparisonModal = lazy(() => import('./components/CandidateComparisonModal').then(m => ({ default: m.CandidateComparisonModal })));

import { PRELOADED_SCENARIOS } from './data/preloadedCandidates';
import type { CandidateProfile, EvidenceQuote, AuditLogEntry, DebateTurn } from './types';
import { runIsolatedAgentEvaluations } from './engine/agentRunner';
import { generateDebateTurns, handleRecruiterInterjection } from './engine/debateEngine';
import { computeNonAveragingDecision } from './engine/decisionEngine';
import { fetchServerStatus } from './engine/llmClient';

export function App() {
  // Navigation View State
  const [activeView, setActiveView] = useState<ActiveNavView>('dashboard');

  // Scenario & Candidate State
  const defaultScenario = PRELOADED_SCENARIOS['candidate_a'];
  const [candidate, setCandidate] = useState<CandidateProfile | null>(defaultScenario.profile);
  const [opinions, setOpinions] = useState(defaultScenario.isolatedOpinions);
  const [debateTurns, setDebateTurns] = useState<DebateTurn[]>(defaultScenario.debateTurns);
  const [finalDossier, setFinalDossier] = useState(defaultScenario.finalDossier);

  // Server mode: LIVE_GEMINI / WAKING / OFFLINE_DEMO
  const [serverMode, setServerMode] = useState<'LIVE_GEMINI' | 'OFFLINE_DEMO' | 'WAKING' | null>(null);

  // Fetch server status once on mount (with cold-start awareness)
  useEffect(() => {
    const slowTimer = window.setTimeout(() => {
      setServerMode((cur) => (cur === null ? 'WAKING' : cur));
    }, 3000);
    fetchServerStatus().then((mode) => {
      window.clearTimeout(slowTimer);
      setServerMode(mode);
    });
    return () => window.clearTimeout(slowTimer);
  }, []);

  // Interaction State
  const [activeCitation, setActiveCitation] = useState<EvidenceQuote | null>(null);
  const [activeTurnIndex, setActiveTurnIndex] = useState<number>(-1);
  const [isDeliberating, setIsDeliberating] = useState<boolean>(false);
  const [isInterjecting, setIsInterjecting] = useState<boolean>(false);

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isAuditOpen, setIsAuditOpen] = useState(false);
  const [isJobDescriptionOpen, setIsJobDescriptionOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const [notice, setNotice] = useState<string | null>(null);
  const [sample, setSample] = useState(true);
  const openInterview = () => {
    if (serverMode === 'LIVE_GEMINI' && !isDeliberating) setIsUploadOpen(true);
    else if (serverMode !== 'LIVE_GEMINI') setNotice('Live interviews require a configured Gemini server.');
  };

  // Handle Switching Preset Archetypes
  const handleSelectScenario = useCallback((key: string) => {
    const scenario = PRELOADED_SCENARIOS[key];
    if (scenario) {
      setCandidate(scenario.profile);
      setSample(true);
      setNotice(null);
      setAuditLogs([]);
      setOpinions(scenario.isolatedOpinions);
      setDebateTurns(scenario.debateTurns);
      setFinalDossier(scenario.finalDossier);
      setActiveCitation(null);
      setActiveTurnIndex(-1);
    }
  }, []);

  // Handle Citation Selection
  const handleSelectCitation = useCallback((quote: EvidenceQuote) => {
    setActiveCitation(quote);
    setActiveView('evidence');
  }, []);

  // Handle Custom Candidate Upload
  const handleUploadCandidate = useCallback(async (newCandidate: CandidateProfile) => {
    setNotice(null);
    setIsDeliberating(true);
    try {
      const { opinions: newOpinions, auditLogs: evalLogs } = await runIsolatedAgentEvaluations(newCandidate);
      const turns = await generateDebateTurns(newCandidate, newOpinions);
      const dossier = computeNonAveragingDecision(newCandidate.id, newCandidate.name, newOpinions, turns);
      setCandidate(newCandidate);
      setOpinions(newOpinions);
      setDebateTurns(turns);
      setFinalDossier(dossier);
      setAuditLogs(evalLogs);
      setActiveCitation(null);
      setActiveTurnIndex(-1);
      setSample(false);
      setActiveView('decisions');
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Please retry.';
      setNotice('The panel could not complete this interview. ' + detail);
    } finally {
      setIsDeliberating(false);
    }
  }, []);

  // Handle Recruiter "5th Chair" Interjection
  const handleRecruiterSubmit = useCallback(async (question: string) => {
    if (!candidate || !opinions) return;
    if (serverMode !== 'LIVE_GEMINI') {
      setNotice('Live follow-up questions require a configured Gemini server.');
      return;
    }
    setNotice(null);
    setIsInterjecting(true);
    try {
      const reactiveTurns = await handleRecruiterInterjection(question, candidate, opinions, debateTurns);
      const updatedTurns = [...debateTurns, ...reactiveTurns];
      setDebateTurns(updatedTurns);

      // Recompute decision dossier with new turns
      const updatedDossier = computeNonAveragingDecision(candidate.id, candidate.name, opinions, updatedTurns);
      setFinalDossier(updatedDossier);

      // Focus on new turn
      setActiveTurnIndex(updatedTurns.length - 2);
    } catch {
      setNotice('The panel could not answer this question. Please retry.');
    } finally {
      setIsInterjecting(false);
    }
  }, [candidate, opinions, debateTurns, serverMode]);

  // Reset current session
  const handleResetSession = useCallback(() => {
    handleSelectScenario('candidate_a');
    setActiveView('dashboard');
  }, [handleSelectScenario]);

  return (
    <div className="flex flex-col md:flex-row h-dvh w-full bg-[#f8fafc] text-slate-900 overflow-hidden font-sans selection:bg-blue-100 selection:text-[#1e3a5f]">
      {/* Left Desktop Sidebar / Mobile Drawer */}
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        candidate={candidate}
        serverMode={serverMode}
        onOpenUpload={openInterview}
        onOpenAudit={() => setIsAuditOpen(true)}
        onOpenCompare={() => setIsCompareOpen(true)}
        onOpenJobDescription={() => setIsJobDescriptionOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden bg-[#f8fafc]">
        {/* Top App Bar */}
        <TopHeader
          activeView={activeView}
          onReset={handleResetSession}
          isDeliberating={isDeliberating}
          isSample={sample}
          onOpenCompare={() => setIsCompareOpen(true)}
          onOpenJobDescription={() => setIsJobDescriptionOpen(true)}
        />

        {serverMode === 'WAKING' && (
          <div role="status" className="px-4 md:px-6 py-2.5 bg-amber-50 border-b border-amber-200 text-xs text-amber-900 flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
            <span>Waking Quorum server on Render Free (typically 30–55s). Prepared sample cases work immediately.</span>
          </div>
        )}

        {isDeliberating && (
          <div role="status" className="px-4 md:px-6 py-3 bg-blue-50 border-b border-blue-200 text-xs text-blue-900 flex items-center justify-between gap-3 shrink-0">
            <span className="flex items-center gap-2 font-medium">
              <span className="w-3.5 h-3.5 border-2 border-blue-700 border-r-transparent rounded-full animate-spin shrink-0" />
              <span>Running live multi-agent panel: isolated evaluations → debate → Bayesian synthesis…</span>
            </span>
            <span className="font-mono text-[11px] text-blue-700 hidden sm:inline">Live Gemini</span>
          </div>
        )}

        {notice && (
          <div role="alert" className="px-4 md:px-6 py-2.5 bg-amber-50 border-b border-amber-200 text-xs text-amber-950 flex items-center justify-between gap-3 shrink-0">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="font-semibold underline cursor-pointer shrink-0">Dismiss</button>
          </div>
        )}
        {/* Dynamic Workspace Canvas */}
        <main className="flex-1 overflow-y-auto custom-scrollbar bg-[#f8fafc]">

          {/* VIEW 1: Dashboard */}
          {activeView === 'dashboard' && (
            <DashboardView
              candidate={candidate}
              opinions={opinions}
              finalDossier={finalDossier}
              onSelectScenario={handleSelectScenario}
              onOpenUpload={openInterview}
              onNavigate={setActiveView}
            />
          )}

          {/* VIEW 2: Candidates */}
          {activeView === 'candidates' && (
            <CandidatesView
              currentCandidate={candidate}
              onSelectScenario={handleSelectScenario}
              onOpenUpload={openInterview}
              onNavigate={setActiveView}
              onOpenCompare={() => setIsCompareOpen(true)}
              onOpenJobDescription={() => setIsJobDescriptionOpen(true)}
            />
          )}

          {/* VIEW 3: AI Panel (Stage 1: Isolated Evals) */}
          {activeView === 'aipanel' && opinions && (
            <div className="p-8 max-w-7xl mx-auto w-full">
              <div className="mb-6 pb-3 border-b border-[#d9e3ee]">
                <div className="text-[10px] font-mono font-bold text-[#153e62] tracking-wider uppercase mb-1">
                  Stage 1: Independent Panel Review
                </div>
                <h2 className="text-2xl font-bold text-[#17283b] tracking-tight">Independent Evaluator Panels</h2>
                <p className="text-xs text-[#485a6f] mt-0.5">
                  4 isolated agent perspectives scrutinizing source evidence with zero cross-talk.
                </p>
              </div>

              <AgentCards
                opinions={opinions}
                onSelectCitation={handleSelectCitation}
                activeCitation={activeCitation}
              />
            </div>
          )}

          {/* VIEW 4: Panel Debates (Stage 2: Live Arena, Radar, Voice) */}
          {activeView === 'debates' && debateTurns.length > 0 && (
            <div className="p-8 max-w-7xl mx-auto w-full flex flex-col gap-6">
              <div className="pb-3 border-b border-[#d9e3ee]">
                <div className="text-[10px] font-mono font-bold text-[#ba1a1a] tracking-wider uppercase mb-1">
                  Stage 2: Multi-Agent Cross-Examination
                </div>
                <h2 className="text-2xl font-bold text-[#17283b] tracking-tight">Live Debate Arena & Voice Studio</h2>
                <p className="text-xs text-[#485a6f] mt-0.5">
                  Agents challenge claims, concede flawed premises, and reconcile contradictory evidence.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 items-start">
                {/* Main Debate Feed (7 cols) */}
                <div className="lg:col-span-7 flex flex-col gap-4">
                  <div className="h-[580px]">
                    <DebateArena
                      turns={debateTurns}
                      activeTurnIndex={activeTurnIndex}
                      onSelectCitation={handleSelectCitation}
                      activeCitation={activeCitation}
                    />
                  </div>
                  <RecruiterInterjection
                    onSubmitInterjection={handleRecruiterSubmit}
                    isLoading={isInterjecting}
                  />
                </div>

                {/* Companion Panel (5 cols) */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  {/* Stance Drift Radar Component */}
                  {finalDossier && (
                    <StanceRadar snapshots={finalDossier.stanceSnapshots} />
                  )}

                  {/* War Room Voice Debate Studio */}
                  <VoiceStudio
                    turns={debateTurns}
                    activeTurnIndex={activeTurnIndex}
                    onTurnChange={setActiveTurnIndex}
                  />
                </div>
              </div>
            </div>
          )}

          {/* VIEW 5: Decisions (Stage 3: Bayesian Synthesis) */}
          {activeView === 'decisions' && finalDossier && (
            <div className="p-8 max-w-7xl mx-auto w-full">
              <FinalDossier
                dossier={finalDossier}
                candidateName={candidate?.name || 'Candidate'}
                onSelectCitation={handleSelectCitation}
              />
            </div>
          )}

          {/* VIEW 6: Evidence Room & Ground Truth */}
          {activeView === 'evidence' && candidate && (
            <div className="p-8 max-w-7xl mx-auto w-full flex flex-col h-[calc(100vh-4rem)]">
              <div className="mb-4 pb-3 border-b border-[#d9e3ee] shrink-0">
                <div className="text-[10px] font-mono font-bold text-[#153e62] tracking-wider uppercase mb-1">
                  Traceability & Verifiable Ground Truth
                </div>
                <h2 className="text-2xl font-bold text-[#17283b] tracking-tight">Evidence Room & Ground Truth</h2>
                <p className="text-xs text-[#485a6f] mt-0.5">
                  Line-exact transcript & parsed resume ground truth. Every agent claim is grounded in source lines.
                </p>
              </div>

              <div className="flex-1 min-h-0">
                <DossierViewer
                  candidate={candidate}
                  activeCitation={activeCitation}
                  onClearCitation={() => setActiveCitation(null)}
                />
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Global Modals (Lazy Loaded for Efficiency) */}
      <Suspense fallback={null}>
        {isUploadOpen && (
          <UploadModal
            isOpen={isUploadOpen}
            onClose={() => setIsUploadOpen(false)}
            onUploadCandidate={handleUploadCandidate}
          />
        )}

        {isAuditOpen && (
          <AuditModal
            isOpen={isAuditOpen}
            onClose={() => setIsAuditOpen(false)}
            logs={auditLogs}
          />
        )}

        {isJobDescriptionOpen && (
          <JobDescriptionModal
            isOpen={isJobDescriptionOpen}
            onClose={() => setIsJobDescriptionOpen(false)}
          />
        )}

        {isCompareOpen && (
          <CandidateComparisonModal
            isOpen={isCompareOpen}
            onClose={() => setIsCompareOpen(false)}
            onSelectCandidate={handleSelectScenario}
          />
        )}
      </Suspense>
    </div>
  );
}

export default App;
