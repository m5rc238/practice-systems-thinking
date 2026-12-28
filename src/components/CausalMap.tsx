import React from 'react';
import { CausalEdge, CausalNode, CausalPolarity, InterventionOption, SystemsCase } from '../engine/types';

interface CausalMapProps {
  systemsCase: SystemsCase;
  guesses: Record<string, CausalPolarity>;
  selectedEdgeId: string | null;
  mapSolved: boolean;
  activeIntervention: InterventionOption | null;
  onSelectEdge: (edgeId: string) => void;
  onToggleEdgePolarity: (edgeId: string) => void;
}

function getQuadraticPath(from: CausalNode, to: CausalNode, curve = 0) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;

  // Trim start/end so arrows meet the edge of node cards nicely
  const startTrim = 62;
  const endTrim = 66;
  const sx = from.x + ux * startTrim;
  const sy = from.y + uy * startTrim;
  const ex = to.x - ux * endTrim;
  const ey = to.y - uy * endTrim;

  // Perpendicular normal for arc curvature
  const nx = -uy;
  const ny = ux;
  const mx = (sx + ex) / 2 + nx * curve;
  const my = (sy + ey) / 2 + ny * curve;

  // Midpoint on quadratic Bezier (t = 0.5)
  const labelX = 0.25 * sx + 0.5 * mx + 0.25 * ex;
  const labelY = 0.25 * sy + 0.5 * my + 0.25 * ey;

  return {
    d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
    labelX,
    labelY,
    angle: Math.atan2(ey - my, ex - mx) * (180 / Math.PI),
  };
}

