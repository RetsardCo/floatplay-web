import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  RefreshCw,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import {
  applyMove,
  ChessBoard,
  ChessMove,
  Color,
  findKingSquare,
  formatMoveUci,
  generateLegalMoves,
  getGameStatus,
  isInCheck,
  loadFen,
  opposite,
  PromoPiece,
  squareName,
  STARTING_FEN,
} from '../../games/chess/engine';
import { ChessDifficulty, chooseAiMove } from '../../games/chess/ai';
import {
  bestDefenderReply,
  CURATED_PUZZLES,
  findMateMove,
  loadPuzzleBoard,
} from '../../games/chess/puzzles';
import { soundFx } from '../../games/sound';
import { ChessPieceSvg } from './ChessPieceSvg';

type ChessMode = 'ai' | 'mate';

interface ChessViewProps {
  active: boolean;
  windowFocused: boolean;
  initialMode?: { mode: ChessMode; nonce: number };
  onStatusChange: (label: string) => void;
}

interface ChessSnapshot {
  board: ChessBoard;
  lastMove: { from: number; to: number } | null;
  movesLeft: number;
  historyUci: string[];
}

export const ChessView: React.FC<ChessViewProps> = ({
  active,
  windowFocused,
  initialMode,
  onStatusChange,
}) => {
  const [mode, setMode] = useState<ChessMode>(initialMode?.mode ?? 'mate');
  const [difficulty, setDifficulty] = useState<ChessDifficulty>('med');
  const [playerSide, setPlayerSide] = useState<Color>('w');
  const [puzzleIdx, setPuzzleIdx] = useState(0);

  const [board, setBoard] = useState<ChessBoard>(() => loadPuzzleBoard(CURATED_PUZZLES[0]!));
  const [undoStack, setUndoStack] = useState<ChessSnapshot[]>([]);
  const [historyUci, setHistoryUci] = useState<string[]>([]);
  const [selectedSq, setSelectedSq] = useState<number | null>(null);
  const [lastMove, setLastMove] = useState<{ from: number; to: number } | null>(null);
  const [pendingPromo, setPendingPromo] = useState<{ from: number; to: number; moves: ChessMove[] } | null>(
    null,
  );
  const [hintMove, setHintMove] = useState<{ from: number; to: number } | null>(null);
  const [movesLeft, setMovesLeft] = useState<number>(CURATED_PUZZLES[0]!.mateIn);
  const [mateOutcome, setMateOutcome] = useState<'playing' | 'solved' | 'failed'>('playing');
  const [aiThinking, setAiThinking] = useState(false);

  const aiTimeoutRef = useRef<number | null>(null);

  const clearPendingTimers = () => {
    if (aiTimeoutRef.current !== null) {
      window.clearTimeout(aiTimeoutRef.current);
      aiTimeoutRef.current = null;
    }
  };

  useEffect(() => () => clearPendingTimers(), []);

  const currentPuzzle = CURATED_PUZZLES[puzzleIdx] ?? CURATED_PUZZLES[0]!;
  const status = useMemo(() => getGameStatus(board), [board]);
  const legalMoves = useMemo(() => generateLegalMoves(board), [board]);
  const flipped = mode === 'ai' ? playerSide === 'b' : currentPuzzle.fen.split(' ')[1] === 'b';

  const startAiGame = useCallback(
    (side: Color, diff: ChessDifficulty) => {
      clearPendingTimers();
      const fresh = loadFen(STARTING_FEN);
      setMode('ai');
      setDifficulty(diff);
      setPlayerSide(side);
      setBoard(fresh);
      setUndoStack([]);
      setHistoryUci([]);
      setSelectedSq(null);
      setLastMove(null);
      setPendingPromo(null);
      setHintMove(null);
      setAiThinking(false);

      if (side === 'b') {
        setAiThinking(true);
        aiTimeoutRef.current = window.setTimeout(() => {
          const mv = chooseAiMove(fresh, diff, []);
          if (mv) {
            setBoard(applyMove(fresh, mv));
            setLastMove({ from: mv.from, to: mv.to });
            setHistoryUci([formatMoveUci(mv)]);
          }
          setAiThinking(false);
        }, 180);
      }
    },
    [],
  );

  const loadPuzzle = useCallback((idx: number) => {
    clearPendingTimers();
    const safeIdx = ((idx % CURATED_PUZZLES.length) + CURATED_PUZZLES.length) % CURATED_PUZZLES.length;
    const p = CURATED_PUZZLES[safeIdx]!;
    setMode('mate');
    setPuzzleIdx(safeIdx);
    setBoard(loadPuzzleBoard(p));
    setUndoStack([]);
    setHistoryUci([]);
    setSelectedSq(null);
    setLastMove(null);
    setPendingPromo(null);
    setHintMove(null);
    setMovesLeft(p.mateIn);
    setMateOutcome('playing');
    setAiThinking(false);
  }, []);

  useEffect(() => {
    if (initialMode?.mode === 'ai') {
      startAiGame('w', difficulty);
    } else if (initialMode?.mode === 'mate') {
      loadPuzzle(puzzleIdx);
    }
    // Only respond to explicit external mode trigger
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMode]);

  useEffect(() => {
    if (mode === 'mate') {
      onStatusChange(`#${String(puzzleIdx + 1).padStart(2, '0')}/${CURATED_PUZZLES.length}`);
    } else {
      const tag = difficulty === 'easy' ? 'Easy' : difficulty === 'med' ? 'Med' : 'Hard';
      onStatusChange(`vs ${tag}`);
    }
  }, [mode, puzzleIdx, difficulty, onStatusChange]);

  const handleUndo = useCallback(() => {
    clearPendingTimers();
    setAiThinking(false);
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const snap = prev[prev.length - 1]!;
      setBoard(snap.board);
      setLastMove(snap.lastMove);
      setMovesLeft(snap.movesLeft);
      setHistoryUci(snap.historyUci);
      setSelectedSq(null);
      setPendingPromo(null);
      setHintMove(null);
      setMateOutcome('playing');
      return prev.slice(0, -1);
    });
  }, []);

  const handleHint = useCallback(() => {
    if (mode !== 'mate' || mateOutcome !== 'playing' || aiThinking) return;
    const mv = findMateMove(board, movesLeft);
    if (mv) {
      setHintMove({ from: mv.from, to: mv.to });
      setSelectedSq(mv.from);
    }
  }, [mode, mateOutcome, aiThinking, board, movesLeft]);

  const cycleTier = useCallback(() => {
    const currentTier = currentPuzzle.mateIn;
    const nextTier = currentTier === 1 ? 2 : currentTier === 2 ? 3 : 1;
    const targetIdx = CURATED_PUZZLES.findIndex((p) => p.mateIn === nextTier);
    if (targetIdx >= 0) loadPuzzle(targetIdx);
  }, [currentPuzzle.mateIn, loadPuzzle]);

  useEffect(() => {
    if (!active || !windowFocused || mode !== 'mate') return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      if (e.code === 'KeyZ') {
        e.preventDefault();
        handleUndo();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        loadPuzzle(puzzleIdx);
      } else if (e.code === 'KeyH') {
        e.preventDefault();
        handleHint();
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        cycleTier();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, windowFocused, mode, handleUndo, loadPuzzle, puzzleIdx, handleHint, cycleTier]);

  const executePlayerMove = (mv: ChessMove) => {
    const prevSnapshot: ChessSnapshot = {
      board,
      lastMove,
      movesLeft,
      historyUci,
    };
    setUndoStack((prev) => [...prev, prevSnapshot]);
    setSelectedSq(null);
    setPendingPromo(null);
    setHintMove(null);

    const afterPlayer = applyMove(board, mv);
    const uci = formatMoveUci(mv);
    const nextHistory = [...historyUci, uci];
    setBoard(afterPlayer);
    setLastMove({ from: mv.from, to: mv.to });
    setHistoryUci(nextHistory);

    if (mv.captured) soundFx.capture();
    else soundFx.slide();

    const afterStatus = getGameStatus(afterPlayer);

    if (mode === 'mate') {
      const attackerColor = currentPuzzle.fen.split(' ')[1] === 'b' ? 'b' : 'w';
      if (afterStatus.kind === 'checkmate' && afterStatus.winner === attackerColor) {
        setMateOutcome('solved');
        soundFx.win();
        return;
      }
      const nextRemaining = movesLeft - 1;
      setMovesLeft(nextRemaining);

      if (nextRemaining <= 0 || afterStatus.kind !== 'playing') {
        setMateOutcome('failed');
        soundFx.bonk();
        return;
      }

      // Smart defender reply in play-out mode
      setAiThinking(true);
      aiTimeoutRef.current = window.setTimeout(() => {
        const reply = bestDefenderReply(afterPlayer, nextRemaining);
        if (reply) {
          const afterReply = applyMove(afterPlayer, reply);
          setBoard(afterReply);
          setLastMove({ from: reply.from, to: reply.to });
          setHistoryUci([...nextHistory, formatMoveUci(reply)]);
          if (reply.captured) soundFx.capture();
          const postReplyStatus = getGameStatus(afterReply);
          if (postReplyStatus.kind !== 'playing') {
            setMateOutcome('failed');
            soundFx.bonk();
          }
        }
        setAiThinking(false);
      }, 170);
      return;
    }

    // AI mode
    if (afterStatus.kind !== 'playing') {
      if (afterStatus.kind === 'checkmate' && afterStatus.winner === playerSide) {
        soundFx.win();
      }
      return;
    }

    setAiThinking(true);
    aiTimeoutRef.current = window.setTimeout(() => {
      const aiMv = chooseAiMove(afterPlayer, difficulty, nextHistory);
      if (aiMv) {
        const afterAi = applyMove(afterPlayer, aiMv);
        setBoard(afterAi);
        setLastMove({ from: aiMv.from, to: aiMv.to });
        setHistoryUci([...nextHistory, formatMoveUci(aiMv)]);
        if (aiMv.captured) soundFx.capture();
        else soundFx.slide();
      }
      setAiThinking(false);
    }, 160);
  };

  const handleSquareClick = (sq: number) => {
    if (aiThinking || pendingPromo) return;
    if (mode === 'mate' && mateOutcome !== 'playing') return;
    if (mode === 'ai' && (status.kind !== 'playing' || board.turn !== playerSide)) return;

    if (selectedSq !== null) {
      const matching = legalMoves.filter((m) => m.from === selectedSq && m.to === sq);
      if (matching.length > 0) {
        if (matching.length > 1 && matching[0]!.promotion) {
          setPendingPromo({ from: selectedSq, to: sq, moves: matching });
          return;
        }
        executePlayerMove(matching[0]!);
        return;
      }
    }

    const piece = board.squares[sq];
    if (piece && piece.color === board.turn) {
      setSelectedSq(sq === selectedSq ? null : sq);
    } else {
      setSelectedSq(null);
    }
  };

  const selectedTargets = useMemo(() => {
    if (selectedSq === null) return new Map<number, ChessMove[]>();
    const map = new Map<number, ChessMove[]>();
    for (const mv of legalMoves) {
      if (mv.from !== selectedSq) continue;
      const list = map.get(mv.to) ?? [];
      list.push(mv);
      map.set(mv.to, list);
    }
    return map;
  }, [selectedSq, legalMoves]);

  const checkedKingSq = useMemo(() => {
    if (isInCheck(board, board.turn)) return findKingSquare(board, board.turn);
    return -1;
  }, [board]);

  const statusLine = useMemo(() => {
    if (mode === 'mate') {
      const sideLabel = currentPuzzle.fen.split(' ')[1] === 'b' ? 'Black' : 'White';
      if (mateOutcome === 'solved') {
        const used = currentPuzzle.mateIn - movesLeft + 1;
        return `Solved! ${currentPuzzle.title} · Mate in ${used}`;
      }
      if (mateOutcome === 'failed') {
        return `Not mate in ${currentPuzzle.mateIn} · Undo (Z) or Retry (R)`;
      }
      if (hintMove) {
        return `Hint: ${squareName(hintMove.from)} -> ${squareName(hintMove.to)} · ${movesLeft} left`;
      }
      return `${currentPuzzle.title} · ${sideLabel} to mate in ${currentPuzzle.mateIn}`;
    }

    if (status.kind === 'checkmate') {
      return status.winner === playerSide ? 'Checkmate · You win!' : 'Checkmate · AI wins';
    }
    if (status.kind === 'stalemate') return 'Stalemate · Draw';
    if (status.kind === 'draw') return status.reason;
    if (aiThinking) return 'Engine thinking...';
    const turnName = board.turn === 'w' ? 'White' : 'Black';
    return status.inCheck ? `${turnName} in check` : `${turnName} to move`;
  }, [mode, currentPuzzle, mateOutcome, movesLeft, hintMove, status, playerSide, aiThinking, board.turn]);

  const displayOrder = useMemo(() => {
    const squares: number[] = [];
    for (let vr = 0; vr < 8; vr++) {
      for (let vc = 0; vc < 8; vc++) {
        const r = flipped ? 7 - vr : vr;
        const c = flipped ? 7 - vc : vc;
        squares.push(r * 8 + c);
      }
    }
    return squares;
  }, [flipped]);

  return (
    <div className="flex h-[402px] w-[376px] flex-col items-center justify-between bg-[#151822] px-4 py-2.5 select-none">
      {/* 324x324 Chessboard */}
      <div className="relative h-[324px] w-[324px] overflow-hidden rounded-[8px] border border-[#333B52] bg-[#1E2230]">
        <div className="grid h-full w-full grid-cols-8 grid-rows-8">
          {displayOrder.map((sq, dispIdx) => {
            const r = Math.floor(sq / 8);
            const c = sq % 8;
            const isLight = (r + c) % 2 === 0;
            const piece = board.squares[sq];
            const isSelected = selectedSq === sq;
            const isLast = lastMove?.from === sq || lastMove?.to === sq;
            const isHint = hintMove?.from === sq || hintMove?.to === sq;
            const isKingChecked = checkedKingSq === sq;
            const canTarget = selectedTargets.has(sq);

            let bg = isLight ? '#9DB0CE' : '#43516C';
            if (isSelected) bg = '#2CE5C5';
            else if (isHint) bg = '#FF9F43';
            else if (isLast) bg = isLight ? '#8ABFB9' : '#356E70';

            const showRank = dispIdx % 8 === 0;
            const showFile = dispIdx >= 56;
            const coordColor = isSelected ? '#0B151A' : isLight ? '#2D384D' : '#D5E0F2';

            return (
              <button
                key={sq}
                type="button"
                onClick={() => handleSquareClick(sq)}
                aria-label={`Square ${squareName(sq)}${piece ? ` ${piece.color}${piece.type}` : ''}`}
                className="relative flex items-center justify-center p-0 transition-colors focus-visible:z-10"
                style={{ backgroundColor: bg }}
              >
                {isKingChecked && (
                  <span className="pointer-events-none absolute inset-0 bg-[#FF5F57]/55 ring-2 ring-inset ring-[#FF5F57]" />
                )}

                {showRank && (
                  <span
                    className="pointer-events-none absolute left-0.5 top-0.5 font-mono text-[8px] font-semibold leading-none"
                    style={{ color: coordColor }}
                  >
                    {8 - r}
                  </span>
                )}
                {showFile && (
                  <span
                    className="pointer-events-none absolute bottom-0.5 right-0.5 font-mono text-[8px] font-semibold leading-none"
                    style={{ color: coordColor }}
                  >
                    {String.fromCharCode(97 + c)}
                  </span>
                )}

                {piece && <ChessPieceSvg color={piece.color} type={piece.type} size={32} />}

                {canTarget && !piece && (
                  <span className="pointer-events-none absolute h-2.5 w-2.5 rounded-full bg-[#0B151A]/45 ring-2 ring-[#2CE5C5]/80" />
                )}
                {canTarget && piece && (
                  <span className="pointer-events-none absolute inset-0.5 rounded-full border-2 border-[#2CE5C5]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Inline Pawn Promotion Chooser */}
        {pendingPromo && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0D1017]/75 backdrop-blur-[2px]">
            <div className="rounded-xl border border-[#333B52] bg-[#1E2230] p-3 text-center shadow-2xl">
              <div className="mb-2 text-xs font-semibold text-[#F0F3FA]">Promote Pawn</div>
              <div className="flex items-center gap-2">
                {(['q', 'r', 'b', 'n'] as PromoPiece[]).map((pt) => {
                  const mv = pendingPromo.moves.find((m) => m.promotion === pt);
                  if (!mv) return null;
                  return (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => executePlayerMove(mv)}
                      aria-label={`Promote to ${pt}`}
                      className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#333B52] bg-[#292F42] hover:border-[#2CE5C5]"
                    >
                      <ChessPieceSvg color={board.turn} type={pt} size={32} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Caption line matching FloatPlay native UI */}
      <div
        className={`w-full truncate text-center text-[11px] font-medium ${
          mateOutcome === 'solved'
            ? 'text-[#28C840]'
            : mateOutcome === 'failed'
              ? 'text-[#FF9F43]'
              : 'text-[#A8B4CD]'
        }`}
      >
        {statusLine}
      </div>

      {/* Bottom control bar */}
      <div className="flex w-full items-center justify-between gap-1">
        <div className="flex items-center rounded-lg border border-[#333B52] bg-[#1E2230] p-0.5">
          <button
            type="button"
            onClick={() => startAiGame(playerSide, difficulty)}
            className={`rounded-md px-2 py-1 text-[10px] font-semibold transition-colors ${
              mode === 'ai' ? 'bg-[#2CE5C5] text-[#0B151A]' : 'text-[#A8B4CD] hover:text-[#F0F3FA]'
            }`}
          >
            AI
          </button>
          <button
            type="button"
            onClick={() => loadPuzzle(puzzleIdx)}
            className={`rounded-md px-2 py-1 text-[10px] font-semibold transition-colors ${
              mode === 'mate' ? 'bg-[#2CE5C5] text-[#0B151A]' : 'text-[#A8B4CD] hover:text-[#F0F3FA]'
            }`}
          >
            Mate
          </button>
        </div>

        {mode === 'mate' ? (
          <>
            <div className="flex items-center rounded-lg border border-[#333B52] bg-[#1E2230] px-1 py-0.5">
              <button
                type="button"
                onClick={() => loadPuzzle(puzzleIdx - 1)}
                aria-label="Previous mate puzzle"
                className="rounded p-0.5 text-[#A8B4CD] hover:bg-[#292F42] hover:text-[#F0F3FA]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="px-1.5 font-mono text-[10px] font-semibold text-[#F0F3FA]">
                #{String(puzzleIdx + 1).padStart(2, '0')}/{CURATED_PUZZLES.length}
              </span>
              <button
                type="button"
                onClick={() => loadPuzzle(puzzleIdx + 1)}
                aria-label="Next mate puzzle"
                className="rounded p-0.5 text-[#A8B4CD] hover:bg-[#292F42] hover:text-[#F0F3FA]"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={cycleTier}
              title="Jump between M1 / M2 / M3 tiers (M)"
              className="h-[26px] rounded-lg border border-[#333B52] bg-[#1E2230] px-2 font-mono text-[10px] font-semibold text-[#2CE5C5] hover:bg-[#292F42]"
            >
              M{currentPuzzle.mateIn}
            </button>

            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              title="Undo move (Z)"
              aria-label="Undo chess move"
              className="flex h-[26px] w-[26px] items-center justify-center rounded-lg border border-[#333B52] bg-[#1E2230] text-[#A8B4CD] hover:bg-[#292F42] hover:text-[#F0F3FA] disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleHint}
              title="Show winning first move (H)"
              aria-label="Hint mate move"
              className="flex h-[26px] w-[26px] items-center justify-center rounded-lg border border-[#333B52] bg-[#1E2230] text-[#A8B4CD] hover:bg-[#292F42] hover:text-[#2CE5C5]"
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => loadPuzzle(puzzleIdx)}
              title="Retry puzzle (R)"
              aria-label="Reset mate puzzle"
              className="flex h-[26px] w-[26px] items-center justify-center rounded-lg border border-[#333B52] bg-[#1E2230] text-[#A8B4CD] hover:bg-[#292F42] hover:text-[#F0F3FA]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center rounded-lg border border-[#333B52] bg-[#1E2230] p-0.5">
              {(['easy', 'med', 'hard'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => startAiGame(playerSide, diff)}
                  className={`rounded px-1.5 py-0.5 text-[10px] font-medium capitalize ${
                    difficulty === diff
                      ? 'bg-[#292F42] text-[#2CE5C5]'
                      : 'text-[#8E9BB8] hover:text-[#F0F3FA]'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              title="Undo move"
              aria-label="Undo chess move"
              className="flex h-[26px] w-[26px] items-center justify-center rounded-lg border border-[#333B52] bg-[#1E2230] text-[#A8B4CD] hover:bg-[#292F42] hover:text-[#F0F3FA] disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => startAiGame(opposite(playerSide), difficulty)}
              title="Flip board side"
              aria-label="Flip chess side"
              className="flex h-[26px] w-[26px] items-center justify-center rounded-lg border border-[#333B52] bg-[#1E2230] text-[#A8B4CD] hover:bg-[#292F42] hover:text-[#F0F3FA]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => startAiGame(playerSide, difficulty)}
              title="New AI game"
              aria-label="Start new chess AI game"
              className="flex h-[26px] w-[26px] items-center justify-center rounded-lg border border-[#333B52] bg-[#1E2230] text-[#A8B4CD] hover:bg-[#292F42] hover:text-[#F0F3FA]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
