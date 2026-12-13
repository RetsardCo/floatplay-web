import { describe, expect, it } from 'vitest';
import { canMoveMerge, createMergeState, swipeMerge, undoMerge } from '../merge/engine';

describe('2048 Merge Engine', () => {
  it('merges pairs once per swipe ([2,2,2,2] -> [4,4,0,0]) and updates score', () => {
    const state = {
      ...createMergeState(0, () => 0),
      grid: [
        2, 2, 2, 2,
        0, 0, 0, 0,
        0, 0, 0, 0,
        0, 0, 0, 0,
      ],
    };

    const { next, moved, mergedAny } = swipeMerge(state, 'left', () => 0.99);
    expect(moved).toBe(true);
    expect(mergedAny).toBe(true);
    expect(next.grid[0]).toBe(4);
    expect(next.grid[1]).toBe(4);
    expect(next.grid[2]).toBe(0);
    expect(next.score).toBe(8);
  });

  it('restores exact grid and score on undo', () => {
    const state = {
      ...createMergeState(10, () => 0),
      grid: [
        4, 4, 0, 0,
        0, 0, 0, 0,
        0, 0, 0, 0,
        0, 0, 0, 0,
      ],
      score: 12,
      best: 12,
    };

    const { next } = swipeMerge(state, 'left', () => 0);
    expect(next.score).toBe(20);

    const restored = undoMerge(next);
    expect(restored.score).toBe(12);
    expect(restored.grid.slice(0, 4)).toEqual([4, 4, 0, 0]);
  });

  it('detects full deadlocked board correctly', () => {
    const deadlocked = [
      2, 4, 2, 4,
      4, 2, 4, 2,
      2, 4, 2, 4,
      4, 2, 4, 2,
    ];
    expect(canMoveMerge(deadlocked)).toBe(false);
  });
});
