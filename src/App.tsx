import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trophy,
  AlertTriangle,
} from 'lucide-react';
import { getDefaultValues, LEVELS } from './engine/levels';
import { ControlValues, LoopPolarity } from './engine/types';
import { ControlPanel } from './components/ControlPanel';
import { LevelSelector } from './components/LevelSelector';
import { ScenarioStage } from './components/ScenarioStage';
import { SystemChart } from './components/SystemChart';

const STORAGE_KEY = 'loopcraft-completed-v1';

function loadCompleted(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'number') : [];
  } catch {
    return [];
  }
}

export function App() {
  const [levelIdx, setLevelIdx] = useState(0);
  const [completedIds, setCompletedIds] = useState<number[]>(loadCompleted);
  const [valuesByLevel, setValuesByLevel] = useState<Record<number, ControlValues>>(() => {
    const init: Record<number, ControlValues> = {};
    for (const lvl of LEVELS) {
      init[lvl.id] = getDefaultValues(lvl);
    }
    return init;
  });
  const [playStep, setPlayStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showHint, setShowHint] = useState(false);

  const level = LEVELS[levelIdx];
  const values = valuesByLevel[level.id] ?? getDefaultValues(level);

  const result = useMemo(() => level.simulate(values), [level, values]);

  // Animate playback across simulation steps
  useEffect(() => {
    if (!isPlaying) return;
    if (playStep >= level.totalSteps) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setPlayStep((s) => Math.min(level.totalSteps, s + 1));
    }, 95);
    return () => window.clearTimeout(timer);
  }, [isPlaying, playStep, level.totalSteps]);

  // Record level completion when simulation passes
  useEffect(() => {
    if (result.passed && !completedIds.includes(level.id)) {
      const next = [...completedIds, level.id];
      setCompletedIds(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [result.passed, level.id, completedIds]);

  const handleSelectLevel = (idx: number) => {
    setLevelIdx(idx);
    setShowHint(false);
    setPlayStep(0);
    setIsPlaying(true);
  };

  const handleControlChange = (id: string, value: number | LoopPolarity) => {
    setValuesByLevel((prev) => ({
      ...prev,
      [level.id]: {
        ...(prev[level.id] ?? getDefaultValues(level)),
        [id]: value,
      },
    }));
    setPlayStep(0);
    setIsPlaying(true);
  };

  const handleReset = () => {
    setValuesByLevel((prev) => ({
      ...prev,
      [level.id]: getDefaultValues(level),
    }));
    setPlayStep(0);
    setIsPlaying(true);
  };

  const handleReplay = () => {
    setPlayStep(0);
    setIsPlaying(true);
  };

  const currentPoint =
    result.points[Math.min(playStep, result.points.length - 1)] ?? result.points[0];

  const isLastLevel = levelIdx === LEVELS.length - 1;
  const allSolved = completedIds.length === LEVELS.length;

  return (
    <div className="app-shell">
      {/* LEFT PANEL: CODEPIP-STYLE LESSON & WORKBENCH */}
      <aside className="sidebar">
        <header className="brand-header">
          <div className="brand-mark">
            <div className="brand-logo" aria-hidden="true">
              <RefreshCw size={20} strokeWidth={2.5} />
            </div>
            <div>
              <h1>LoopCraft</h1>
              <span className="brand-tagline">Learn Systems Thinking</span>
            </div>
          </div>

          <LevelSelector
            levels={LEVELS}
            currentIndex={levelIdx}
            completedIds={completedIds}
            onSelect={handleSelectLevel}
          />
        </header>

        <div className="progress-track" aria-label="Course progress">
          <div
            className="progress-fill"
            style={{ width: `${(completedIds.length / LEVELS.length) * 100}%` }}
          />
        </div>

        <div className="sidebar-scroll">
          <div className="chapter-row">
            <span className="chapter-pill">
              Ch {level.chapter} • {level.chapterTitle}
            </span>
            <span className="concept-pill">{level.concept}</span>
          </div>

          <h2 className="level-title">
            {level.id}. {level.title}
          </h2>

          <p className="level-intro">{level.intro}</p>

          <div className="goal-box">
            <span className="goal-tag">Goal</span>
            <p>{level.goalText}</p>
          </div>

          <ControlPanel
            controls={level.controls}
            values={values}
            onChange={handleControlChange}
          />

          {/* Diagnostic feedback */}
          <div className={`feedback-card status-${result.diagnosticTag}`}>
            <div className="feedback-head">
              {result.passed ? (
                <CheckCircle2 size={18} />
              ) : (
                <AlertTriangle size={18} />
              )}
              <span>{result.feedbackMessage}</span>
            </div>
            {result.passed && (
              <p className="insight-text">
                <Sparkles size={14} className="inline-icon" /> <strong>Systems Insight:</strong>{' '}
                {level.insight}
              </p>
            )}
          </div>

          {showHint && !result.passed && (
            <div className="hint-box">
              <Lightbulb size={16} />
              <span>{level.hint}</span>
            </div>
          )}

          {allSolved && isLastLevel && result.passed && (
            <div className="mastery-banner">
              <Trophy size={22} />
              <div>
                <strong>All 12 Systems Mastered!</strong>
                <p>
                  You&apos;ve conquered stocks, flows, balancing &amp; reinforcing loops, delays,
                  and leverage points.
                </p>
              </div>
            </div>
          )}
        </div>

        <footer className="sidebar-footer">
          <div className="footer-left">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setShowHint((h) => !h)}
            >
              <Lightbulb size={15} />
              {showHint ? 'Hide Hint' : 'Hint'}
            </button>
            <button type="button" className="btn-ghost" onClick={handleReset}>
              <RotateCcw size={15} />
              Reset
            </button>
          </div>

          <button
            type="button"
            className={`btn-next ${result.passed ? 'ready' : ''}`}
            disabled={!result.passed || isLastLevel}
            onClick={() => handleSelectLevel(levelIdx + 1)}
          >
            {isLastLevel ? 'Course Complete' : 'Next Level'}
            {!isLastLevel && <ArrowRight size={16} />}
          </button>
        </footer>
      </aside>

      {/* RIGHT PANEL: LIVE ANIMATED SCENARIO & BEHAVIOR-OVER-TIME GRAPH */}
      <main className="stage-panel">
        <div className="stage-toolbar">
          <div className="playback-controls">
            <button
              type="button"
              className="btn-play"
              onClick={() => {
                if (playStep >= level.totalSteps) {
                  handleReplay();
                } else {
                  setIsPlaying((p) => !p);
                }
              }}
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
              {isPlaying ? 'Pause' : playStep >= level.totalSteps ? 'Replay' : 'Play'}
            </button>
            <button type="button" className="btn-icon" onClick={handleReplay} title="Restart animation">
              <RotateCcw size={15} />
            </button>
          </div>

          <div className="step-counter">
            Time: <strong>{currentPoint.step}</strong> / {level.totalSteps} {level.timeUnit}
          </div>
        </div>

        <ScenarioStage
          level={level}
          point={currentPoint}
          values={values}
          passed={result.passed}
        />

        <SystemChart
          level={level}
          points={result.points}
          currentStep={playStep}
          passed={result.passed}
          onSelectStep={(step) => {
            setIsPlaying(false);
            setPlayStep(step);
          }}
        />
      </main>
    </div>
  );
}

export default App;
