import React from 'react';
import { ControlValues, LevelDefinition, LoopPolarity, SimulationPoint } from '../engine/types';

interface ScenarioStageProps {
  level: LevelDefinition;
  point: SimulationPoint;
  values: ControlValues;
  passed: boolean;
}

function getActiveLoop(values: ControlValues): LoopPolarity {
  for (const val of Object.values(values)) {
    if (val === 'balancing' || val === 'reinforcing') return val;
  }
  return 'off';
}

export const ScenarioStage: React.FC<ScenarioStageProps> = ({ level, point, values, passed }) => {
  const ratio = Math.max(0, Math.min(1, (point.stock - level.yMin) / (level.yMax - level.yMin)));
  const rawNet = point.inflow - point.outflow;
  const net = Math.abs(rawNet) < 0.05 ? 0 : rawNet;
  const outflowDisplay = Math.abs(point.outflow) < 0.05 ? 0 : point.outflow;
  const activeLoop = getActiveLoop(values);

  return (
    <div className={`stage-card theme-${level.theme} ${passed ? 'stage-passed' : ''}`}>
      <div className="stage-hud">
        <div className="hud-pill hud-stock">
          <span className="hud-label">{level.stockName}</span>
          <span className="hud-value">
            {point.stock.toFixed(1)} <small>{level.stockUnit}</small>
          </span>
        </div>
        <div className="hud-pill hud-in">
          <span className="hud-label">Inflow</span>
          <span className="hud-value">+{point.inflow.toFixed(1)}</span>
        </div>
        <div className="hud-pill hud-out">
          <span className="hud-label">Outflow</span>
          <span className="hud-value">{outflowDisplay > 0 ? `−${outflowDisplay.toFixed(1)}` : '0.0'}</span>
        </div>
        <div className={`hud-pill ${net > 0.15 ? 'hud-net-pos' : net < -0.15 ? 'hud-net-neg' : 'hud-net-flat'}`}>
          <span className="hud-label">Net Δ</span>
          <span className="hud-value">
            {net >= 0 ? '+' : ''}
            {net.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="stage-svg-wrap">
        {level.theme === 'bathtub' && <BathtubScene ratio={ratio} point={point} />}
        {level.theme === 'greenhouse' && (
          <GreenhouseScene ratio={ratio} point={point} activeLoop={activeLoop} />
        )}
        {level.theme === 'bakery' && (
          <BakeryScene ratio={ratio} point={point} isInventory={level.id === 9} activeLoop={activeLoop} />
        )}
        {level.theme === 'shower' && <ShowerScene point={point} />}
        {level.theme === 'forest' && <ForestScene ratio={ratio} point={point} activeLoop={activeLoop} />}
        {level.theme === 'commons' && (
          <CommonsScene
            ratio={ratio}
            point={point}
            boats={typeof values.boats === 'number' ? values.boats : 6}
            activeLoop={activeLoop}
          />
        )}
        {level.theme === 'traffic' && (
          <TrafficScene
            ratio={ratio}
            point={point}
            lanes={typeof values.lanes === 'number' ? values.lanes : 4}
            hasTransit={values.transitLoop === 'balancing'}
          />
        )}
      </div>

      {activeLoop !== 'off' && (
        <div className={`loop-badge-float loop-${activeLoop}`}>
          <span className="loop-letter">{activeLoop === 'balancing' ? 'B' : 'R'}</span>
          <span>{activeLoop === 'balancing' ? 'Balancing Loop Active (−)' : 'Reinforcing Loop Active (+)'}</span>
        </div>
      )}
    </div>
  );
};

/* ---------- 1. BATHTUB SCENE ---------- */
const BathtubScene: React.FC<{ ratio: number; point: SimulationPoint }> = ({ ratio, point }) => {
  const waterHeight = Math.max(4, ratio * 116);
  const waterY = 206 - waterHeight;
  const inflowWidth = Math.min(18, Math.max(0, point.inflow * 2.2));
  const outflowWidth = Math.min(16, Math.max(0, point.outflow * 2));
  const overflowing = point.stock >= 99;

  return (
    <svg viewBox="0 0 560 270" className="scene-svg" role="img" aria-label="Bathtub stocks and flows scene">
      <defs>
        <linearGradient id="bathBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8f6ff" />
          <stop offset="100%" stopColor="#d4eefc" />
        </linearGradient>
        <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <clipPath id="tubClip">
          <path d="M128 90 L432 90 L414 198 Q410 212 394 212 L166 212 Q150 212 146 198 Z" />
        </clipPath>
      </defs>

      <rect width="560" height="270" fill="url(#bathBg)" rx="16" />
      {/* Subtle tiles */}
      <g stroke="#bae6fd" strokeWidth="1" opacity="0.55">
        {[40, 80, 120, 160, 200].map((y) => (
          <line key={y} x1="0" y1={y} x2="560" y2={y} />
        ))}
        {[70, 140, 210, 280, 350, 420, 490].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="230" />
        ))}
      </g>

      {/* Floor */}
      <rect x="0" y="226" width="560" height="44" fill="#cbd5e1" />

      {/* Faucet Pipe */}
      <path d="M85 45 L172 45 Q186 45 186 59 L186 70" fill="none" stroke="#64748b" strokeWidth="14" strokeLinecap="round" />
      <rect x="122" y="29" width="24" height="10" rx="4" fill="#0ea5e9" />
      <circle cx="134" cy="45" r="8" fill="#475569" />

      {/* Animated Inflow Stream */}
      {inflowWidth > 0.5 && (
        <rect
          x={186 - inflowWidth / 2}
          y="68"
          width={inflowWidth}
          height={Math.max(10, waterY - 66)}
          fill="#38bdf8"
          opacity="0.88"
          className="flow-stream"
        />
      )}

      {/* Tub Body */}
      <path
        d="M122 86 L438 86 L418 202 Q413 218 395 218 L165 218 Q147 218 142 202 Z"
        fill="#ffffff"
        stroke="#475569"
        strokeWidth="5"
      />

      {/* Water inside Tub */}
      <g clipPath="url(#tubClip)">
        <rect x="120" y={waterY} width="320" height={waterHeight + 18} fill="url(#waterGrad)" />
        {/* Water surface wave */}
        <path
          d={`M120 ${waterY} Q195 ${waterY - 5} 280 ${waterY} T440 ${waterY} L440 ${waterY + 10} L120 ${waterY + 10} Z`}
          fill="#7dd3fc"
          opacity="0.7"
        />
        {/* Cute Rubber Duck floating on water */}
        <g transform={`translate(305, ${Math.max(82, waterY - 18)})`}>
          <ellipse cx="0" cy="12" rx="16" ry="10" fill="#facc15" />
          <circle cx="11" cy="2" r="8" fill="#facc15" />
          <polygon points="18,1 25,4 18,6" fill="#f97316" />
          <circle cx="13" cy="0" r="1.6" fill="#0f172a" />
        </g>
      </g>

      {/* Overflow splash */}
      {overflowing && (
        <g fill="#38bdf8" opacity="0.85">
          <path d="M122 88 Q106 115 112 225 L122 225 Z" />
          <path d="M438 88 Q454 115 448 225 L438 225 Z" />
          <text x="280" y="62" textAnchor="middle" fill="#dc2626" fontWeight="700" fontSize="14">
            OVERFLOW!
          </text>
        </g>
      )}

      {/* Tub Rim & Feet */}
      <rect x="114" y="80" width="332" height="12" rx="6" fill="#f8fafc" stroke="#475569" strokeWidth="4" />
      <path d="M168 218 L158 232 M392 218 L402 232" stroke="#475569" strokeWidth="7" strokeLinecap="round" />

      {/* Drain Pipe & Outflow Stream */}
      <rect x="271" y="218" width="18" height="16" fill="#64748b" />
      {outflowWidth > 0.5 && (
        <rect
          x={280 - outflowWidth / 2}
          y="234"
          width={outflowWidth}
          height="32"
          fill="#0284c7"
          opacity="0.85"
          className="flow-stream"
        />
      )}

      {/* Labels */}
      <text x="86" y="26" fill="#0369a1" fontSize="12" fontWeight="700">
        INFLOW (+{point.inflow.toFixed(1)})
      </text>
      <text x="304" y="254" fill="#0369a1" fontSize="12" fontWeight="700">
        DRAIN (−{point.outflow.toFixed(1)})
      </text>
    </svg>
  );
};

