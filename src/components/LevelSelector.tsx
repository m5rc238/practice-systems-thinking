import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Check } from 'lucide-react';
import { LevelDefinition } from '../engine/types';

interface LevelSelectorProps {
  levels: LevelDefinition[];
  currentIndex: number;
  completedIds: number[];
  onSelect: (index: number) => void;
}

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  levels,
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
  const canNext = currentIndex < levels.length - 1;

  return (
    <div className="level-nav" ref={wrapRef}>
      <button
        type="button"
        className="nav-arrow"
        disabled={!canPrev}
        onClick={() => canPrev && onSelect(currentIndex - 1)}
        aria-label="Previous level"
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
          Level <strong>{currentIndex + 1}</strong> of {levels.length}
        </span>
        <ChevronDown size={15} />
      </button>

      <button
        type="button"
        className="nav-arrow"
        disabled={!canNext}
        onClick={() => canNext && onSelect(currentIndex + 1)}
        aria-label="Next level"
      >
        <ChevronRight size={18} />
      </button>

      {open && (
        <div className="level-menu">
          <div className="level-menu-header">
            <span>Choose a Level</span>
            <span className="menu-progress">
              {completedIds.length}/{levels.length} solved
            </span>
          </div>
          <div className="level-grid">
            {levels.map((lvl, idx) => {
              const solved = completedIds.includes(lvl.id);
              const active = idx === currentIndex;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  className={`level-menu-item ${active ? 'active' : ''} ${solved ? 'solved' : ''}`}
                  onClick={() => {
                    onSelect(idx);
                    setOpen(false);
                  }}
                >
                  <span className="level-num">
                    {solved ? <Check size={13} strokeWidth={3} /> : lvl.id}
                  </span>
                  <span className="level-meta">
                    <strong>{lvl.title}</strong>
                    <small>{lvl.concept}</small>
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
