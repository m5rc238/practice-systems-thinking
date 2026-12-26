import React from 'react';
import { Lock, ArrowRight } from 'lucide-react';
import { ControlValues, LevelControl, LoopPolarity } from '../engine/types';

interface ControlPanelProps {
  controls: LevelControl[];
  values: ControlValues;
  onChange: (id: string, value: number | LoopPolarity) => void;
}

const LOOP_META: Record<LoopPolarity, { label: string; short: string; className: string }> = {
  off: { label: 'Disconnected', short: 'Off', className: 'wire-off' },
  balancing: { label: 'Balancing (−)', short: 'B −', className: 'wire-balancing' },
  reinforcing: { label: 'Reinforcing (+)', short: 'R +', className: 'wire-reinforcing' },
};

export const ControlPanel: React.FC<ControlPanelProps> = ({ controls, values, onChange }) => {
  return (
    <div className="workbench">
      <div className="workbench-header">
        <span className="workbench-title">System Controls &amp; Loop Wiring</span>
        <span className="workbench-subtitle">Live simulation updates as you adjust</span>
      </div>

      <div className="controls-list">
        {controls.map((ctrl) => {
          if (ctrl.kind === 'loop') {
            const current = (values[ctrl.id] as LoopPolarity) ?? ctrl.defaultValue;
            return (
              <div key={ctrl.id} className="control-card loop-card">
                <div className="control-top">
                  <span className="control-label">{ctrl.label}</span>
                  <span className="wire-route">
                    {ctrl.fromLabel} <ArrowRight size={13} /> {ctrl.toLabel}
                  </span>
                </div>

                <div className="wire-options" role="radiogroup" aria-label={ctrl.label}>
                  {ctrl.allowed.map((mode) => {
                    const meta = LOOP_META[mode];
                    const active = current === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`wire-btn ${meta.className} ${active ? 'active' : ''}`}
                        onClick={() => onChange(ctrl.id, mode)}
                      >
                        <span className="wire-pill">{meta.short}</span>
                        <span>{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
                {ctrl.hint && <p className="control-hint">{ctrl.hint}</p>}
              </div>
            );
          }

          const current = typeof values[ctrl.id] === 'number' ? (values[ctrl.id] as number) : ctrl.defaultValue;
          return (
            <div key={ctrl.id} className={`control-card ${ctrl.locked ? 'control-locked' : ''}`}>
              <div className="control-top">
                <label htmlFor={`slider-${ctrl.id}`} className="control-label">
                  {ctrl.locked && <Lock size={13} className="lock-icon" />}
                  {ctrl.label}
                </label>
                <span className="control-readout">
                  {Number.isInteger(ctrl.step) ? current : current.toFixed(2).replace(/0$/, '')}{' '}
                  <small>{ctrl.unit}</small>
                </span>
              </div>

              <input
                id={`slider-${ctrl.id}`}
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={current}
                disabled={ctrl.locked}
                onChange={(e) => onChange(ctrl.id, parseFloat(e.target.value))}
                className="valve-slider"
              />
              <div className="slider-bounds">
                <span>
                  {ctrl.min} {ctrl.unit}
                </span>
                <span>
                  {ctrl.max} {ctrl.unit}
                </span>
              </div>
              {ctrl.hint && <p className="control-hint">{ctrl.hint}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
};