/* ---------- 2. GREENHOUSE SCENE ---------- */
const GreenhouseScene: React.FC<{ ratio: number; point: SimulationPoint; activeLoop: LoopPolarity }> = ({
  ratio,
  point,
  activeLoop,
}) => {
  const isBlizzard = (point.secondary ?? 10) < 0;
  const tooCold = point.stock < 16;
  const tooHot = point.stock > 32;
  const heaterGlow = Math.min(1, point.inflow / 4);
  const plantScale = tooCold || tooHot ? 0.82 : 1.05;
  const plantColor = tooHot ? '#d97706' : tooCold ? '#60a5fa' : '#22c55e';

  return (
    <svg viewBox="0 0 560 270" className="scene-svg" role="img" aria-label="Greenhouse thermostat scene">
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isBlizzard ? '#1e293b' : '#bae6fd'} />
          <stop offset="100%" stopColor={isBlizzard ? '#475569' : '#e0f2fe'} />
        </linearGradient>
      </defs>
      <rect width="560" height="270" fill="url(#skyGrad)" rx="16" />

      {/* Blizzard snowflakes */}
      {isBlizzard && (
        <g fill="#ffffff" opacity="0.85">
          {[45, 95, 145, 430, 480, 520, 65, 495].map((x, i) => (
            <circle key={i} cx={x} cy={35 + ((i * 29) % 160)} r={i % 2 === 0 ? 3.5 : 2.5} />
          ))}
          <text x="485" y="34" textAnchor="middle" fill="#e0f2fe" fontSize="12" fontWeight="700">
            ❄️ −5°C Blizzard!
          </text>
        </g>
      )}

      {/* Ground */}
      <rect x="0" y="218" width="560" height="52" fill={isBlizzard ? '#cbd5e1' : '#86efac'} />

      {/* Greenhouse Glass Structure */}
      <path
        d="M110 218 L110 112 L280 42 L450 112 L450 218 Z"
        fill={tooHot ? 'rgba(254, 215, 170, 0.78)' : 'rgba(255, 255, 255, 0.72)'}
        stroke="#334155"
        strokeWidth="4"
      />
      <line x1="195" y1="77" x2="195" y2="218" stroke="#94a3b8" strokeWidth="2" />
      <line x1="280" y1="42" x2="280" y2="218" stroke="#94a3b8" strokeWidth="2" />
      <line x1="365" y1="77" x2="365" y2="218" stroke="#94a3b8" strokeWidth="2" />

      {/* Orchids / Plants */}
      {[185, 280, 365].map((x, idx) => (
        <g key={idx} transform={`translate(${x}, 212) scale(${plantScale})`}>
          <rect x="-18" y="-20" width="36" height="22" rx="4" fill="#c2410c" />
          <path d="M0 -20 Q-16 -46 -6 -66 Q4 -48 0 -20 Z" fill={plantColor} />
          <path d="M0 -20 Q16 -46 8 -68 Q-2 -48 0 -20 Z" fill={plantColor} />
          <circle cx="0" cy="-70" r="9" fill={tooHot ? '#ef4444' : tooCold ? '#93c5fd' : '#ec4899'} />
          <circle cx="0" cy="-70" r="3.5" fill="#fef08a" />
        </g>
      ))}

      {/* Heater Unit */}
      <g transform="translate(128, 170)">
        <rect x="0" y="0" width="40" height="46" rx="6" fill="#334155" />
        <rect
          x="6"
          y="8"
          width="28"
          height="30"
          rx="4"
          fill="#f97316"
          opacity={0.18 + heaterGlow * 0.82}
        />
        <text x="20" y="-8" textAnchor="middle" fill="#c2410c" fontSize="11" fontWeight="700">
          HEATER
        </text>
      </g>

      {/* Thermostat Sensor Wire */}
      <path
        d="M395 128 Q280 86 150 168"
        fill="none"
        stroke={activeLoop === 'balancing' ? '#0d9488' : activeLoop === 'reinforcing' ? '#f59e0b' : '#94a3b8'}
        strokeWidth={activeLoop === 'off' ? '2' : '4'}
        strokeDasharray={activeLoop === 'off' ? '6 6' : 'none'}
      />

      {/* Thermometer */}
      <g transform="translate(405, 115)">
        <rect x="-8" y="0" width="16" height="72" rx="8" fill="#ffffff" stroke="#334155" strokeWidth="3" />
        <rect
          x="-4"
          y={66 - ratio * 56}
          width="8"
          height={ratio * 56 + 6}
          rx="4"
          fill={tooHot ? '#ef4444' : tooCold ? '#3b82f6' : '#10b981'}
        />
        <circle cx="0" cy="74" r="12" fill={tooHot ? '#ef4444' : tooCold ? '#3b82f6' : '#10b981'} stroke="#334155" strokeWidth="3" />
      </g>
    </svg>
  );
};

