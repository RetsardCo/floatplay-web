import { describe, expect, it } from 'vitest';
import {
  applyMove,
  formatMoveUci,
  generateLegalMoves,
  loadFen,
  STARTING_FEN,
  toFen,
} from '../chess/engine';
import { chooseAiMove } from '../chess/ai';
import { CURATED_PUZZLES, findMateMove, loadPuzzleBoard } from '../chess/puzzles';

describe('Chess Engine, AI & Forced Mate Puzzles', () => {
  it('parses and round-trips starting FEN with 20 opening legal moves', () => {
    const board = loadFen(STARTING_FEN);
    expect(toFen(board)).toBe(STARTING_FEN);
    expect(generateLegalMoves(board)).toHaveLength(20);
  });

  it('supports castling, en passant, and pawn promotion legality', () => {
    // En passant capture available for white pawn on e5 after black d7-d5
    const epBoard = loadFen('rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3');
    const epMoves = generateLegalMoves(epBoard).map(formatMoveUci);
    expect(epMoves).toContain('e5d6');

    // Castling both sides
    const castleBoard = loadFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    const castleMoves = generateLegalMoves(castleBoard).map(formatMoveUci);
    expect(castleMoves).toContain('e1g1');
    expect(castleMoves).toContain('e1c1');

    // Pawn promotion yields 4 promotion choices
    const promoBoard = loadFen('7k/4P3/8/8/8/8/8/4K3 w - - 0 1');
    const promoMoves = generateLegalMoves(promoBoard)
      .filter((m) => formatMoveUci(m).startsWith('e7e8'))
      .map(formatMoveUci);
    expect(promoMoves).toEqual(['e7e8q', 'e7e8r', 'e7e8b', 'e7e8n']);
  });

  it('returns an AI move cleanly from opening position', () => {
    const board = loadFen(STARTING_FEN);
    const e2e4 = generateLegalMoves(board).find((m) => formatMoveUci(m) === 'e2e4')!;
    const afterWhite = applyMove(board, e2e4);
    const reply = chooseAiMove(afterWhite, 'med', ['e2e4']);
    expect(reply).not.toBeNull();
  });

  it('verifies every one of the 12 bundled FloatPlay puzzles solves in mateIn within 150ms', () => {
    expect(CURATED_PUZZLES).toHaveLength(12);
    for (const puzzle of CURATED_PUZZLES) {
      const board = loadPuzzleBoard(puzzle);
      const t0 = performance.now();
      const winningMove = findMateMove(board, puzzle.mateIn);
      const elapsed = performance.now() - t0;

      expect(winningMove, `Puzzle #${puzzle.id} (${puzzle.title}) must have forced mate in ${puzzle.mateIn}`).not.toBeNull();
      expect(elapsed, `Puzzle #${puzzle.id} (${puzzle.title}) took ${elapsed.toFixed(1)}ms`).toBeLessThan(150);
    }
  });
});
