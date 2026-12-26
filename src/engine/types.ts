export type LoopPolarity = 'off' | 'balancing' | 'reinforcing';

export type ScenarioTheme =
  | 'bathtub'
  | 'greenhouse'
  | 'bakery'
  | 'shower'
  | 'forest'
  | 'commons'
  | 'traffic';

export interface SliderControl {
  kind: 'slider';
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  locked?: boolean;
  hint?: string;
}

export interface LoopWireControl {
  kind: 'loop';
  id: string;
  label: string;
  fromLabel: string;
  toLabel: string;
  allowed: LoopPolarity[];
  defaultValue: LoopPolarity;
  hint?: string;
}

export type LevelControl = SliderControl | LoopWireControl;

export type ControlValues = Record<string, number | LoopPolarity>;

export interface SimulationPoint {
  step: number;
  stock: number;
  inflow: number;
  outflow: number;
  secondary?: number;
  eventLabel?: string;
}

export interface TargetZone {
  startStep: number;
  endStep: number;
  min: number;
  max: number;
  label: string;
}

export interface SimulationResult {
  points: SimulationPoint[];
  passed: boolean;
  feedbackMessage: string;
  diagnosticTag: 'success' | 'too-low' | 'too-high' | 'oscillating' | 'collapsed' | 'try-again';
}

export interface LevelDefinition {
  id: number;
  chapter: number;
  chapterTitle: string;
  title: string;
  concept: string;
  theme: ScenarioTheme;
  stockName: string;
  stockUnit: string;
  timeUnit: string;
  totalSteps: number;
  yMin: number;
  yMax: number;
  initialStock: number;
  intro: string;
  goalText: string;
  insight: string;
  hint: string;
  targetZone: TargetZone;
  dangerMax?: number;
  dangerMin?: number;
  controls: LevelControl[];
  simulate: (values: ControlValues) => SimulationResult;
}
