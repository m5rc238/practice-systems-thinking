import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { CASES, isMapComplete } from './engine/levels';
import { CausalPolarity } from './engine/types';
import { CausalMap } from './components/CausalMap';
import { LevelSelector } from './components/LevelSelector';
import { RippleBoard } from './components/RippleBoard';

const STORAGE_KEY = 'loopcraft-systems-thinking-v2';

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
  const [caseIdx, setCaseIdx] = useState(0);
  const [completedIds, setCompletedIds] = useState<number[]>(loadCompleted);
  const [guessesByCase, setGuessesByCase] = useState<
    Record<number, Record<string, CausalPolarity>>
  >({});
  const [selectedInterventionByCase, setSelectedInterventionByCase] = useState<
    Record<number, string | null>
  >({});
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const currentCase = CASES[caseIdx];
  const guesses = guessesByCase[currentCase.id] ?? {};
  const mysteryEdges = useMemo(
    () => currentCase.edges.filter((e) => e.mystery),
    [currentCase]
  );
  const nodeLabelMap = useMemo(
    () => new Map(currentCase.nodes.map((n) => [n.id, n.label.replace('\n', ' ')])),
    [currentCase]
  );

  const mapSolved = useMemo(
    () => isMapComplete(currentCase, guesses),
    [currentCase, guesses]
  );

  const activeInterventionId = selectedInterventionByCase[currentCase.id] ?? null;
  const activeIntervention =
    currentCase.interventions.find((i) => i.id === activeInterventionId) ?? null;

  const casePassed = mapSolved && Boolean(activeIntervention?.isHighLeverage);

  useEffect(() => {
    if (casePassed && !completedIds.includes(currentCase.id)) {
      const next = [...completedIds, currentCase.id];
      setCompletedIds(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [casePassed, currentCase.id, completedIds]);

  const handleSelectCase = (idx: number) => {
    setCaseIdx(idx);
    setSelectedEdgeId(null);
    setShowHint(false);
  };

  const handleSetPolarity = (edgeId: string, polarity: CausalPolarity) => {
    setSelectedEdgeId(edgeId);
    setGuessesByCase((prev) => ({
      ...prev,
      [currentCase.id]: {
        ...(prev[currentCase.id] ?? {}),
        [edgeId]: polarity,
      },
    }));
  };

  const handleToggleEdgePolarity = (edgeId: string) => {
    const current = guesses[edgeId];
    const next: CausalPolarity = current === 'same' ? 'opposite' : 'same';
    handleSetPolarity(edgeId, next);
  };

  const handlePickIntervention = (interventionId: string) => {
    setSelectedInterventionByCase((prev) => ({
      ...prev,
      [currentCase.id]: interventionId,
    }));
  };

  const handleReset = () => {
    setGuessesByCase((prev) => ({ ...prev, [currentCase.id]: {} }));
    setSelectedInterventionByCase((prev) => ({ ...prev, [currentCase.id]: null }));
    setSelectedEdgeId(null);
    setShowHint(false);
  };

  const isLastCase = caseIdx === CASES.length - 1;
  const allSolved = completedIds.length === CASES.length;

  return (
    <div className="app-shell">
      {/* LEFT PANEL: SYSTEMS THINKING WORKBENCH */}
      <aside className="sidebar">
        <header className="brand-header">
          <div className="brand-mark">
            <div className="brand-logo" aria-hidden="true">
              <Compass size={20} strokeWidth={2.4} />
            </div>
            <div>
              <h1>LoopCraft</h1>
              <span className="brand-tagline">Systems Thinking Lab</span>
            </div>
          </div>

          <LevelSelector
            cases={CASES}
            currentIndex={caseIdx}
            completedIds={completedIds}
            onSelect={handleSelectCase}
          />
        </header>

        <div className="progress-track" aria-label="Course progress">
          <div
            className="progress-fill"
            style={{ width: `${(completedIds.length / CASES.length) * 100}%` }}
          />
        </div>

        <div className="sidebar-scroll">
          <div className="chapter-row">
            <span className="chapter-pill">
              Ch {currentCase.chapter} • {currentCase.chapterTitle}
            </span>
            <span className="concept-pill">{currentCase.archetype}</span>
          </div>

          <h2 className="level-title">
            {currentCase.id}. {currentCase.title}
          </h2>

          <p className="level-intro">{currentCase.mystery}</p>

          {/* PHASE 1: MAP THE CAUSAL LOOP */}
          <section className={`phase-box ${mapSolved ? 'phase-done' : 'phase-active'}`}>
            <div className="phase-head">
              <span className="phase-step">
                {mapSolved ? <CheckCircle2 size={15} /> : '1'}
              </span>
              <div>
                <strong>Map the Causal Links</strong>
                <p>{currentCase.mapPrompt}</p>
              </div>
            </div>

            <div className="link-list">
              {mysteryEdges.map((edge) => {
                const guess = guesses[edge.id];
                const isCorrect = guess === edge.polarity;
                const isWrong = guess !== undefined && guess !== edge.polarity;
                const fromName = nodeLabelMap.get(edge.from) ?? edge.from;
                const toName = nodeLabelMap.get(edge.to) ?? edge.to;

                return (
                  <div
                    key={edge.id}
                    className={`link-row ${isCorrect ? 'link-ok' : isWrong ? 'link-bad' : ''}`}
                    onMouseEnter={() => setSelectedEdgeId(edge.id)}
                  >
                    <div className="link-label">
                      <span>{fromName}</span>
                      <ArrowRight size={13} className="link-arrow-icon" />
                      <span>{toName}</span>
                    </div>
                    <div className="polarity-toggle" role="group" aria-label={`${fromName} to ${toName}`}>
                      <button
                        type="button"
                        className={`pol-btn pol-same ${guess === 'same' ? 'active' : ''}`}
                        onClick={() => handleSetPolarity(edge.id, 'same')}
                      >
                        + Same
                      </button>
                      <button
                        type="button"
                        className={`pol-btn pol-opp ${guess === 'opposite' ? 'active' : ''}`}
                        onClick={() => handleSetPolarity(edge.id, 'opposite')}
                      >
                        − Opposite
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* PHASE 2: TEST INTERVENTIONS & SECOND-ORDER CONSEQUENCES */}
          <section
            className={`phase-box ${
              !mapSolved ? 'phase-locked' : casePassed ? 'phase-done' : 'phase-active'
            }`}
          >
            <div className="phase-head">
              <span className="phase-step">
                {casePassed ? <CheckCircle2 size={15} /> : '2'}
              </span>
              <div>
                <strong>Choose a High-Leverage Intervention</strong>
                <p>
                  {mapSolved
                    ? currentCase.intervenePrompt
                    : 'Complete Step 1 first to unlock interventions.'}
                </p>
              </div>
            </div>

            {mapSolved && (
              <div className="intervention-list">
                {currentCase.interventions.map((opt) => {
                  const selected = activeInterventionId === opt.id;
                  const stateClass = selected
                    ? opt.isHighLeverage
                      ? 'int-win'
                      : 'int-trap'
                    : '';
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`intervention-btn ${stateClass}`}
                      onClick={() => handlePickIntervention(opt.id)}
                    >
                      <div className="int-title-row">
                        <strong>{opt.title}</strong>
                        {selected && (
                          <span className="int-tag">
                            {opt.isHighLeverage ? 'High Leverage ✓' : 'Backfires!'}
                          </span>
                        )}
                      </div>
                      <span>{opt.description}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* SYSTEMS TAKEAWAY */}
          {casePassed && (
            <div className="takeaway-box">
              <Sparkles size={16} />
              <div>
                <strong>Systems Thinking Takeaway</strong>
                <p>{currentCase.takeaway}</p>
              </div>
            </div>
          )}

          {showHint && !casePassed && (
            <div className="hint-box">
              <Lightbulb size={16} />
              <span>{currentCase.hint}</span>
            </div>
          )}

          {allSolved && isLastCase && casePassed && (
            <div className="mastery-banner">
              <Trophy size={22} />
              <div>
                <strong>All 10 Systems Thinking Cases Solved!</strong>
                <p>
                  You can now spot causal loops, second-order consequences, system boundaries, and high-leverage interventions in the wild.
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
            className={`btn-next ${casePassed ? 'ready' : ''}`}
            disabled={!casePassed || isLastCase}
            onClick={() => handleSelectCase(caseIdx + 1)}
          >
            {isLastCase ? 'All Cases Complete' : 'Next Case'}
            {!isLastCase && <ArrowRight size={16} />}
          </button>
        </footer>
      </aside>

      {/* RIGHT PANEL: INTERACTIVE CAUSAL LOOP DIAGRAM & ICEBERG RIPPLE BOARD */}
      <main className="stage-panel">
        <CausalMap
          systemsCase={currentCase}
          guesses={guesses}
          selectedEdgeId={selectedEdgeId}
          mapSolved={mapSolved}
          activeIntervention={activeIntervention}
          onSelectEdge={setSelectedEdgeId}
          onToggleEdgePolarity={handleToggleEdgePolarity}
        />

        <RippleBoard mapSolved={mapSolved} intervention={activeIntervention} />
      </main>
    </div>
  );
}

export default App;
