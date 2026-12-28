export type CausalPolarity = 'same' | 'opposite';

export type IcebergDepth = 'event' | 'pattern' | 'structure' | 'mental-model';

export interface CausalNode {
  id: string;
  label: string;
  x: number; // SVG 0..600
  y: number; // SVG 0..340
  icon: string;
  role?: 'symptom' | 'driver' | 'hidden' | 'goal';
}

export interface CausalEdge {
  id: string;
  from: string;
  to: string;
  polarity: CausalPolarity;
  /** If true, the player must diagnose this link's polarity in Phase 1 */
  mystery?: boolean;
  /** Optional curve offset for clean non-overlapping arcs */
  curve?: number;
  /** Optional delay hash mark (||) */
  delayed?: boolean;
  /** Short plain-language explanation shown on hover or after mapping */
  explanation: string;
}

export interface LoopBadge {
  type: 'R' | 'B';
  label: string;
  x: number;
  y: number;
}

export interface InterventionOption {
  id: string;
  title: string;
  description: string;
  depth: IcebergDepth;
  depthLabel: string;
  shortTerm: string;
  longTerm: string;
  /** Node pulse states when this intervention is simulated */
  nodeOutcomes: Record<string, 'better' | 'worse' | 'neutral'>;
  isHighLeverage: boolean;
  verdict: string;
}

export interface SystemsCase {
  id: number;
  chapter: number;
  chapterTitle: string;
  title: string;
  archetype: string;
  mystery: string;
  mapPrompt: string;
  intervenePrompt: string;
  hint: string;
  takeaway: string;
  nodes: CausalNode[];
  edges: CausalEdge[];
  loopBadge: LoopBadge;
  interventions: InterventionOption[];
}
