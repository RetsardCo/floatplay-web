import {
  applyMove,
  ChessBoard,
  ChessMove,
  formatMoveUci,
  generateLegalMoves,
  isInCheck,
  opposite,
  PieceType,
} from './engine';

export type ChessDifficulty = 'easy' | 'med' | 'hard';

const PIECE_VALUE: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-square bonus for white (flipped vertically for black), encouraging central control
const PAWN_PST = [
  0, 0, 0, 0, 0, 0, 0, 0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5, 5, 10, 27, 27, 10, 5, 5,
  0, 0, 0, 24, 24, 0, 0, 0,
  5, -5, -10, 0, 0, -10, -5, 5,
  5, 10, 10, -20, -20, 10, 10, 5,
  0, 0, 0, 0, 0, 0, 0, 0,
];

const KNIGHT_PST = [
  -50, -40, -30, -30, -30, -30, -40, -50,
  -40, -20, 0, 0, 0, 0, -20, -40,
  -30, 0, 12, 16, 16, 12, 0, -30,
  -30, 5, 16, 22, 22, 16, 5, -30,
  -30, 0, 16, 22, 22, 16, 0, -30,
  -30, 5, 12, 16, 16, 12, 5, -30,
  -40, -20, 0, 5, 5, 0, -20, -40,
  -50, -40, -30, -30, -30, -30, -40, -50,
];

const BISHOP_PST = [
  -20, -10, -10, -10, -10, -10, -10, -20,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -10, 0, 10, 12, 12, 10, 0, -10,
  -10, 5, 5, 14, 14, 5, 5, -10,
  -10, 0, 10, 14, 14, 10, 0, -10,
  -10, 10, 10, 10, 10, 10, 10, -10,
  -10, 5, 0, 0, 0, 0, 5, -10,
  -20, -10, -10, -10, -10, -10, -10, -20,
];

// Compact classical opening replies for Black (keyed by UCI history prefix)
const OPENING_BOOK: Record<string, string[]> = {
  '': ['e2e4', 'd2d4', 'c2c4', 'g1f3'],
  'e2e4': ['e7e5', 'c7c5', 'e7e6', 'c7c6'],
  'd2d4': ['d7d5', 'g8f6', 'e7e6'],
  'c2c4': ['e7e5', 'g8f6', 'c7c5'],
  'g1f3': ['d7d5', 'g8f6', 'c7c5'],
  'e2e4 e7e5 g1f3': ['b8c6', 'g8f6'],
  'e2e4 e7e5 g1f3 b8c6 f1b5': ['a7a6', 'g8f6'],
  'e2e4 e7e5 g1f3 b8c6 f1c4': ['f8c5', 'g8f6'],
  'e2e4 c7c5 g1f3': ['d7d6', 'b8c6', 'e7e6'],
  'd2d4 d7d5 c2c4': ['e7e6', 'c7c6'],
  'd2d4 g8f6 c2c4': ['g7g6', 'e7e6'],
};

export function evaluateBoard(board: ChessBoard): number {
  let score = 0;
  for (let sq = 0; sq < 64; sq++) {
    const p = board.squares[sq];
    if (!p) continue;
    const r = Math.floor(sq / 8);
    const c = sq % 8;
    const idx = p.color === 'w' ? r * 8 + c : (7 - r) * 8 + c;
    let bonus = 0;
    if (p.type === 'p') bonus = PAWN_PST[idx] ?? 0;
    else if (p.type === 'n') bonus = KNIGHT_PST[idx] ?? 0;
    else if (p.type === 'b') bonus = BISHOP_PST[idx] ?? 0;
    const total = PIECE_VALUE[p.type] + bonus;
    score += p.color === 'w' ? total : -total;
  }
  return board.turn === 'w' ? score : -score;
}

function orderMoves(moves: ChessMove[]): ChessMove[] {
  return moves.slice().sort((a, b) => {
    const sa =
      (a.captured ? PIECE_VALUE[a.captured.type] * 10 : 0) + (a.promotion ? 800 : 0) + (a.isCastle ? 60 : 0);
    const sb =
      (b.captured ? PIECE_VALUE[b.captured.type] * 10 : 0) + (b.promotion ? 800 : 0) + (b.isCastle ? 60 : 0);
    return sb - sa;
  });
}

function negamax(
  board: ChessBoard,
  depth: number,
  alpha: number,
  beta: number,
  ply: number,
): number {
  const moves = generateLegalMoves(board);
  if (moves.length === 0) {
    if (isInCheck(board, board.turn)) return -19000 + ply;
    return 0;
  }
  if (depth <= 0) {
    return evaluateBoard(board);
  }
  const ordered = orderMoves(moves);
  let best = -Infinity;
  for (const mv of ordered) {
    const next = applyMove(board, mv);
    const val = -negamax(next, depth - 1, -beta, -alpha, ply + 1);
    if (val > best) best = val;
    if (val > alpha) alpha = val;
    if (alpha >= beta) break;
  }
  return best;
}

export function chooseAiMove(
  board: ChessBoard,
  difficulty: ChessDifficulty,
  historyUci: string[] = [],
): ChessMove | null {
  const legal = generateLegalMoves(board);
  if (legal.length === 0) return null;

  // Check compact opening book for early moves
  const key = historyUci.join(' ');
  const bookCandidates = OPENING_BOOK[key];
  if (bookCandidates && difficulty !== 'easy') {
    const matching = legal.filter((m) => bookCandidates.includes(formatMoveUci(m)));
    if (matching.length > 0) {
      return matching[Math.floor(Math.random() * matching.length)] ?? matching[0]!;
    }
  }

  const depth = difficulty === 'easy' ? 1 : difficulty === 'med' ? 2 : 3;
  const ordered = orderMoves(legal);
  const scored: Array<{ move: ChessMove; score: number }> = [];

  for (const mv of ordered) {
    const next = applyMove(board, mv);
    let score = -negamax(next, depth - 1, -Infinity, Infinity, 1);
    if (difficulty === 'easy') {
      // Easy adds gentle positional noise so beginners have openings
      score += Math.floor((Math.random() - 0.5) * 90);
    }
    // Slight bonus for checking moves
    if (isInCheck(next, opposite(board.turn))) score += 18;
    scored.push({ move: mv, score });
  }

  scored.sort((a, b) => b.score - a.score);
  if (difficulty === 'easy' && scored.length > 1) {
    const topPool = scored.slice(0, Math.min(3, scored.length));
    return topPool[Math.floor(Math.random() * topPool.length)]!.move;
  }
  return scored[0]!.move;
}
