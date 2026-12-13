export type Color = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PromoPiece = 'q' | 'r' | 'b' | 'n';

export interface Piece {
  color: Color;
  type: PieceType;
}

export interface CastlingRights {
  wK: boolean;
  wQ: boolean;
  bK: boolean;
  bQ: boolean;
}

export interface ChessBoard {
  /** 64 squares: index = row * 8 + col, where row 0 = rank 8 (top), row 7 = rank 1 (bottom). */
  squares: (Piece | null)[];
  turn: Color;
  castling: CastlingRights;
  epSquare: number | null;
  halfmove: number;
  fullmove: number;
}

export interface ChessMove {
  from: number;
  to: number;
  promotion?: PromoPiece;
  isCastle?: 'K' | 'Q';
  isEp?: boolean;
  captured?: Piece | null;
}

export type GameStatus =
  | { kind: 'playing'; inCheck: boolean }
  | { kind: 'checkmate'; winner: Color }
  | { kind: 'stalemate' }
  | { kind: 'draw'; reason: string };

export const STARTING_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export function opposite(color: Color): Color {
  return color === 'w' ? 'b' : 'w';
}

export function squareName(sq: number): string {
  const file = sq % 8;
  const rank = 8 - Math.floor(sq / 8);
  return `${String.fromCharCode(97 + file)}${rank}`;
}

export function formatMoveUci(move: ChessMove): string {
  return `${squareName(move.from)}${squareName(move.to)}${move.promotion ?? ''}`;
}

export function loadFen(fen: string): ChessBoard {
  const parts = fen.trim().split(/\s+/);
  const placement = parts[0] ?? '';
  const turn = (parts[1] === 'b' ? 'b' : 'w') as Color;
  const castStr = parts[2] ?? '-';
  const epStr = parts[3] ?? '-';
  const halfmove = Number.parseInt(parts[4] ?? '0', 10) || 0;
  const fullmove = Number.parseInt(parts[5] ?? '1', 10) || 1;

  const squares: (Piece | null)[] = new Array<Piece | null>(64).fill(null);
  const rows = placement.split('/');
  if (rows.length !== 8) throw new Error(`Invalid FEN board: ${fen}`);

  for (let r = 0; r < 8; r++) {
    let c = 0;
    for (const ch of rows[r]!) {
      if (ch >= '1' && ch <= '8') {
        c += Number(ch);
      } else {
        const lower = ch.toLowerCase() as PieceType;
        if (!'pnbrqk'.includes(lower)) throw new Error(`Invalid FEN piece: ${ch}`);
        const color: Color = ch === ch.toUpperCase() ? 'w' : 'b';
        squares[r * 8 + c] = { color, type: lower };
        c++;
      }
    }
    if (c !== 8) throw new Error(`Invalid FEN row ${r}: ${fen}`);
  }

  let epSquare: number | null = null;
  if (epStr !== '-' && /^[a-h][1-8]$/.test(epStr)) {
    const f = epStr.charCodeAt(0) - 97;
    const rank = Number(epStr[1]);
    epSquare = (8 - rank) * 8 + f;
  }

  return {
    squares,
    turn,
    castling: {
      wK: castStr.includes('K'),
      wQ: castStr.includes('Q'),
      bK: castStr.includes('k'),
      bQ: castStr.includes('q'),
    },
    epSquare,
    halfmove,
    fullmove,
  };
}

export function toFen(board: ChessBoard): string {
  const rows: string[] = [];
  for (let r = 0; r < 8; r++) {
    let line = '';
    let empty = 0;
    for (let c = 0; c < 8; c++) {
      const p = board.squares[r * 8 + c];
      if (!p) {
        empty++;
      } else {
        if (empty > 0) {
          line += String(empty);
          empty = 0;
        }
        line += p.color === 'w' ? p.type.toUpperCase() : p.type;
      }
    }
    if (empty > 0) line += String(empty);
    rows.push(line);
  }
  let cast = '';
  if (board.castling.wK) cast += 'K';
  if (board.castling.wQ) cast += 'Q';
  if (board.castling.bK) cast += 'k';
  if (board.castling.bQ) cast += 'q';
  if (!cast) cast = '-';
  const ep = board.epSquare === null ? '-' : squareName(board.epSquare);
  return `${rows.join('/')} ${board.turn} ${cast} ${ep} ${board.halfmove} ${board.fullmove}`;
}

export function findKingSquare(board: ChessBoard, color: Color): number {
  for (let i = 0; i < 64; i++) {
    const p = board.squares[i];
    if (p && p.color === color && p.type === 'k') return i;
  }
  return -1;
}