/* ---------- 3. BAKERY SCENE (CUSTOMERS OR FLOUR INVENTORY) ---------- */
const BakeryScene: React.FC<{
  ratio: number;
  point: SimulationPoint;
  isInventory: boolean;
  activeLoop: LoopPolarity;
}> = ({ ratio, point, isInventory, activeLoop }) => {
  const count = Math.round(ratio * 14);
  return (
    <svg viewBox="0 0 560 270" className="scene-svg" role="img" aria-label="Neighborhood bakery scene">
      <rect width="560" height="270" fill="#fef3c7" rx="16" />
      {/* Awning */}
      <g>
        {Array.from({ length: 10 }).map((_, i) => (
          <rect
            key={i}
            x={30 + i * 50}
            y="24"
            width="50"
            height="32"
            rx="6"
            fill={i % 2 === 0 ? '#ea580c' : '#fff7ed'}
          />
        ))}
      </g>

      {/* Bakery Sign */}
      <rect x="175" y="68" width="210" height="34" rx="10" fill="#7c2d12" />
      <text x="280" y="90" textAnchor="middle" fill="#fef3c7" fontSize="14" fontWeight="700">
        {isInventory ? '🥖 FLOUR STOREROOM' : '🥐 SOURDOUGH BAKERY'}
      </text>

      {/* Floor / Counter */}
      <rect x="0" y="214" width="560" height="56" fill="#fed7aa" />
      <rect x="44" y="198" width="472" height="18" rx="6" fill="#9a3412" />

      {/* Render either Flour Sacks or Happy Customers */}
      {isInventory
        ? Array.from({ length: count }).map((_, i) => {
            const col = i % 7;
            const row = Math.floor(i / 7);
            const x = 90 + col * 60;
            const y = 172 - row * 36;
            return (
              <g key={i} transform={`translate(${x}, ${y})`}>
                <rect x="-18" y="-14" width="36" height="32" rx="10" fill="#fef9c3" stroke="#b45309" strokeWidth="2.5" />
                <text x="0" y="6" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400e">
                  FLOUR
                </text>
              </g>
            );
          })
        : Array.from({ length: count }).map((_, i) => {
            const col = i % 7;
            const row = Math.floor(i / 7);
            const x = 90 + col * 62;
            const y = 178 - row * 40;
            return (
              <g key={i} transform={`translate(${x}, ${y})`}>
                <circle cx="0" cy="-16" r="11" fill="#fb923c" />
                <path d="M-14 14 Q0 -4 14 14 Z" fill={i % 2 === 0 ? '#0d9488' : '#2563eb'} />
                <circle cx="-3.5" cy="-17" r="1.5" fill="#1e293b" />
                <circle cx="3.5" cy="-17" r="1.5" fill="#1e293b" />
                <path d="M-3 -12 Q0 -9 3 -12" stroke="#1e293b" strokeWidth="1.5" fill="none" />
              </g>
            );
          })}

      {activeLoop === 'reinforcing' && (
        <g transform="translate(475, 118)">
          <circle cx="0" cy="0" r="26" fill="#fef08a" stroke="#f59e0b" strokeWidth="3" />
          <text x="0" y="5" textAnchor="middle" fill="#b45309" fontSize="18" fontWeight="800">
            R+
          </text>
        </g>
      )}

      <text x="280" y="246" textAnchor="middle" fill="#7c2d12" fontSize="13" fontWeight="600">
        {isInventory
          ? `Arriving: +${point.inflow.toFixed(1)} bags/day  •  Baked: −${point.outflow.toFixed(1)} bags/day`
          : `New Fans: +${point.inflow.toFixed(1)}/wk  •  Churn: −${point.outflow.toFixed(1)}/wk`}
      </text>
    </svg>
  );
};