export const CausalMap: React.FC<CausalMapProps> = ({
  systemsCase,
  guesses,
  selectedEdgeId,
  mapSolved,
  activeIntervention,
  onSelectEdge,
  onToggleEdgePolarity,
}) => {
  const nodeMap = new Map(systemsCase.nodes.map((n) => [n.id, n]));

  const renderEdge = (edge: CausalEdge) => {
    const from = nodeMap.get(edge.from);
    const to = nodeMap.get(edge.to);
    if (!from || !to) return null;

    const geom = getQuadraticPath(from, to, edge.curve ?? 0);
    const isMystery = Boolean(edge.mystery);
    const guess = guesses[edge.id];
    const effectivePolarity: CausalPolarity | null = isMystery ? (guess ?? null) : edge.polarity;
    const isCorrect = isMystery && guess === edge.polarity;
    const isWrong = isMystery && guess !== undefined && guess !== edge.polarity;
    const isSelected = selectedEdgeId === edge.id;

    let stroke = '#64748b';
    let marker = 'url(#arrow-neutral)';
    if (effectivePolarity === 'same') {
      stroke = isWrong ? '#f43f5e' : '#0284c7';
      marker = isWrong ? 'url(#arrow-wrong)' : 'url(#arrow-same)';
    } else if (effectivePolarity === 'opposite') {
      stroke = isWrong ? '#f43f5e' : '#f59e0b';
      marker = isWrong ? 'url(#arrow-wrong)' : 'url(#arrow-opp)';
    } else if (isMystery) {
      stroke = '#6366f1';
      marker = 'url(#arrow-mystery)';
    }

    if (mapSolved && activeIntervention?.isHighLeverage) {
      stroke = '#10b981';
      marker = 'url(#arrow-win)';
    }

    const badgeText =
      effectivePolarity === 'same' ? '+' : effectivePolarity === 'opposite' ? '−' : '?';

    return (
      <g
        key={edge.id}
        className={`cld-edge ${isMystery ? 'clickable' : ''} ${isSelected ? 'selected' : ''}`}
        onClick={() => {
          onSelectEdge(edge.id);
          if (isMystery && !mapSolved) {
            onToggleEdgePolarity(edge.id);
          }
        }}
      >
        {/* Invisible wider hit target */}
        <path d={geom.d} fill="none" stroke="transparent" strokeWidth="22" />

        {/* Visible causal arrow */}
        <path
          d={geom.d}
          fill="none"
          stroke={stroke}
          strokeWidth={isSelected || isMystery ? 3.5 : 2.8}
          strokeDasharray={isMystery && !isCorrect ? '7 5' : undefined}
          markerEnd={marker}
          className={mapSolved ? 'edge-animated' : ''}
        />

        {/* Delay symbol || */}
        {edge.delayed && (
          <g transform={`translate(${geom.labelX + 40}, ${geom.labelY - 20})`}>
            <rect x="-20" y="-10" width="40" height="18" rx="6" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
            <text x="0" y="3" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#b45309">
              || delay
            </text>
          </g>
        )}

        {/* Polarity Pill (+ / − / ?) */}
        <g transform={`translate(${geom.labelX}, ${geom.labelY})`}>
          <circle
            r={isMystery ? 18 : 14}
            fill={
              isWrong
                ? '#ffe4e6'
                : isCorrect
                  ? '#d1fae5'
                  : effectivePolarity === 'same'
                    ? '#e0f2fe'
                    : effectivePolarity === 'opposite'
                      ? '#fef3c7'
                      : '#eef2ff'
            }
            stroke={isWrong ? '#f43f5e' : isCorrect ? '#10b981' : stroke}
            strokeWidth={isSelected ? 3.5 : 2.2}
          />
          <text
            y="5"
            textAnchor="middle"
            fontSize={isMystery ? 18 : 16}
            fontWeight="800"
            fill={isWrong ? '#be123c' : isCorrect ? '#047857' : stroke}
          >
            {badgeText}
          </text>
        </g>
      </g>
    );
  };

  return (
    <div className={`map-card ${activeIntervention?.isHighLeverage ? 'map-solved' : ''}`}>
      <div className="map-header">
        <div className="map-title-group">
          <span className="map-eyebrow">Interactive Causal Loop Map</span>
          <span className="map-sub">
            {mapSolved
              ? 'Loop uncovered! Test an intervention on the left to watch ripple effects.'
              : 'Click any "?" circle to toggle + (Same direction) or − (Opposite direction)'}
          </span>
        </div>
        <div className="map-legend">
          <span className="pill-same">+ Same</span>
          <span className="pill-opp">− Opposite</span>
        </div>
      </div>

      <svg viewBox="0 0 600 340" className="cld-svg" role="img" aria-label="Causal loop diagram">
        <defs>
          <marker id="arrow-neutral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
          </marker>
          <marker id="arrow-same" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
          </marker>
          <marker id="arrow-opp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
          </marker>
          <marker id="arrow-mystery" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#6366f1" />
          </marker>
          <marker id="arrow-wrong" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
          </marker>
          <marker id="arrow-win" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
          </marker>
        </defs>

        {/* Subtle dot grid */}
        <pattern id="dotGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.2" fill="#cbd5e1" opacity="0.65" />
        </pattern>
        <rect width="600" height="340" rx="14" fill="#f8fafc" />
        <rect width="600" height="340" rx="14" fill="url(#dotGrid)" />

        {/* Central Loop Badge (lights up once mapped!) */}
        <g
          transform={`translate(${systemsCase.loopBadge.x}, ${systemsCase.loopBadge.y})`}
          opacity={mapSolved ? 1 : 0.35}
        >
          <circle
            r="30"
            fill={
              activeIntervention?.isHighLeverage
                ? '#d1fae5'
                : systemsCase.loopBadge.type === 'R'
                  ? '#fef3c7'
                  : '#ccfbf1'
            }
            stroke={
              activeIntervention?.isHighLeverage
                ? '#10b981'
                : systemsCase.loopBadge.type === 'R'
                  ? '#f59e0b'
                  : '#0d9488'
            }
            strokeWidth="2.5"
            strokeDasharray={mapSolved ? undefined : '5 4'}
          />
          <text
            y="8"
            textAnchor="middle"
            fontSize="24"
            fontWeight="800"
            fill={
              activeIntervention?.isHighLeverage
                ? '#047857'
                : systemsCase.loopBadge.type === 'R'
                  ? '#b45309'
                  : '#0f766e'
            }
          >
            {systemsCase.loopBadge.type}
          </text>
          <rect x="-56" y="36" width="112" height="18" rx="9" fill="rgba(255,255,255,0.9)" />
          <text y="48" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
            {mapSolved ? systemsCase.loopBadge.label : 'Hidden Loop'}
          </text>
        </g>

        {/* Edges */}
        {systemsCase.edges.map(renderEdge)}

        {/* Nodes */}
        {systemsCase.nodes.map((node) => {
          const outcome = activeIntervention?.nodeOutcomes[node.id];
          const lines = node.label.split('\n');
          const bg =
            outcome === 'better'
              ? '#ecfdf5'
              : outcome === 'worse'
                ? '#fff1f2'
                : '#ffffff';
          const border =
            outcome === 'better'
              ? '#10b981'
              : outcome === 'worse'
                ? '#f43f5e'
                : node.role === 'symptom'
                  ? '#f59e0b'
                  : '#334155';

          return (
            <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
              <rect
                x="-64"
                y="-34"
                width="128"
                height="68"
                rx="14"
                fill={bg}
                stroke={border}
                strokeWidth={outcome ? 3 : 2.2}
                filter="drop-shadow(0 4px 8px rgba(15, 23, 42, 0.08))"
              />
              <text x="0" y="-11" textAnchor="middle" fontSize="18">
                {node.icon}
              </text>
              {lines.map((line, idx) => (
                <text
                  key={idx}
                  x="0"
                  y={lines.length === 1 ? 14 : 9 + idx * 14}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {line}
                </text>
              ))}
              {outcome && (
                <g transform="translate(52, -26)">
                  <circle
                    r="11"
                    fill={outcome === 'better' ? '#10b981' : outcome === 'worse' ? '#f43f5e' : '#94a3b8'}
                  />
                  <text y="4" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
                    {outcome === 'better' ? '✓' : outcome === 'worse' ? '!' : '—'}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Selected link explanation strip */}
      {selectedEdgeId && (
        <div className="edge-inspector">
          {(() => {
            const edge = systemsCase.edges.find((e) => e.id === selectedEdgeId);
            if (!edge) return null;
            const fromLabel = nodeMap.get(edge.from)?.label.replace('\n', ' ');
            const toLabel = nodeMap.get(edge.to)?.label.replace('\n', ' ');
            const isMystery = Boolean(edge.mystery);
            const guess = guesses[edge.id];
            const revealed = !isMystery || guess === edge.polarity;
            return (
              <>
                <strong>
                  {fromLabel} → {toLabel}:
                </strong>{' '}
                {revealed
                  ? edge.explanation
                  : 'Decide if an increase in the first factor pushes the second in the SAME (+) or OPPOSITE (−) direction.'}
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
};
