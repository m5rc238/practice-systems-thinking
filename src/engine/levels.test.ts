import { describe, expect, it } from 'vitest';
import { CASES, isMapComplete } from './levels';
import { CausalPolarity } from './types';

describe('LoopCraft Systems Thinking curriculum', () => {
  it('has 10 sequential real-world systems thinking cases', () => {
    expect(CASES).toHaveLength(10);
    CASES.forEach((c, idx) => {
      expect(c.id).toBe(idx + 1);
    });
  });

  for (const c of CASES) {
    it(`Case ${c.id} (${c.title}): has valid nodes, mystery links, and exactly 1 high-leverage solution`, () => {
      const nodeIds = new Set(c.nodes.map((n) => n.id));
      const mysteryEdges = c.edges.filter((e) => e.mystery);
      expect(mysteryEdges.length).toBeGreaterThanOrEqual(2);

      for (const edge of c.edges) {
        expect(nodeIds.has(edge.from)).toBe(true);
        expect(nodeIds.has(edge.to)).toBe(true);
      }

      // Empty guesses should not complete map
      expect(isMapComplete(c, {})).toBe(false);

      // Correct guesses complete map
      const correctGuesses: Record<string, CausalPolarity> = {};
      for (const edge of mysteryEdges) {
        correctGuesses[edge.id] = edge.polarity;
      }
      expect(isMapComplete(c, correctGuesses)).toBe(true);

      // Exactly one high-leverage intervention
      const winners = c.interventions.filter((i) => i.isHighLeverage);
      expect(winners).toHaveLength(1);
      expect(c.interventions.length).toBe(3);
    });
  }
});