/* ---------- 4. SHOWER SCENE ---------- */
const ShowerScene: React.FC<{ point: SimulationPoint }> = ({ point }) => {
  const temp = point.stock;
  const color = temp > 45 ? '#ef4444' : temp < 34 ? '#38bdf8' : '#2dd4bf';
  const mood = temp > 45 ? '🔥 SCALDING!' : temp < 34 ? '🥶 FREEZING!' : '😌 JUST RIGHT';

  return (
    <svg viewBox="0 0 560 270" className="scene-svg" role="img" aria-label="Delayed shower pipe scene">
      <rect width="560" height="270" fill="#f1f5f9" rx="16" />

      {/* Delayed Pipe Loop */}
      <path
        d="M92 210 L92 120 Q92 95 117 95 L220 95 Q245 95 245 70 L245 55 Q245 40 270 40 L315 40"
        fill="none"
        stroke="#64748b"
        strokeWidth="14"
        strokeLinecap="round"
      />
      {/* Water pulse inside pipe */}
      <path
        d="M92 210 L92 120 Q92 95 117 95 L220 95 Q245 95 245 70 L245 55 Q245 40 270 40 L315 40"
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeDasharray="12 10"
      />

      {/* Knob */}
      <circle cx="92" cy="212" r="24" fill="#ffffff" stroke="#334155" strokeWidth="4" />
      <text x="92" y="216" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
        KNOB
      </text>
      <text x="168" y="122" fill="#475569" fontSize="12" fontWeight="700">
        ⏱ 3s PIPE DELAY
      </text>

      {/* Showerhead */}
      <path d="M312 34 L350 56 L326 70 L306 46 Z" fill="#475569" />

      {/* Spray Drops */}
      <g stroke={color} strokeWidth="4" strokeLinecap="round">
        {[0, 1, 2, 3, 4].map((i) => (
          <line
            key={i}
            x1={322 + i * 8}
            y1={74 + i * 2}
            x2={342 + i * 16}
            y2={215}
            strokeDasharray="10 10"
          />
        ))}
      </g>

      {/* Status Badge */}
      <rect x="378" y="95" width="144" height="66" rx="14" fill="#ffffff" stroke={color} strokeWidth="3" />
      <text x="450" y="124" textAnchor="middle" fill="#0f172a" fontSize="22" fontWeight="800">
        {temp.toFixed(1)}°C
      </text>
      <text x="450" y="147" textAnchor="middle" fill={color} fontSize="12" fontWeight="700">
        {mood}
      </text>
    </svg>
  );
};

