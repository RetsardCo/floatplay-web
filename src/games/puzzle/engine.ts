export type PuzzleSize = 3 | 4 | 5;

export interface PuzzleState {
  size: PuzzleSize;
  /** Length = size * size; 0 represents the blank tile; 1..(N-1) represent tile indices in solved order. */
  tiles: number[];
  moves: number;
  solved: boolean;
  sceneIndex: number;
  peeking: boolean;
  elapsedMs: number;
}

export function isSolved(tiles: number[]): boolean {
  const n = tiles.length;
  for (let i = 0; i < n - 1; i++) {
    if (tiles[i] !== i + 1) return false;
  }
  return tiles[n - 1] === 0;
}

export function createSolvedTiles(size: PuzzleSize): number[] {
  const count = size * size;
  const tiles = new Array<number>(count);
  for (let i = 0; i < count - 1; i++) {
    tiles[i] = i + 1;
  }
  tiles[count - 1] = 0;
  return tiles;
}

export function countInversions(tiles: number[]): number {
  const nums = tiles.filter((v) => v !== 0);
  let inv = 0;
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i]! > nums[j]!) inv++;
    }
  }
  return inv;
}

export function isSolvable(tiles: number[], size: PuzzleSize): boolean {
  const inv = countInversions(tiles);
  if (size % 2 === 1) {
    return inv % 2 === 0;
  }
  const blankIdx = tiles.indexOf(0);
  const blankRowFromBottom = size - Math.floor(blankIdx / size);
  // Blank on odd row from bottom (row 4 for 4x4) -> inversions even; even row from bottom -> inversions odd
  return blankRowFromBottom % 2 === 1 ? inv % 2 === 0 : inv % 2 === 1;
}

export function getAdjacentTileIndices(tiles: number[], size: PuzzleSize): number[] {
  const blank = tiles.indexOf(0);
  const br = Math.floor(blank / size);
  const bc = blank % size;
  const dirs: Array<[number, number]> = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  const neighbors: number[] = [];
  for (const [dr, dc] of dirs) {
    const nr = br + dr;
    const nc = bc + dc;
    if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
      neighbors.push(nr * size + nc);
    }
  }
  return neighbors;
}

export function shuffleSolvableTiles(size: PuzzleSize, rng: () => number = Math.random): number[] {
  const tiles = createSolvedTiles(size);
  let prevBlank = -1;
  const steps = size === 3 ? 90 : size === 4 ? 180 : 280;
  for (let i = 0; i < steps; i++) {
    const blank = tiles.indexOf(0);
    const candidates = getAdjacentTileIndices(tiles, size).filter((idx) => idx !== prevBlank);
    const chosen = candidates[Math.floor(rng() * candidates.length)] ?? candidates[0]!;
    prevBlank = blank;
    const tmp = tiles[chosen]!;
    tiles[chosen] = 0;
    tiles[blank] = tmp;
  }
  if (isSolved(tiles)) {
    const candidates = getAdjacentTileIndices(tiles, size);
    const chosen = candidates[0]!;
    const blank = tiles.indexOf(0);
    tiles[blank] = tiles[chosen]!;
    tiles[chosen] = 0;
  }
  return tiles;
}

export function createPuzzleState(size: PuzzleSize = 4, sceneIndex = 0, rng?: () => number): PuzzleState {
  return {
    size,
    tiles: shuffleSolvableTiles(size, rng),
    moves: 0,
    solved: false,
    sceneIndex,
    peeking: false,
    elapsedMs: 0,
  };
}

export function slideTileAt(state: PuzzleState, index: number): PuzzleState {
  if (state.solved || index < 0 || index >= state.tiles.length) return state;
  const blank = state.tiles.indexOf(0);
  const r1 = Math.floor(index / state.size);
  const c1 = index % state.size;
  const r0 = Math.floor(blank / state.size);
  const c0 = blank % state.size;
  if (Math.abs(r1 - r0) + Math.abs(c1 - c0) !== 1) return state;

  const next = state.tiles.slice();
  next[blank] = next[index]!;
  next[index] = 0;
  const solved = isSolved(next);
  return {
    ...state,
    tiles: next,
    moves: state.moves + 1,
    solved,
    peeking: solved ? false : state.peeking,
  };
}

export function slideByDirection(
  state: PuzzleState,
  dir: 'up' | 'down' | 'left' | 'right',
): PuzzleState {
  // Moving tile "up" into blank means picking the tile BELOW blank (r+1)
  const blank = state.tiles.indexOf(0);
  const br = Math.floor(blank / state.size);
  const bc = blank % state.size;
  let tr = br;
  let tc = bc;
  if (dir === 'up') tr = br + 1;
  if (dir === 'down') tr = br - 1;
  if (dir === 'left') tc = bc + 1;
  if (dir === 'right') tc = bc - 1;
  if (tr < 0 || tr >= state.size || tc < 0 || tc >= state.size) return state;
  return slideTileAt(state, tr * state.size + tc);
}
