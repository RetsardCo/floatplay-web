import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Undo2 } from 'lucide-react';
import {
  createMergeState,
  getMergeTileStyle,
  MergeDir,
  MergeState,
  swipeMerge,
  undoMerge,
} from '../../games/merge/engine';
import { soundFx } from '../../games/sound';

interface MergeViewProps {
  active: boolean;
  windowFocused: boolean;
  onScoreChange: (score: number, best: number) => void;
}

export const MergeView: React.FC<MergeViewProps> = ({
  active,
  windowFocused,
  onScoreChange,
}) => {
  const [state, setState] = useState<MergeState>(() => {
    let savedBest = 0;
    try {
      savedBest = Number.parseInt(localStorage.getItem('fp_merge_best') ?? '0', 10) || 0;
    } catch {
      savedBest = 0;
    }
    return createMergeState(savedBest);
  });

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    onScoreChange(state.score, state.best);
    try {
      localStorage.setItem('fp_merge_best', String(state.best));
    } catch {
      // Ignore storage quota errors
    }
  }, [state.score, state.best, onScoreChange]);

  const applySwipe = (dir: MergeDir) => {
    setState((prev) => {
      const { next, moved, mergedAny } = swipeMerge(prev, dir);
      if (!moved) return prev;
      if (next.won && !prev.won) soundFx.win();
      else if (mergedAny) soundFx.merge();
      else soundFx.slide();
      return next;
    });
  };

  useEffect(() => {
    if (!active || !windowFocused) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        applySwipe('left');
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        applySwipe('right');
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        applySwipe('up');
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        applySwipe('down');
      } else if (e.code === 'KeyZ') {
        e.preventDefault();
        setState((prev) => undoMerge(prev));
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        setState((prev) => createMergeState(prev.best));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, windowFocused]);

  return (
    <div className="flex h-[402px] w-[376px] flex-col justify-between bg-[#151822] p-4 select-none">
      {/* 344x344 4x4 grid */}
      <div
        className="relative h-[344px] w-[344px] rounded-[10px] border border-[#333B52] bg-[#1B1F2B] p-2.5 touch-none"
        onPointerDown={(e) => {
          touchStartRef.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const start = touchStartRef.current;
          touchStartRef.current = null;
          if (!start) return;
          const dx = e.clientX - start.x;
          const dy = e.clientY - start.y;
          if (Math.hypot(dx, dy) < 20) return;
          if (Math.abs(dx) > Math.abs(dy)) {
            applySwipe(dx > 0 ? 'right' : 'left');
          } else {
            applySwipe(dy > 0 ? 'down' : 'up');
          }
        }}
      >
        <div className="grid h-full w-full grid-cols-4 grid-rows-4 gap-2">
          {state.grid.map((val, idx) => {
            if (val === 0) {
              return <div key={idx} className="rounded-[7px] bg-[#252B3B]" />;
            }
            const style = getMergeTileStyle(val);
            const digitCount = String(val).length;
            const fontSize =
              digitCount <= 2 ? 'text-2xl' : digitCount === 3 ? 'text-xl' : 'text-base';
            const isSpawn = state.lastSpawnIdx === idx;
            return (
              <div
                key={`${idx}-${val}`}
                className={`flex items-center justify-center rounded-[7px] font-display font-bold tracking-tight shadow-sm ${fontSize} ${
                  isSpawn ? 'fp-tile-pop' : ''
                }`}
                style={{ backgroundColor: style.bg, color: style.fg }}
              >
                {val}
              </div>
            );
          })}
        </div>

        {/* 2048 Victory overlay */}
        {state.won && !state.keepPlaying && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[10px] bg-[#101014]/75 backdrop-blur-[2px]">
            <div className="w-[236px] rounded-xl border border-[#28C840]/70 bg-[#1E2230] p-4 text-center shadow-2xl">
              <div className="font-display text-lg font-bold text-[#28C840]">2048 Reached</div>
              <p className="mt-1 text-xs text-[#A8B4CD]">Score: {state.score}</p>
              <div className="mt-3 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, keepPlaying: true }))}
                  className="rounded-full bg-[#2CE5C5] px-3 py-1 text-[11px] font-semibold text-[#0B151A] hover:bg-[#52F0D4]"
                >
                  Keep Playing
                </button>
                <button
                  type="button"
                  onClick={() => setState((prev) => createMergeState(prev.best))}
                  className="rounded-full border border-[#333B52] bg-[#292F42] px-3 py-1 text-[11px] font-semibold text-[#F0F3FA] hover:border-[#2CE5C5]"
                >
                  New
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Game Over overlay */}
        {state.gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[10px] bg-[#121216]/80 backdrop-blur-[2px]">
            <div className="w-[228px] rounded-xl border border-[#333B52] bg-[#1E2230] p-4 text-center shadow-2xl">
              <div className="font-display text-base font-bold text-[#F0F3FA]">No Moves Left</div>
              <p className="mt-1 font-mono text-xs text-[#A8B4CD]">
                Score {state.score} · Best {state.best}
              </p>
              <button
                type="button"
                onClick={() => setState((prev) => createMergeState(prev.best))}
                className="mt-3 rounded-full bg-[#2CE5C5] px-4 py-1.5 text-xs font-semibold text-[#0B151A] hover:bg-[#52F0D4]"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom bar */}
      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] text-[#A8B4CD]">
          <span className="font-mono text-[#8E9BB8]">Arrows / WASD / Swipe</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!state.undo}
            onClick={() => setState((prev) => undoMerge(prev))}
            className="inline-flex h-[26px] items-center gap-1 rounded-lg border border-[#333B52] bg-[#1E2230] px-2.5 text-[11px] font-medium text-[#F0F3FA] transition-colors hover:bg-[#292F42] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Undo2 className="h-3 w-3" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={() => setState((prev) => createMergeState(prev.best))}
            className="inline-flex h-[26px] items-center gap-1 rounded-lg border border-[#333B52] bg-[#1E2230] px-2.5 text-[11px] font-medium text-[#2CE5C5] transition-colors hover:bg-[#292F42]"
          >
            <RotateCcw className="h-3 w-3" />
            <span>New</span>
          </button>
        </div>
      </div>
    </div>
  );
};