/* ---------- 5. FOREST MEADOW SCENE ---------- */
const ForestScene: React.FC<{ ratio: number; point: SimulationPoint; activeLoop: LoopPolarity }> = ({
  ratio,
  point,
  activeLoop,
}) => {
  const rabbitCount = Math.max(1, Math.min(18, Math.round((point.stock / 110) * 16)));
  const grassHealth = Math.max(0.25, 1 - ratio * 0.75);

  return (
    <svg viewBox="0 0 560 270" className="scene-svg" role="img" aria-label="Forest meadow rabbits scene">
      <rect width="560" height="270" fill="#dcfce7" rx="16" />
      <rect x="0" y="0" width="560" height="115" fill="#bae6fd" />
      {/* Sun */}
      <circle cx="485" cy="52" r="24" fill="#fde047" />
      {/* Hills */}
      <ellipse cx="140" cy="145" rx="190" ry="60" fill="#86efac" />
      <ellipse cx="430" cy="155" rx="210" ry="65" fill="#4ade80" opacity={grassHealth} />
      <rect x="0" y="150" width="560" height="120" fill="#4ade80" opacity={0.35 + grassHealth * 0.65} />

      {/* Trees */}
      {[55, 110, 480, 520].map((x, i) => (
        <g key={i} transform={`translate(${x}, 125)`}>
          <rect x="-5" y="0" width="10" height="24" fill="#78350f" />
          <polygon points="0,-42 -22,6 22,6" fill="#15803d" />
        </g>
      ))}

      {/* Rabbits */}
      {Array.from({ length: rabbitCount }).map((_, i) => {
        const x = 90 + (i % 6) * 74 + (Math.floor(i / 6) % 2) * 20;
        const y = 175 + Math.floor(i / 6) * 34;
        return (
          <g key={i} transform={`translate(${x}, ${y})`}>
            <ellipse cx="0" cy="6" rx="11" ry="8" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />
            <circle cx="9" cy="0" r="6" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />
            <ellipse cx="8" cy="-10" rx="2.5" ry="7" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />
            <ellipse cx="12" cy="-9" rx="2.5" ry="6" fill="#fce7f3" stroke="#64748b" strokeWidth="1.5" />
            <circle cx="11" cy="-1" r="1.2" fill="#0f172a" />
          </g>
        );
      })}

      {/* Carrying Capacity Sign */}
      <rect x="16" y="18" width="195" height="30" rx="8" fill="rgba(255,255,255,0.88)" />
      <text x="114" y="38" textAnchor="middle" fill="#166534" fontSize="12" fontWeight="700">
        Carrying Capacity: {activeLoop === 'balancing' ? '100 (Active)' : 'Unchecked!'}
      </text>
    </svg>
  );
};