export function isSquareAttacked(board: ChessBoard, sq: number, byColor: Color): boolean {
  const r = Math.floor(sq / 8);
  const c = sq % 8;

  // Pawn attacks (byColor pawns attack toward opponent)
  const pawnDir = byColor === 'w' ? 1 : -1;
  const pr = r + pawnDir;
  if (pr >= 0 && pr < 8) {
    for (const dc of [-1, 1]) {
      const pc = c + dc;
      if (pc >= 0 && pc < 8) {
        const p = board.squares[pr * 8 + pc];
        if (p && p.color === byColor && p.type === 'p') return true;
      }
    }
  }

  // Knights
  const knightOffsets: Array<[number, number]> = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ];
  for (const [dr, dc] of knightOffsets) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board.squares[nr * 8 + nc];
      if (p && p.color === byColor && p.type === 'n') return true;
    }
  }

  // Kings
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board.squares[nr * 8 + nc];
        if (p && p.color === byColor && p.type === 'k') return true;
      }
    }
  }

  // Orthogonal rays (Rook / Queen)
  const ortho: Array<[number, number]> = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  for (const [dr, dc] of ortho) {
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board.squares[nr * 8 + nc];
      if (p) {
        if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // Diagonal rays (Bishop / Queen)
  const diag: Array<[number, number]> = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];
  for (const [dr, dc] of diag) {
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const p = board.squares[nr * 8 + nc];
      if (p) {
        if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return false;
}

export function isInCheck(board: ChessBoard, color: Color): boolean {
  const kSq = findKingSquare(board, color);
  if (kSq < 0) return false;
  return isSquareAttacked(board, kSq, opposite(color));
}

export function applyMove(board: ChessBoard, move: ChessMove): ChessBoard {
  const squares = board.squares.slice();
  const moving = squares[move.from];
  if (!moving) return board;

  squares[move.from] = null;
  let captured = squares[move.to] ?? null;

  if (move.isEp) {
    const capSq = moving.color === 'w' ? move.to + 8 : move.to - 8;
    captured = squares[capSq] ?? null;
    squares[capSq] = null;
  }

  if (move.promotion) {
    squares[move.to] = { color: moving.color, type: move.promotion };
  } else {
    squares[move.to] = moving;
  }

  if (move.isCastle === 'K') {
    const row = moving.color === 'w' ? 7 : 0;
    squares[row * 8 + 5] = squares[row * 8 + 7] ?? null;
    squares[row * 8 + 7] = null;
  } else if (move.isCastle === 'Q') {
    const row = moving.color === 'w' ? 7 : 0;
    squares[row * 8 + 3] = squares[row * 8 + 0] ?? null;
    squares[row * 8 + 0] = null;
  }

  const castling = { ...board.castling };
  if (moving.type === 'k') {
    if (moving.color === 'w') {
      castling.wK = false;
      castling.wQ = false;
    } else {
      castling.bK = false;
      castling.bQ = false;
    }
  }
  if (move.from === 63 || move.to === 63) castling.wK = false;
  if (move.from === 56 || move.to === 56) castling.wQ = false;
  if (move.from === 7 || move.to === 7) castling.bK = false;
  if (move.from === 0 || move.to === 0) castling.bQ = false;

  let epSquare: number | null = null;
  if (moving.type === 'p' && Math.abs(Math.floor(move.to / 8) - Math.floor(move.from / 8)) === 2) {
    epSquare = (move.from + move.to) / 2;
  }

  const halfmove = moving.type === 'p' || captured ? 0 : board.halfmove + 1;
  const fullmove = board.turn === 'b' ? board.fullmove + 1 : board.fullmove;

  return {
    squares,
    turn: opposite(board.turn),
    castling,
    epSquare,
    halfmove,
    fullmove,
  };
}

function generatePseudoMoves(board: ChessBoard): ChessMove[] {
  const moves: ChessMove[] = [];
  const side = board.turn;
  const enemy = opposite(side);

  for (let sq = 0; sq < 64; sq++) {
    const p = board.squares[sq];
    if (!p || p.color !== side) continue;
    const r = Math.floor(sq / 8);
    const c = sq % 8;

    if (p.type === 'p') {
      const dir = side === 'w' ? -1 : 1;
      const startRow = side === 'w' ? 6 : 1;
      const promoRow = side === 'w' ? 0 : 7;
      const nr = r + dir;
      if (nr >= 0 && nr < 8) {
        const fwd = nr * 8 + c;
        if (!board.squares[fwd]) {
          if (nr === promoRow) {
            for (const promotion of ['q', 'r', 'b', 'n'] as const) {
              moves.push({ from: sq, to: fwd, promotion, captured: null });
            }
          } else {
            moves.push({ from: sq, to: fwd, captured: null });
            if (r === startRow) {
              const fwd2 = (r + dir * 2) * 8 + c;
              if (!board.squares[fwd2]) {
                moves.push({ from: sq, to: fwd2, captured: null });
              }
            }
          }
        }
        for (const dc of [-1, 1]) {
          const nc = c + dc;
          if (nc < 0 || nc >= 8) continue;
          const capSq = nr * 8 + nc;
          const target = board.squares[capSq];
          if (target && target.color === enemy) {
            if (nr === promoRow) {
              for (const promotion of ['q', 'r', 'b', 'n'] as const) {
                moves.push({ from: sq, to: capSq, promotion, captured: target });
              }
            } else {
              moves.push({ from: sq, to: capSq, captured: target });
            }
          } else if (board.epSquare === capSq) {
            moves.push({
              from: sq,
              to: capSq,
              isEp: true,
              captured: { color: enemy, type: 'p' },
            });
          }
        }
      }
    } else if (p.type === 'n') {
      const offsets: Array<[number, number]> = [
        [-2, -1],
        [-2, 1],
        [-1, -2],
        [-1, 2],
        [1, -2],
        [1, 2],
        [2, -1],
        [2, 1],
      ];
      for (const [dr, dc] of offsets) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
        const to = nr * 8 + nc;
        const target = board.squares[to] ?? null;
        if (!target || target.color === enemy) {
          moves.push({ from: sq, to, captured: target });
        }
      }
    } else if (p.type === 'k') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
          const to = nr * 8 + nc;
          const target = board.squares[to] ?? null;
          if (!target || target.color === enemy) {
            moves.push({ from: sq, to, captured: target });
          }
        }
      }
      // Castling
      if (side === 'w' && sq === 60 && !isSquareAttacked(board, 60, 'b')) {
        if (
          board.castling.wK &&
          !board.squares[61] &&
          !board.squares[62] &&
          board.squares[63]?.color === 'w' &&
          board.squares[63]?.type === 'r' &&
          !isSquareAttacked(board, 61, 'b') &&
          !isSquareAttacked(board, 62, 'b')
        ) {
          moves.push({ from: 60, to: 62, isCastle: 'K', captured: null });
        }
        if (
          board.castling.wQ &&
          !board.squares[59] &&
          !board.squares[58] &&
          !board.squares[57] &&
          board.squares[56]?.color === 'w' &&
          board.squares[56]?.type === 'r' &&
          !isSquareAttacked(board, 59, 'b') &&
          !isSquareAttacked(board, 58, 'b')
        ) {
          moves.push({ from: 60, to: 58, isCastle: 'Q', captured: null });
        }
      } else if (side === 'b' && sq === 4 && !isSquareAttacked(board, 4, 'w')) {
        if (
          board.castling.bK &&
          !board.squares[5] &&
          !board.squares[6] &&
          board.squares[7]?.color === 'b' &&
          board.squares[7]?.type === 'r' &&
          !isSquareAttacked(board, 5, 'w') &&
          !isSquareAttacked(board, 6, 'w')
        ) {
          moves.push({ from: 4, to: 6, isCastle: 'K', captured: null });
        }
        if (
          board.castling.bQ &&
          !board.squares[3] &&
          !board.squares[2] &&
          !board.squares[1] &&
          board.squares[0]?.color === 'b' &&
          board.squares[0]?.type === 'r' &&
          !isSquareAttacked(board, 3, 'w') &&
          !isSquareAttacked(board, 2, 'w')
        ) {
          moves.push({ from: 4, to: 2, isCastle: 'Q', captured: null });
        }
      }
    } else {
      const rays: Array<[number, number]> = [];
      if (p.type === 'b' || p.type === 'q') {
        rays.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
      }
      if (p.type === 'r' || p.type === 'q') {
        rays.push([-1, 0], [1, 0], [0, -1], [0, 1]);
      }
      for (const [dr, dc] of rays) {
        let nr = r + dr;
        let nc = c + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          const to = nr * 8 + nc;
          const target = board.squares[to] ?? null;
          if (!target) {
            moves.push({ from: sq, to, captured: null });
          } else {
            if (target.color === enemy) {
              moves.push({ from: sq, to, captured: target });
            }
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
    }
  }
  return moves;
}

