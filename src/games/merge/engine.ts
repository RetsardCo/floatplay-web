export type MergeDir = 'left' | 'right' | 'up' | 'down';

export interface MergeSnapshot {
  grid: number[];
  score: number;
  won: boolean;
}

export interface MergeState {
  grid: number[];
  score: number;
  best: number;
  won: boolean;
  keepPlaying: boolean;
  gameOver: boolean;
  undo: MergeSnapshot | null;
  lastSpawnIdx: number | null;
}

export function getMergeTileStyle(val: number): { bg: string; fg: string } {
  switch (val) {
    case 2:
      return { bg: '#3A3D47', fg: '#EDEDED' };
    case 4:
      return { bg: '#484C5C', fg: '#EDEDED' };
    case 8:
      return { bg: '#D9773B', fg: '#FFFFFF' };
    case 16:
      return { bg: '#DC5A38', fg: '#FFFFFF' };
    case 32:
      return { bg: '#D6424B', fg: '#FFFFFF' };
    case 64:
      return { bg: '#C92E5C', fg: '#FFFFFF' };
    case 128:
      return { bg: '#D6A432', fg: '#161619' };
    case 256:
      return { bg: '#DFB330', fg: '#161619' };
    case 512:
      return { bg: '#E6BE28', fg: '#161619' };
    case 1024:
      return { bg: '#ECCB22', fg: '#161619' };
    case 2048:
      return { bg: '#28C840', fg: '#071C0C' };
    default:
      return { bg: '#0A84FF', fg: '#FFFFFF' };
  }
}

function lineIndices(line: number, dir: MergeDir): [number, number, number, number] {
  if (dir === 'left') return [line * 4, line * 4 + 1, line * 4 + 2, line * 4 + 3];
  if (dir === 'right') return [line * 4 + 3, line * 4 + 2, line * 4 + 1, line * 4];
  if (dir === 'up') return [line, line + 4, line + 8, line + 12];
  return [line + 12, line + 8, line + 4, line];
}

export function spawnRandomTile(
  grid: number[],
  rng: () => number = Math.random,
): { grid: number[]; spawnIdx: number | null } {
  const empty: number[] = [];
  for (let i = 0; i < 16; i++) {
    if (grid[i] === 0) empty.push(i);
  }
  if (empty.length === 0) return { grid, spawnIdx: null };
  const chosen = empty[Math.floor(rng() * empty.length)]!;
  const next = grid.slice();
  next[chosen] = rng() < 0.9 ? 2 : 4;
  return { grid: next, spawnIdx: chosen };
}

export function canMoveMerge(grid: number[]): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const val = grid[r * 4 + c]!;
      if (val === 0) return true;
      if (c < 3 && val === grid[r * 4 + c + 1]) return true;
      if (r < 3 && val === grid[(r + 1) * 4 + c]) return true;
    }
  }
  return false;
}

export function createMergeState(best = 0, rng: () => number = Math.random): MergeState {
  let grid = new Array<number>(16).fill(0);
  grid = spawnRandomTile(grid, rng).grid;
  const second = spawnRandomTile(grid, rng);
  return {
    grid: second.grid,
    score: 0,
    best,
    won: false,
    keepPlaying: false,
    gameOver: false,
    undo: null,
    lastSpawnIdx: second.spawnIdx,
  };
}

export function swipeMerge(
  state: MergeState,
  dir: MergeDir,
  rng: () => number = Math.random,
): { next: MergeState; moved: boolean; mergedAny: boolean } {
  if (state.gameOver || (state.won && !state.keepPlaying)) {
    return { next: state, moved: false, mergedAny: false };
  }

  const nextGrid = state.grid.slice();
  let gained = 0;
  let moved = false;
  let mergedAny = false;
  let reached2048 = state.won;

  for (let line = 0; line < 4; line++) {
    const idxs = lineIndices(line, dir);
    const raw = idxs.map((idx) => nextGrid[idx]!);
    const compact = raw.filter((v) => v !== 0);
    const out: number[] = [];

    for (let i = 0; i < compact.length; i++) {
      if (i + 1 < compact.length && compact[i] === compact[i + 1]) {
        const merged = compact[i]! * 2;
        out.push(merged);
        gained += merged;
        mergedAny = true;
        if (merged === 2048) reached2048 = true;
        i++;
      } else {
        out.push(compact[i]!);
      }
    }
    while (out.length < 4) out.push(0);

    for (let k = 0; k < 4; k++) {
      const idx = idxs[k]!;
      if (nextGrid[idx] !== out[k]) moved = true;
      nextGrid[idx] = out[k]!;
    }
  }

  if (!moved) {
    return { next: state, moved: false, mergedAny: false };
  }

  const spawned = spawnRandomTile(nextGrid, rng);
  const newScore = state.score + gained;
  const newBest = Math.max(state.best, newScore);
  const gameOver = !canMoveMerge(spawned.grid);

  return {
    moved: true,
    mergedAny,
    next: {
      grid: spawned.grid,
      score: newScore,
      best: newBest,
      won: reached2048,
      keepPlaying: state.keepPlaying,
      gameOver,
      undo: {
        grid: state.grid.slice(),
        score: state.score,
        won: state.won,
      },
      lastSpawnIdx: spawned.spawnIdx,
    },
  };
}

export function undoMerge(state: MergeState): MergeState {
  if (!state.undo) return state;
  return {
    ...state,
    grid: state.undo.grid.slice(),
    score: state.undo.score,
    won: state.undo.won,
    gameOver: false,
    undo: null,
    lastSpawnIdx: null,
  };
}
