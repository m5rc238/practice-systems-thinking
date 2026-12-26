import { ControlValues, LoopPolarity, SimulationPoint, SimulationResult, TargetZone } from './types';

export function num(values: ControlValues, id: string, fallback = 0): number {
  const v = values[id];
  return typeof v === 'number' ? v : fallback;
}

export function loop(values: ControlValues, id: string, fallback: LoopPolarity = 'off'): LoopPolarity {
  const v = values[id];
  return v === 'balancing' || v === 'reinforcing' || v === 'off' ? v : fallback;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function evaluateTargetZone(
  points: SimulationPoint[],
  zone: TargetZone,
  opts?: {
    dangerMax?: number;
    dangerMin?: number;
    maxOscillation?: number;
    successMessage: string;
    tooLowMessage: string;
    tooHighMessage: string;
    oscillatingMessage?: string;
    collapsedMessage?: string;
  }
): SimulationResult {
  const inWindow = points.filter((p) => p.step >= zone.startStep && p.step <= zone.endStep);
  const allMin = Math.min(...points.map((p) => p.stock));
  const allMax = Math.max(...points.map((p) => p.stock));

  if (opts?.dangerMax !== undefined && allMax > opts.dangerMax) {
    return {
      points,
      passed: false,
      diagnosticTag: 'too-high',
      feedbackMessage: opts.tooHighMessage,
    };
  }

  if (opts?.dangerMin !== undefined && allMin < opts.dangerMin) {
    return {
      points,
      passed: false,
      diagnosticTag: 'collapsed',
      feedbackMessage: opts.collapsedMessage ?? opts.tooLowMessage,
    };
  }

  const windowStocks = inWindow.map((p) => p.stock);
  const windowMin = Math.min(...windowStocks);
  const windowMax = Math.max(...windowStocks);

  const allInside = inWindow.every((p) => p.stock >= zone.min && p.stock <= zone.max);

  if (allInside) {
    if (opts?.maxOscillation !== undefined && windowMax - windowMin > opts.maxOscillation) {
      return {
        points,
        passed: false,
        diagnosticTag: 'oscillating',
        feedbackMessage: opts.oscillatingMessage ?? 'Still swinging too wildly inside the window — try damping the loop.',
      };
    }
    return {
      points,
      passed: true,
      diagnosticTag: 'success',
      feedbackMessage: opts?.successMessage ?? 'System stabilized in the target zone!',
    };
  }

  const belowCount = inWindow.filter((p) => p.stock < zone.min).length;
  const aboveCount = inWindow.filter((p) => p.stock > zone.max).length;

  if (belowCount > 0 && aboveCount > 0) {
    return {
      points,
      passed: false,
      diagnosticTag: 'oscillating',
      feedbackMessage:
        opts?.oscillatingMessage ??
        'The system is overshooting both above and below the target zone — classic oscillation!',
    };
  }

  if (aboveCount > 0) {
    return {
      points,
      passed: false,
      diagnosticTag: 'too-high',
      feedbackMessage: opts?.tooHighMessage ?? 'The stock climbed above the target zone.',
    };
  }

  return {
    points,
    passed: false,
    diagnosticTag: 'too-low',
    feedbackMessage: opts?.tooLowMessage ?? 'The stock stayed below the target zone.',
  };
}
