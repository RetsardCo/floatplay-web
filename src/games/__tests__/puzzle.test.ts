import { describe, expect, it } from 'vitest';
import {
  createPuzzleState,
  createSolvedTiles,
  isSolvable,
  isSolved,
  shuffleSolvableTiles,
  slideByDirection,
  slideTileAt,
} from '../puzzle/engine';

describe('Sliding Puzzle Engine', () => {
  it('generates solvable and non-solved boards for 3x3, 4x4, and 5x5', () => {
    for (const size of [3, 4, 5] as const) {
      for (let trial = 0; trial < 8; trial++) {
        const tiles = shuffleSolvableTiles(size);
        expect(tiles).toHaveLength(size * size);
        expect(isSolved(tiles)).toBe(false);
        expect(isSolvable(tiles, size)).toBe(true);
      }
    }
  });

  it('slides adjacent tiles, rejects non-adjacent tiles, and detects completion', () => {
    const solved = createSolvedTiles(3);
    const state = {
      ...createPuzzleState(3, 0),
      tiles: solved.slice(),
      moves: 0,
      solved: false,
    };
    // Blank is at index 8; index 7 (left of blank) is adjacent, index 0 is not
    const bad = slideTileAt(state, 0);
    expect(bad.moves).toBe(0);

    const moved = slideTileAt(state, 7);
    expect(moved.moves).toBe(1);
    expect(moved.solved).toBe(false);
    expect(moved.tiles[8]).toBe(8);
    expect(moved.tiles[7]).toBe(0);

    // Slide 8 back left into index 7 to solve
    const back = slideByDirection(moved, 'left');
    expect(back.solved).toBe(true);
    expect(back.moves).toBe(2);
  });
});
