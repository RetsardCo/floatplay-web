import React, { useEffect, useRef } from 'react';
import {
  createRunnerEngine,
  releaseJump,
  renderRunnerScene,
  RUNNER_H,
  RUNNER_W,
  RunnerEngine,
  TITLEBAR_H,
  togglePauseRunner,
  triggerJump,
  updateRunner,
} from '../../games/runner/engine';
import { soundFx } from '../../games/sound';

const SCENE_H = RUNNER_H - TITLEBAR_H; // 146px scene below shared 34px titlebar

interface RunnerViewProps {
  active: boolean;
  paused: boolean;
  windowFocused: boolean;
  onScoreChange: (score: number, highScore: number) => void;
}

export const RunnerView: React.FC<RunnerViewProps> = ({
  active,
  paused,
  windowFocused,
  onScoreChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<RunnerEngine | null>(null);
  const lastReportedRef = useRef<string>('');

  if (!engineRef.current) {
    let savedBest = 0;
    try {
      savedBest = Number.parseInt(localStorage.getItem('fp_runner_best') ?? '0', 10) || 0;
    } catch {
      savedBest = 0;
    }
    engineRef.current = createRunnerEngine(savedBest);
  }

  useEffect(() => {
    const engine = engineRef.current!;
    onScoreChange(engine.score, engine.highScore);
  }, [onScoreChange]);

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const engine = engineRef.current!;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = RUNNER_W * dpr;
    canvas.height = SCENE_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let lastTs = performance.now();

    const frame = (now: number) => {
      const dt = Math.max(0, (now - lastTs) / 1000);
      lastTs = now;

      if (active && !paused) {
        const crashed = updateRunner(engine, dt);
        if (crashed) {
          soundFx.bonk();
        }
      }

      renderRunnerScene(ctx, engine, SCENE_H);

      const sig = `${engine.score}:${engine.highScore}`;
      if (sig !== lastReportedRef.current) {
        lastReportedRef.current = sig;
        onScoreChange(engine.score, engine.highScore);
        try {
          localStorage.setItem('fp_runner_best', String(engine.highScore));
        } catch {
          // Ignore storage quota issues
        }
      }

      if (active) {
        rafId = requestAnimationFrame(frame);
      }
    };

    renderRunnerScene(ctx, engine, SCENE_H);
    if (active) {
      rafId = requestAnimationFrame(frame);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [active, paused, onScoreChange]);

  // Keyboard input strictly isolated to active + focused FloatPlay window
  useEffect(() => {
    if (!active || paused || !windowFocused) return;
    const engine = engineRef.current!;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) {
        return;
      }
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!e.repeat) {
          const outcome = triggerJump(engine);
          if (outcome === 'jumped' || outcome === 'started') {
            soundFx.jump();
          }
        }
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        engine.duckHeld = true;
      } else if (e.code === 'KeyP') {
        e.preventDefault();
        togglePauseRunner(engine);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        releaseJump(engine);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        engine.duckHeld = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      engine.duckHeld = false;
      engine.jumpHeld = false;
    };
  }, [active, paused, windowFocused]);

  const handleCanvasPointerDown = () => {
    const engine = engineRef.current!;
    const outcome = triggerJump(engine);
    if (outcome === 'jumped' || outcome === 'started') {
      soundFx.jump();
    }
  };

  const handleCanvasPointerUp = () => {
    releaseJump(engineRef.current!);
  };

  return (
    <div className="relative h-[146px] w-[520px] select-none bg-[#151822]">
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerUp={handleCanvasPointerUp}
        onPointerLeave={handleCanvasPointerUp}
        aria-label="Cat Runner game canvas — press Space or click to jump, Down arrow to prowl"
        className="block h-[146px] w-[520px] cursor-pointer touch-none"
      />
    </div>
  );
};