/* ---------- 6. LAKE COMMONS SCENE ---------- */
const CommonsScene: React.FC<{
  ratio: number;
  point: SimulationPoint;
  boats: number;
  activeLoop: LoopPolarity;
}> = ({ ratio, point, boats, activeLoop }) => {
  const fishCount = Math.max(0, Math.min(16, Math.round(ratio * 16)));
  const shownBoats = Math.min(8, Math.max(1, Math.round(boats)));

  return (
    <svg viewBox="0 0 560 270" className="scene-svg" role="img" aria-label="Tragedy of the commons lake scene">
      <rect width="560" height="125" fill="#e0f2fe" rx="16" />
      <rect x="0" y="110" width="560" height="160" fill="#0284c7" />
      <rect x="0" y="110" width="560" height="18" fill="#38bdf8" opacity="0.65" />

      {/* Fishing Boats */}
      {Array.from({ length: shownBoats }).map((_, i) => {
        const x = 58 + i * 64;
        return (
          <g key={i} transform={`translate(${x}, 102)`}>
            <path d="M-20 0 L20 0 L14 12 L-14 12 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="2" />
            <line x1="0" y1="0" x2="0" y2="-22" stroke="#475569" strokeWidth="2.5" />
            <polygon points="0,-22 14,-8 0,-8" fill="#ffffff" />
          </g>
        );
      })}

      {/* Swimming Fish */}
      {Array.from({ length: fishCount }).map((_, i) => {
        const x = 68 + (i % 8) * 62 + (Math.floor(i / 8) % 2) * 20;
        const y = 164 + Math.floor(i / 8) * 48;
        return (
          <g key={i} transform={`translate(${x}, ${y})`}>
            <ellipse cx="0" cy="0" rx="12" ry="6" fill="#fde047" />
            <polygon points="-11,0 -19,-6 -19,6" fill="#facc15" />
            <circle cx="6" cy="-1.5" r="1.5" fill="#0f172a" />
          </g>
        );
      })}

      {fishCount === 0 && (
        <text x="280" y="195" textAnchor="middle" fill="#fef08a" fontSize="16" fontWeight="800">
          ⚠️ LAKE DEPLETED — TRAGEDY OF THE COMMONS
        </text>
      )}

      <rect x="16" y="14" width="230" height="30" rx="8" fill="rgba(255,255,255,0.9)" />
      <text x="131" y="34" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700">
        {activeLoop === 'balancing'
          ? `Shared Quota Active • Catch: ${point.outflow.toFixed(1)}/yr`
          : `No Quota • Greedy Catch: ${point.outflow.toFixed(1)}/yr`}
      </text>
    </svg>
  );
};

