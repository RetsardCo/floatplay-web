import { describe, expect, it } from 'vitest';
import {
  createRunnerEngine,
  getCatHitbox,
  GROUND_Y,
  startOrRetryRunner,
  triggerJump,
  updateRunner,
} from '../runner/engine';

describe('Cat Runner Engine', () => {
  it('starts idle, leaps on trigger, and returns to ground under gravity', () => {
    const engine = createRunnerEngine();
    expect(engine.state).toBe('idle');
    expect(engine.jumpY).toBe(0);

    triggerJump(engine);
    expect(engine.state).toBe('playing');

    updateRunner(engine, 0.05);
    expect(engine.jumpY).toBeGreaterThan(15);

    for (let i = 0; i < 30; i++) {
      updateRunner(engine, 0.04);
    }
    expect(engine.jumpY).toBe(0);
    expect(engine.score).toBeGreaterThan(0);
  });

  it('shrinks hitbox height when crouching on ground', () => {
    const engine = createRunnerEngine();
    startOrRetryRunner(engine);
    const [, standTop, , standBottom] = getCatHitbox(engine);
    engine.duckHeld = true;
    const [, duckTop, , duckBottom] = getCatHitbox(engine);

    expect(standBottom).toBe(GROUND_Y - 2);
    expect(duckBottom).toBe(GROUND_Y - 2);
    expect(duckTop).toBeGreaterThan(standTop);
  });

  it('detects obstacle collision -> game over and resets on retry', () => {
    const engine = createRunnerEngine(0);
    startOrRetryRunner(engine);
    engine.obstacles = [{ x: 52, yBottom: GROUND_Y, w: 18, h: 26, kind: 'planter' }];
    const crashed = updateRunner(engine, 0.016);

    expect(crashed).toBe(true);
    expect(engine.state).toBe('gameover');

    startOrRetryRunner(engine);
    expect(engine.state).toBe('playing');
    expect(engine.score).toBe(0);
    expect(engine.obstacles).toHaveLength(0);
  });
});
