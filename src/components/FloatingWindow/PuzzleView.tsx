import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, ImagePlus, RotateCcw } from 'lucide-react';
import { assetUrl, NATURE_SCENES } from '../../data/release';
import {
  createPuzzleState,
  PuzzleSize,
  PuzzleState,
  slideByDirection,
  slideTileAt,
} from '../../games/puzzle/engine';
import { soundFx } from '../../games/sound';

interface PuzzleViewProps {
  active: boolean;
  windowFocused: boolean;
  initialSceneIndex?: { index: number; nonce: number };
  onStatusChange: (label: string) => void;
}

function formatElapsed(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const PuzzleView: React.FC<PuzzleViewProps> = ({
  active,
  windowFocused,
  initialSceneIndex,
  onStatusChange,
}) => {
  const [state, setState] = useState<PuzzleState>(() =>
    createPuzzleState(4, initialSceneIndex?.index ?? 0),
  );
  const [customDataUrl, setCustomDataUrl] = useState<string | null>(null);
  const [customName, setCustomName] = useState<string>('Custom');
  const [draggingFile, setDraggingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialSceneIndex) {
      setCustomDataUrl(null);
      setState((prev) => createPuzzleState(prev.size, initialSceneIndex.index));
    }
  }, [initialSceneIndex]);

  useEffect(() => {
    onStatusChange(`${state.moves}m ${formatElapsed(state.elapsedMs)}`);
  }, [state.moves, state.elapsedMs, onStatusChange]);

  // Live timer ticks only while active and puzzle not yet solved
  useEffect(() => {
    if (!active || state.solved) return;
    const id = window.setInterval(() => {
      setState((prev) => (prev.solved ? prev : { ...prev, elapsedMs: prev.elapsedMs + 1000 }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [active, state.solved]);

  // Keyboard navigation when FloatPlay window is focused
  useEffect(() => {
    if (!active || !windowFocused) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      let dir: 'up' | 'down' | 'left' | 'right' | null = null;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') dir = 'up';
      if (e.code === 'ArrowDown' || e.code === 'KeyS') dir = 'down';
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') dir = 'left';
      if (e.code === 'ArrowRight' || e.code === 'KeyD') dir = 'right';
      if (dir) {
        e.preventDefault();
        setState((prev) => {
          const next = slideByDirection(prev, dir!);
          if (next.moves !== prev.moves) {
            if (next.solved) soundFx.win();
            else soundFx.slide();
          }
          return next;
        });
      } else if (e.code === 'KeyH') {
        e.preventDefault();
        setState((prev) => ({ ...prev, peeking: !prev.peeking }));
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        setState((prev) => createPuzzleState(prev.size, prev.sceneIndex));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, windowFocused]);

  const handleSizeChange = (size: PuzzleSize) => {
    setState((prev) => createPuzzleState(size, prev.sceneIndex));
  };

  const cycleScene = (delta: number) => {
    setCustomDataUrl(null);
    setState((prev) => {
      const count = NATURE_SCENES.length;
      const nextScene = (prev.sceneIndex + delta + count) % count;
      return createPuzzleState(prev.size, nextScene);
    });
  };

  const loadImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Center-crop square onto 512x512 offscreen canvas just like FloatPlay's image loader
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, sx, sy, side, side, 0, 0, 512, 512);
          setCustomDataUrl(canvas.toDataURL('image/jpeg', 0.9));
          setCustomName(file.name.replace(/\.[^.]+$/, '').slice(0, 10) || 'Custom');
          setState((prev) => createPuzzleState(prev.size, prev.sceneIndex));
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const scene = NATURE_SCENES[state.sceneIndex] ?? NATURE_SCENES[0];
  const imgUrl = customDataUrl ?? assetUrl(scene.file);
  const sceneLabel = customDataUrl ? customName : scene.label;

  return (
    <div
      className="flex h-[402px] w-[376px] flex-col justify-between bg-[#151822] p-4 select-none"
      onDragOver={(e) => {
        e.preventDefault();
        setDraggingFile(true);
      }}
      onDragLeave={() => setDraggingFile(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDraggingFile(false);
        const file = e.dataTransfer.files[0];
        if (file) loadImageFile(file);
      }}
    >
      {/* 344x344 square board */}
      <div className="relative h-[344px] w-[344px] rounded-[10px] border border-[#333B52] bg-[#1E2230] p-1.5">
        {state.peeking || state.solved ? (
          <div className="relative h-full w-full overflow-hidden rounded-lg">
            <img
              src={imgUrl}
              alt={`${sceneLabel} full reference`}
              className="h-full w-full object-cover"
            />
            {state.solved && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0D1017]/65 backdrop-blur-[2px]">
                <div className="rounded-xl border border-[#2CE5C5]/60 bg-[#151822]/95 px-4 py-2.5 text-center shadow-xl">
                  <div className="font-display text-sm font-semibold text-[#2CE5C5]">
                    Solved in {state.moves} moves
                  </div>
                  <button
                    type="button"
                    onClick={() => setState((prev) => createPuzzleState(prev.size, prev.sceneIndex))}
                    className="mt-2 rounded-full bg-[#2CE5C5] px-3 py-1 text-[11px] font-semibold text-[#0B151A] hover:bg-[#52F0D4]"
                  >
                    Play Again
                  </button>
                </div>
              </div>
            )}
            {state.peeking && !state.solved && (
              <span className="absolute right-2 top-2 rounded-full bg-[#151822]/90 px-2.5 py-0.5 text-[10px] font-medium text-[#2CE5C5] border border-[#2CE5C5]/40">
                Reference Peek
              </span>
            )}
          </div>
        ) : (
          <div
            className="grid h-full w-full gap-1"
            style={{
              gridTemplateColumns: `repeat(${state.size}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${state.size}, minmax(0, 1fr))`,
            }}
          >
            {state.tiles.map((tile, idx) => {
              if (tile === 0) {
                return (
                  <div
                    key={`blank-${idx}`}
                    className="rounded-md bg-[#12151E] border border-[#262C3D]/60"
                    aria-label="Empty slot"
                  />
                );
              }
              const solvedIdx = tile - 1;
              const sr = Math.floor(solvedIdx / state.size);
              const sc = solvedIdx % state.size;
              const bgSize = `${state.size * 100}% ${state.size * 100}%`;
              const posX = `${(sc / (state.size - 1)) * 100}%`;
              const posY = `${(sr / (state.size - 1)) * 100}%`;

              return (
                <button
                  key={tile}
                  type="button"
                  onClick={() =>
                    setState((prev) => {
                      const next = slideTileAt(prev, idx);
                      if (next.moves !== prev.moves) {
                        if (next.solved) soundFx.win();
                        else soundFx.slide();
                      }
                      return next;
                    })
                  }
                  className="group relative overflow-hidden rounded-md border border-[#333B52]/70 transition-transform active:scale-[0.97] hover:border-[#2CE5C5]/75"
                  style={{
                    backgroundImage: `url("${imgUrl}")`,
                    backgroundSize: bgSize,
                    backgroundPosition: `${posX} ${posY}`,
                  }}
                  aria-label={`Tile ${tile}`}
                >
                  <span className="pointer-events-none absolute bottom-1 right-1 rounded bg-[#0D1017]/70 px-1 font-mono text-[9px] font-semibold text-[#F0F3FA] opacity-0 transition-opacity group-hover:opacity-100">
                    {tile}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {draggingFile && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-[10px] border-2 border-dashed border-[#2CE5C5] bg-[#151822]/90">
            <span className="text-xs font-semibold text-[#2CE5C5]">Drop image to slice into tiles</span>
          </div>
        )}
      </div>

      {/* Bottom control bar matching FloatPlay native UI */}
      <div className="mt-2 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1 rounded-lg border border-[#333B52] bg-[#1E2230] p-0.5">
          {([3, 4, 5] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => handleSizeChange(sz)}
              className={`rounded-md px-1.5 py-1 text-[10px] font-semibold transition-colors ${
                state.size === sz
                  ? 'bg-[#2CE5C5] text-[#0B151A]'
                  : 'text-[#A8B4CD] hover:text-[#F0F3FA]'
              }`}
            >
              {sz}×{sz}
            </button>
          ))}
        </div>

        <div className="flex flex-1 items-center justify-between rounded-lg border border-[#333B52] bg-[#1E2230] px-1.5 py-1">
          <button
            type="button"
            onClick={() => cycleScene(-1)}
            aria-label="Previous nature scene"
            className="rounded p-0.5 text-[#A8B4CD] hover:bg-[#292F42] hover:text-[#F0F3FA]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="truncate px-1 text-[11px] font-medium text-[#F0F3FA]">{sceneLabel}</span>
          <button
            type="button"
            onClick={() => cycleScene(1)}
            aria-label="Next nature scene"
            className="rounded p-0.5 text-[#A8B4CD] hover:bg-[#292F42] hover:text-[#F0F3FA]"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) loadImageFile(f);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Import custom image (or drag & drop)"
          className="flex h-[26px] items-center gap-1 rounded-lg border border-[#333B52] bg-[#1E2230] px-2 text-[10px] font-semibold text-[#2CE5C5] hover:bg-[#292F42]"
        >
          <ImagePlus className="h-3 w-3" />
          <span>Img</span>
        </button>

        <button
          type="button"
          onClick={() => setState((prev) => ({ ...prev, peeking: !prev.peeking }))}
          title="Peek full image (H)"
          aria-label="Peek full reference image"
          className={`flex h-[26px] w-[26px] items-center justify-center rounded-lg border transition-colors ${
            state.peeking
              ? 'border-[#2CE5C5] bg-[#2CE5C5] text-[#0B151A]'
              : 'border-[#333B52] bg-[#1E2230] text-[#A8B4CD] hover:text-[#F0F3FA]'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => setState((prev) => createPuzzleState(prev.size, prev.sceneIndex))}
          title="Shuffle puzzle (R)"
          aria-label="Shuffle sliding puzzle"
          className="flex h-[26px] w-[26px] items-center justify-center rounded-lg border border-[#333B52] bg-[#1E2230] text-[#A8B4CD] hover:bg-[#292F42] hover:text-[#F0F3FA]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