export function generateLegalMoves(board: ChessBoard): ChessMove[] {
  const side = board.turn;
  const legal: ChessMove[] = [];
  for (const move of generatePseudoMoves(board)) {
    const next = applyMove(board, move);
    if (!isInCheck(next, side)) {
      legal.push(move);
    }
  }
  return legal;
}

export function hasInsufficientMaterial(board: ChessBoard): boolean {
  const minors: Array<{ color: Color; type: PieceType; sq: number }> = [];
  for (let i = 0; i < 64; i++) {
    const p = board.squares[i];
    if (!p || p.type === 'k') continue;
    if (p.type === 'p' || p.type === 'r' || p.type === 'q') return false;
    minors.push({ color: p.color, type: p.type, sq: i });
  }
  if (minors.length <= 1) return true;
  if (minors.length === 2) {
    const a = minors[0]!;
    const b = minors[1]!;
    if (a.type === 'b' && b.type === 'b') {
      const colorA = (Math.floor(a.sq / 8) + (a.sq % 8)) % 2;
      const colorB = (Math.floor(b.sq / 8) + (b.sq % 8)) % 2;
      return colorA === colorB;
    }
  }
  return false;
}

export function getGameStatus(board: ChessBoard): GameStatus {
  const moves = generateLegalMoves(board);
  const checked = isInCheck(board, board.turn);
  if (moves.length === 0) {
    if (checked) return { kind: 'checkmate', winner: opposite(board.turn) };
    return { kind: 'stalemate' };
  }
  if (board.halfmove >= 100) {
    return { kind: 'draw', reason: '50-move draw' };
  }
  if (hasInsufficientMaterial(board)) {
    return { kind: 'draw', reason: 'Insufficient material' };
  }
  return { kind: 'playing', inCheck: checked };
}
