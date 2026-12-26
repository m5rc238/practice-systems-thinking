import { describe, expect, it } from 'vitest';
import { getDefaultValues, LEVELS } from './levels';
import { ControlValues } from './types';

const SOLUTIONS: Record<number, ControlValues> = {
  1: { inflow: 2.5 },
  2: { inflow: 4, drain: 4 },
  3: { inflow: 7 },
  4: { thermostatLoop: 'balancing', setpoint: 27 },
  5: { gain: 0.5, insulation: 50 },
  6: { referralLoop: 'reinforcing', referralRate: 18 },
  7: { referralRate: 22, loyalty: 50 },
  8: { reaction: 0.2, delay: 3 },
  9: { delay: 1, orderGain: 0.3 },
  10: { capacityLoop: 'balancing', birthRate: 30 },
  11: { quotaLoop: 'balancing', boats: 6 },
  12: { lanes: 4, transitLoop: 'balancing', transit: 80 },
};

describe('LoopCraft 12-level curriculum', () => {
  it('has 12 unique sequential levels', () => {
    expect(LEVELS).toHaveLength(12);
    LEVELS.forEach((lvl, idx) => {
      expect(lvl.id).toBe(idx + 1);
    });
  });

  for (const level of LEVELS) {
    it(`Level ${level.id} (${level.title}): starts unsolved with defaults`, () => {
      const result = level.simulate(getDefaultValues(level));
      expect(result.passed).toBe(false);
    });

    it(`Level ${level.id} (${level.title}): passes with expected solution`, () => {
      const solution = SOLUTIONS[level.id];
      expect(solution).toBeDefined();
      const result = level.simulate(solution);
      expect(result.passed).toBe(true);
    });
  }
});
