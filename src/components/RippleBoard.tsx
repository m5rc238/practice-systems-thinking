import React from 'react';
import { Clock, Layers, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { IcebergDepth, InterventionOption } from '../engine/types';

interface RippleBoardProps {
  mapSolved: boolean;
  intervention: InterventionOption | null;
}

const ICEBERG_LEVELS: { id: IcebergDepth; label: string; leverage: string }[] = [
  { id: 'event', label: '1. Event (Surface)', leverage: 'Low Leverage' },
  { id: 'pattern', label: '2. Patterns & Buffers', leverage: 'Low–Med Leverage' },
  { id: 'structure', label: '3. System Structure & Rules', leverage: 'High Leverage' },
  { id: 'mental-model', label: '4. Goals & Mental Models', leverage: 'Highest Leverage' },
];

export const RippleBoard: React.FC<RippleBoardProps> = ({ mapSolved, intervention }) => {
  if (!mapSolved) {
    return (
      <div className="ripple-card ripple-locked">
        <div className="ripple-header">
          <Layers size={18} />
          <h3>Phase 2: Second-Order Ripples &amp; The Iceberg Model</h3>
        </div>
        <p className="ripple-placeholder">
          First, finish mapping the <strong>?</strong> causal arrows above to uncover the hidden feedback loop. Once mapped, you&apos;ll test real-world interventions and compare their <strong>short-term</strong> vs. <strong>long-term</strong> ripple effects!
        </p>
      </div>
    );
  }

  if (!intervention) {
    return (
      <div className="ripple-card ripple-ready">
        <div className="ripple-header">
          <Layers size={18} />
          <h3>Phase 2 Unlocked — Pick an Intervention to Simulate!</h3>
        </div>
        <p className="ripple-placeholder">
          Select any of the 3 interventions in the left panel to trace its <strong>immediate effect</strong>, its <strong>second-order ripple</strong>, and where it sits on the <strong>Systems Thinking Iceberg</strong>. Try the tempting quick fixes too!
        </p>
      </div>
    );
  }

  return (
    <div className={`ripple-card ${intervention.isHighLeverage ? 'ripple-win' : 'ripple-trap'}`}>
      <div className="ripple-top-row">
        <div className="ripple-header">
          {intervention.isHighLeverage ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
          <h3>{intervention.title}</h3>
        </div>
        <span className={`depth-badge depth-${intervention.depth}`}>{intervention.depthLabel}</span>
      </div>

      <div className="ripple-grid">
        <div className="ripple-box">
          <span className="ripple-kicker">
            <Clock size={13} /> Short-Term Effect (First-Order)
          </span>
          <p>{intervention.shortTerm}</p>
        </div>
        <div className={`ripple-box ${intervention.isHighLeverage ? 'box-good' : 'box-bad'}`}>
          <span className="ripple-kicker">
            <TrendingUp size={13} /> Long-Term Ripple (Second-Order)
          </span>
          <p>{intervention.longTerm}</p>
        </div>
      </div>

      <div className="iceberg-strip" aria-label="Systems Thinking Iceberg depth">
        {ICEBERG_LEVELS.map((lvl) => {
          const active = lvl.id === intervention.depth;
          return (
            <div key={lvl.id} className={`iceberg-tier ${active ? 'active' : ''}`}>
              <strong>{lvl.label}</strong>
              <small>{lvl.leverage}</small>
            </div>
          );
        })}
      </div>

      <p className="ripple-verdict">{intervention.verdict}</p>
    </div>
  );
};
