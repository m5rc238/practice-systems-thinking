import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Check } from 'lucide-react';
import { SystemsCase } from '../engine/types';

interface LevelSelectorProps {
  cases: SystemsCase[];
  currentIndex: number;
  completedIds: number[];
  onSelect: (index: number) => void;
}

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  cases,
  currentIndex,
  completedIds,
  onSelect,
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const canPrev = currentIndex > 0;
  const canNext = currentIndex < cases.length - 1;

  return (
    <div className="level-nav" ref={wrapRef}>
      <button
        type="button"
        className="nav-arrow"
        disabled={!canPrev}
        onClick={() => canPrev && onSelect(currentIndex - 1)}
        aria-label="Previous case"
      >
        <ChevronLeft size={18} />
      </button>

      <button
        type="button"
        className="level-dropdown-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span>
          Case <strong>{currentIndex + 1}</strong> of {cases.length}
        </span>
        <ChevronDown size={15} />
      </button>

      <button
        type="button"
        className="nav-arrow"
        disabled={!canNext}
        onClick={() => canNext && onSelect(currentIndex + 1)}
        aria-label="Next case"
      >
        <ChevronRight size={18} />
      </button>

      {open && (
        <div className="level-menu">
          <div className="level-menu-header">
            <span>Systems Thinking Cases</span>
            <span className="menu-progress">
              {completedIds.length}/{cases.length} solved
            </span>
          </div>
          <div className="level-grid">
            {cases.map((c, idx) => {
              const solved = completedIds.includes(c.id);
              const active = idx === currentIndex;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`level-menu-item ${active ? 'active' : ''} ${solved ? 'solved' : ''}`}
                  onClick={() => {
                    onSelect(idx);
                    setOpen(false);
                  }}
                >
                  <span className="level-num">
                    {solved ? <Check size={13} strokeWidth={3} /> : c.id}
                  </span>
                  <span className="level-meta">
                    <strong>{c.title}</strong>
                    <small>{c.archetype}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
