import React from 'react';
import { LevelDefinition, SimulationPoint } from '../engine/types';

interface SystemChartProps {
  level: LevelDefinition;
  points: SimulationPoint[];
  currentStep: number;
  passed: boolean;
  onSelectStep: (step: number) => void;
}

export const SystemChart: React.FC<SystemChartProps> = ({
  level,
  points,
  currentStep,
  passed,
  onSelectStep,
}) => {
  const width = 560;
  const height = 210;
  const pad = { top: 20, right: 20, bottom: 32, left: 48 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const xScale = (step: number) => pad.left + (step / level.totalSteps) * innerW;
  const yScale = (val: number) => {
    const clamped = Math.max(level.yMin, Math.min(level.yMax, val));
    return pad.top + innerH - ((clamped - level.yMin) / (level.yMax - level.yMin)) * innerH;
  };

  const tz = level.targetZone;
  const tzX = xScale(tz.startStep);
  const tzW = xScale(tz.endStep) - tzX;
  const tzY = yScale(tz.max);
  const tzH = Math.max(4, yScale(tz.min) - tzY);

  const visiblePoints = points.slice(0, currentStep + 1);
  const fullPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(p.step).toFixed(1)} ${yScale(p.stock).toFixed(1)}`)
    .join(' ');
  const activePath = visiblePoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(p.step).toFixed(1)} ${yScale(p.stock).toFixed(1)}`)
    .join(' ');

  const currentPoint = points[Math.min(currentStep, points.length - 1)] ?? points[0];
  const eventPoint = points.find((p) => p.eventLabel);

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => level.yMin + t * (level.yMax - level.yMin));

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const step = Math.round(((relX - pad.left) / innerW) * level.totalSteps);
    onSelectStep(Math.max(0, Math.min(level.totalSteps, step)));
  };

  return (
    <div className="chart-card">
      <div className="chart-header">
        <span className="chart-title">
          Behavior Over Time: <strong>{level.stockName}</strong>
        </span>
        <span className="chart-legend">
          <span className="legend-dot target" /> Target: {tz.label}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="chart-svg"
        onClick={handleSvgClick}
        role="img"
        aria-label="Behavior over time chart"
      >
        {/* Horizontal grid lines */}
        {yTicks.map((val, i) => {
          const y = yScale(val);
          return (
            <g key={i}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="#e2e8f0" strokeWidth="1" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#64748b">
                {Math.round(val)}
              </text>
            </g>
          );
        })}

        {/* Target Zone */}
        <rect
          x={tzX}
          y={tzY}
          width={tzW}
          height={tzH}
          rx="6"
          fill={passed ? 'rgba(16, 185, 129, 0.22)' : 'rgba(16, 185, 129, 0.14)'}
          stroke="#10b981"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />

        {/* Danger max line */}
        {level.dangerMax !== undefined && (
          <g>
            <line
              x1={pad.left}
              y1={yScale(level.dangerMax)}
              x2={width - pad.right}
              y2={yScale(level.dangerMax)}
              stroke="#ef4444"
              strokeWidth="1.2"
              strokeDasharray="4 4"
              opacity="0.7"
            />
            <text x={width - pad.right - 4} y={yScale(level.dangerMax) - 4} textAnchor="end" fontSize="10" fill="#ef4444">
              Danger ({level.dangerMax})
            </text>
          </g>
        )}

        {/* Event marker (e.g., Blizzard) */}
        {eventPoint && (
          <g>
            <line
              x1={xScale(eventPoint.step)}
              y1={pad.top}
              x2={xScale(eventPoint.step)}
              y2={height - pad.bottom}
              stroke="#6366f1"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <text
              x={xScale(eventPoint.step) + 5}
              y={pad.top + 12}
              fontSize="10"
              fontWeight="700"
              fill="#4f46e5"
            >
              {eventPoint.eventLabel}
            </text>
          </g>
        )}

        {/* Ghost preview of full curve */}
        <path d={fullPath} fill="none" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="4 4" />

        {/* Active animated curve */}
        <path
          d={activePath}
          fill="none"
          stroke={passed ? '#10b981' : '#0284c7'}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Playhead scrubber */}
        {currentPoint && (
          <g>
            <line
              x1={xScale(currentPoint.step)}
              y1={pad.top}
              x2={xScale(currentPoint.step)}
              y2={height - pad.bottom}
              stroke="#94a3b8"
              strokeWidth="1"
              opacity="0.6"
            />
            <circle
              cx={xScale(currentPoint.step)}
              cy={yScale(currentPoint.stock)}
              r="6"
              fill={passed ? '#10b981' : '#0284c7'}
              stroke="#ffffff"
              strokeWidth="2.5"
            />
          </g>
        )}

        {/* X Axis labels */}
        <text x={pad.left} y={height - 8} fontSize="11" fill="#64748b">
          0 {level.timeUnit}
        </text>
        <text x={pad.left + innerW / 2} y={height - 8} textAnchor="middle" fontSize="11" fill="#64748b">
          Time ({level.timeUnit}) — click chart to scrub
        </text>
        <text x={width - pad.right} y={height - 8} textAnchor="end" fontSize="11" fill="#64748b">
          {level.totalSteps} {level.timeUnit}
        </text>
      </svg>
    </div>
  );
};
