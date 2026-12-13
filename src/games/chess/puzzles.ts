import {
  applyMove,
  ChessBoard,
  ChessMove,
  generateLegalMoves,
  isInCheck,
  loadFen,
} from './engine';

export interface MatePuzzle {
  id: number;
  title: string;
  fen: string;
  mateIn: 1 | 2 | 3;
}

// 12 verified tactical puzzles copied verbatim from floatplay/src/games/chess/puzzles.rs (4x M1, 4x M2, 4x M3)
export const CURATED_PUZZLES: MatePuzzle[] = [
  // Mate in 1
  {
    id: 1,
    title: 'Back-Rank Strike',
    fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    mateIn: 1,
  },
  {
    id: 2,
    title: 'Queen Kiss',
    fen: '7k/6p1/6K1/8/8/5Q2/8/8 w - - 0 1',
    mateIn: 1,
  },
  {
    id: 3,
    title: 'Arabian Mate',
    fen: '7k/8/5N1K/8/8/8/6R1/8 w - - 0 1',
    mateIn: 1,
  },
  {
    id: 4,
    title: 'Smothered Knight',
    fen: '6rk/6pp/8/4N3/8/8/8/6K1 w - - 0 1',
    mateIn: 1,
  },
  // Mate in 2
  {
    id: 5,
    title: 'Forced Exchange',
    fen: '2r3k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1',
    mateIn: 2,
  },
  {
    id: 6,
    title: 'Philidor Legacy',
    fen: '5r1k/6pp/7N/8/8/1Q6/8/6K1 w - - 0 1',
    mateIn: 2,
  },
  {
    id: 7,
    title: 'Rook Roller',
    fen: '7k/8/5K2/8/8/8/R7/1R6 w - - 0 1',
    mateIn: 2,
  },
  {
    id: 8,
    title: 'Anastasia Sac',
    fen: '4r2k/4N1pp/8/8/7Q/6R1/8/6K1 w - - 0 1',
    mateIn: 2,
  },
  // Mate in 3
  {
    id: 9,
    title: 'Philidor Smother',
    fen: '5rk1/6pp/8/5N2/8/1Q6/8/6K1 w - - 0 1',
    mateIn: 3,
  },
  {
    id: 10,
    title: 'Silent File Squeeze',
    fen: '6k1/5pp1/6p1/8/8/8/3Q1PPP/4R1K1 w - - 0 1',
    mateIn: 3,
  },
  {
    id: 11,
    title: 'Queen & Rook Net',
    fen: '5rk1/5pp1/8/7Q/8/8/6R1/5RK1 w - - 0 1',
    mateIn: 3,
  },
  {
    id: 12,
    title: 'Queen Corner Box',
    fen: '7k/8/4K3/8/8/8/8/1Q6 w - - 0 1',
    mateIn: 3,
  },
];

function scoreCandidateForMate(board: ChessBoard, mv: ChessMove): number {
  const next = applyMove(board, mv);
  const inChk = isInCheck(next, next.turn);
  let score = 0;
  if (inChk) score += 1000;
  if (mv.captured) score += 250;
  if (mv.promotion === 'q') score += 400;
  const mover = board.squares[mv.from];
  if (mover?.type === 'q' || mover?.type === 'r' || mover?.type === 'n') score += 40;
  return score;
}

function isCheckmatePosition(board: ChessBoard): boolean {
  return isInCheck(board, board.turn) && generateLegalMoves(board).length === 0;
}

/**
 * Checks whether the current side to move has a forced checkmate within `movesLeft` full moves.
 */
export function canForceMateIn(board: ChessBoard, movesLeft: number): boolean {
  if (movesLeft <= 0) return false;
  return findMateMove(board, movesLeft) !== null;
}

/**
 * Finds an attacking move that forces checkmate within `movesLeft` moves regardless of defense.
 * Ordered with checking moves and captures first so M1-M3 tactical positions solve in a few ms.
 */
export function findMateMove(board: ChessBoard, movesLeft: number): ChessMove | null {
  if (movesLeft <= 0) return null;
  const moves = generateLegalMoves(board);
  if (moves.length === 0) return null;

  const sorted = moves
    .map((mv) => ({ mv, next: applyMove(board, mv), priority: scoreCandidateForMate(board, mv) }))
    .sort((a, b) => b.priority - a.priority);

  // Instant mate-in-1 check first
  for (const item of sorted) {
    if (isCheckmatePosition(item.next)) {
      return item.mv;
    }
  }
  if (movesLeft === 1) return null;

  for (const item of sorted) {
    const replies = generateLegalMoves(item.next);
    if (replies.length === 0) {
      // Stalemate is not checkmate
      continue;
    }
    let allDefensesLose = true;
    for (const reply of replies) {
      const afterReply = applyMove(item.next, reply);
      if (!canForceMateIn(afterReply, movesLeft - 1)) {
        allDefensesLose = false;
        break;
      }
    }
    if (allDefensesLose) {
      return item.mv;
    }
  }

  return null;
}

/**
 * Chooses the best defender reply after the attacker makes a move in puzzle play-out mode.
 * Prefers a move that survives (cannot be mated within `attackerMovesLeft`), or else delays mate as long as possible.
 */
export function bestDefenderReply(board: ChessBoard, attackerMovesLeft: number): ChessMove | null {
  const replies = generateLegalMoves(board);
  if (replies.length === 0) return null;

  // Prefer escapes/captures/checks first so refutations are found immediately
  const ordered = replies
    .map((mv) => ({
      mv,
      next: applyMove(board, mv),
      prio: (mv.captured ? 300 : 0) + (isInCheck(applyMove(board, mv), board.turn === 'w' ? 'b' : 'w') ? 100 : 0),
    }))
    .sort((a, b) => b.prio - a.prio);

  // Look for a defense that breaks the forced mate within attackerMovesLeft
  for (const item of ordered) {
    if (!canForceMateIn(item.next, attackerMovesLeft)) {
      return item.mv;
    }
  }

  // Otherwise resist as many moves as possible (avoid immediate M1 if M2 exists)
  if (attackerMovesLeft >= 2) {
    for (const item of ordered) {
      if (!canForceMateIn(item.next, 1)) {
        return item.mv;
      }
    }
  }

  return ordered[0]!.mv;
}

export function loadPuzzleBoard(puzzle: MatePuzzle): ChessBoard {
  return loadFen(puzzle.fen);
}