/* ---------- 7. CITY TRAFFIC SCENE ---------- */
const TrafficScene: React.FC<{
  ratio: number;
  point: SimulationPoint;
  lanes: number;
  hasTransit: boolean;
}> = ({ ratio, lanes, hasTransit }) => {
  const carCount = Math.max(2, Math.min(18, Math.round(ratio * 18)));
  const roadHeight = 56 + lanes * 10;
  const roadY = 128 - roadHeight / 2;

  return (
    <svg viewBox="0 0 560 270" className="scene-svg" role="img" aria-label="City highway and transit scene">
      <rect width="560" height="270" fill="#e2e8f0" rx="16" />
      {/* City Skyline */}
      <g fill="#94a3b8" opacity="0.55">
        <rect x="24" y="20" width="38" height="60" rx="3" />
        <rect x="74" y="10" width="44" height="70" rx="3" />
        <rect x="430" y="16" width="42" height="64" rx="3" />
        <rect x="484" y="28" width="48" height="52" rx="3" />
      </g>

      {/* Highway */}
      <rect x="0" y={roadY} width="560" height={roadHeight} fill="#334155" />
      {Array.from({ length: Math.max(1, lanes - 1) }).map((_, i) => (
        <line
          key={i}
          x1="0"
          y1={roadY + ((i + 1) * roadHeight) / lanes}
          x2="560"
          y2={roadY + ((i + 1) * roadHeight) / lanes}
          stroke="#fbbf24"
          strokeWidth="2"
          strokeDasharray="14 12"
          opacity="0.7"
        />
      ))}

      {/* Cars */}
      {Array.from({ length: carCount }).map((_, i) => {
        const laneIdx = i % Math.max(2, Math.min(4, lanes));
        const x = 35 + ((i * 58) % 490);
        const y = roadY + 12 + (laneIdx * (roadHeight - 24)) / Math.max(1, Math.min(4, lanes) - 1);
        const colors = ['#ef4444', '#f97316', '#38bdf8', '#eab308', '#a855f7'];
        return (
          <g key={i} transform={`translate(${x}, ${y})`}>
            <rect x="-14" y="-7" width="28" height="14" rx="4" fill={colors[i % colors.length]} />
            <rect x="-6" y="-5" width="12" height="10" rx="2" fill="#e0f2fe" opacity="0.8" />
          </g>
        );
      })}

      {/* High-Leverage Light Rail Transit Track */}
      <g transform="translate(0, 212)">
        <rect x="0" y="0" width="560" height="34" fill={hasTransit ? '#ccfbf1' : '#cbd5e1'} />
        <line x1="0" y1="18" x2="560" y2="18" stroke={hasTransit ? '#0d9488' : '#94a3b8'} strokeWidth="4" />
        {hasTransit ? (
          <g transform="translate(150, 4)">
            <rect x="0" y="0" width="210" height="24" rx="10" fill="#0d9488" />
            <rect x="16" y="6" width="32" height="10" rx="3" fill="#ccfbf1" />
            <rect x="60" y="6" width="32" height="10" rx="3" fill="#ccfbf1" />
            <rect x="104" y="6" width="32" height="10" rx="3" fill="#ccfbf1" />
            <rect x="148" y="6" width="32" height="10" rx="3" fill="#ccfbf1" />
            <text x="224" y="16" fill="#0f766e" fontSize="12" fontWeight="800">
              🚆 RAPID TRANSIT ACTIVE
            </text>
          </g>
        ) : (
          <g>
            <rect x="92" y="5" width="376" height="24" rx="12" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
            <text x="280" y="21" textAnchor="middle" fill="#475569" fontSize="12" fontWeight="700">
              Transit Corridor Inactive (Wire Transit Shift Loop to Activate)
            </text>
          </g>
        )}
      </g>
    </svg>
  );
};
