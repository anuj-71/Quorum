import { ArrowRight, FileText, Plus, Scale, Users } from 'lucide-react';
import { PRELOADED_SCENARIOS } from '../data/preloadedCandidates';
import type { CandidateProfile, FinalDecisionDossier, AgentOpinion, AgentRole } from '../types';
import type { ActiveNavView } from './Sidebar';

interface DashboardViewProps {
  candidate: CandidateProfile | null;
  opinions?: Record<AgentRole, AgentOpinion> | null;
  finalDossier: FinalDecisionDossier | null;
  onSelectScenario: (key: string) => void;
  onOpenUpload: () => void;
  onNavigate: (view: ActiveNavView) => void;
}

export function DashboardView({ candidate, onSelectScenario, onOpenUpload, onNavigate }: DashboardViewProps) {
  return (
    <div className="interview-home">
      <section className="interview-intro">
        <div>
          <h2>Read the evidence.<br />Question the verdict.</h2>
          <p>Run an interview through four independent reviewers, follow their debate, and check the original evidence behind the decision.</p>
          <button type="button" onClick={onOpenUpload} className="interview-primary">
            <Plus size={18} aria-hidden="true" /> New interview
          </button>
        </div>
        <div className="interview-steps">
          <h3>How a review works</h3>
          <ol>
            <li><Users aria-hidden="true" /><span><strong>Panel review</strong>Four perspectives assess the same material.</span></li>
            <li><FileText aria-hidden="true" /><span><strong>Evidence check</strong>Trace citations to the source documents.</span></li>
            <li><Scale aria-hidden="true" /><span><strong>Decision</strong>Follow the argument behind the verdict.</span></li>
          </ol>
        </div>
      </section>
      <div className="interview-library">
        <section>
          <h3>Sample interviews</h3>
          <p>Explore prepared cases with their original source material.</p>
          {Object.entries(PRELOADED_SCENARIOS).map(([key, { profile }]) => (
            <button type="button" key={key} className="interview-sample" onClick={() => { onSelectScenario(key); onNavigate('aipanel'); }}>
              <span><strong>{profile.name}</strong><small>{profile.targetRole}</small></span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          ))}
        </section>
        {candidate && (
          <section className="interview-current">
            <h3>Open case</h3>
            <strong>{candidate.name}</strong>
            <p>{candidate.targetRole}</p>
            <button type="button" onClick={() => onNavigate('evidence')}>View source evidence <ArrowRight size={14} aria-hidden="true" /></button>
          </section>
        )}
      </div>
    </div>
  );
}
