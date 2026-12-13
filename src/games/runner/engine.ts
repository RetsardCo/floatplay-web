import {
  BIRD_FRAME_1,
  BIRD_FRAME_2,
  BIRD_H,
  BIRD_PALETTE,
  BIRD_W,
  CAT_BLINK,
  CAT_BONK,
  CAT_DUCK_1,
  CAT_DUCK_2,
  CAT_H,
  CAT_IDLE,
  CAT_JUMP,
  CAT_PALETTE,
  CAT_RUN_1,
  CAT_RUN_2,
  CAT_W,
  CLOUD_PALETTE,
  CLOUD_SPRITE,
  CLOUD_W,
  DUCK_H,
  DUCK_W,
} from './sprites';

export const RUNNER_W = 520;
export const RUNNER_H = 180;
export const TITLEBAR_H = 34;
export const GROUND_Y = 148;
export const CAT_X = 44;

const GRAVITY = 2150;
const JUMP_VEL = 595;
const BASE_SPEED = 240;
const MAX_SPEED = 470;
const FIXED_DT = 1 / 120;

export type RunnerState = 'idle' | 'playing' | 'paused' | 'gameover';
export type ObstacleKind = 'chimney' | 'planter' | 'ac' | 'combo' | 'bird';

export interface Obstacle {
  x: number;
  yBottom: number;
  w: number;
  h: number;
  kind: ObstacleKind;
}

interface Cloud {
  x: number;
  y: number;
  scale: number;
  speedMul: number;
}

interface Building {
  x: number;
  w: number;
  h: number;
  litWindow: boolean;
}

interface MortarTick {
  x: number;
  y: number;
  w: number;
}

export interface RunnerEngine {
  state: RunnerState;
  jumpY: number;
  vy: number;
  jumpHeld: boolean;
  duckHeld: boolean;
  jumpBuffer: number;
  speed: number;
  distance: number;
  score: number;
  highScore: number;
  runTimer: number;
  idleTimer: number;
  duskBlend: number;
  spawnGap: number;
  accum: number;
  newBest: boolean;
  obstacles: Obstacle[];
  clouds: Cloud[];
  farSkyline: Building[];
  nearSkyline: Building[];
  mortarTicks: MortarTick[];
  rngState: number;
}

function nextRand(engine: RunnerEngine): number {
  // Deterministic xorshift32 for reproducible testing + smooth gameplay
  let x = engine.rngState || 0x9e3779b9;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  engine.rngState = x >>> 0;
  return engine.rngState / 0x100000000;
}

function randRange(engine: RunnerEngine, min: number, max: number): number {
  return min + nextRand(engine) * (max - min);
}

export function createRunnerEngine(highScore = 0, seed = 0x51a7c3d1): RunnerEngine {
  return {
    state: 'idle',
    jumpY: 0,
    vy: 0,
    jumpHeld: false,
    duckHeld: false,
    jumpBuffer: 0,
    speed: BASE_SPEED,
    distance: 0,
    score: 0,
    highScore,
    runTimer: 0,
    idleTimer: 0,
    duskBlend: 0,
    spawnGap: 175,
    accum: 0,
    newBest: false,
    rngState: seed >>> 0,
    obstacles: [{ x: 364, yBottom: GROUND_Y, w: 18, h: 26, kind: 'planter' }],
    clouds: [
      { x: 118, y: 60, scale: 2, speedMul: 0.09 },
      { x: 278, y: 48, scale: 2, speedMul: 0.06 },
      { x: 410, y: 68, scale: 2, speedMul: 0.11 },
    ],
    farSkyline: [
      { x: 8, w: 54, h: 42, litWindow: false },
      { x: 66, w: 48, h: 56, litWindow: false },
      { x: 120, w: 62, h: 36, litWindow: false },
      { x: 188, w: 46, h: 62, litWindow: false },
      { x: 240, w: 58, h: 46, litWindow: false },
      { x: 304, w: 52, h: 52, litWindow: false },
      { x: 362, w: 64, h: 38, litWindow: false },
      { x: 432, w: 48, h: 58, litWindow: false },
      { x: 486, w: 56, h: 44, litWindow: false },
    ],
    nearSkyline: [
      { x: 14, w: 66, h: 28, litWindow: true },
      { x: 92, w: 58, h: 38, litWindow: false },
      { x: 164, w: 72, h: 24, litWindow: true },
      { x: 250, w: 60, h: 34, litWindow: false },
      { x: 324, w: 74, h: 30, litWindow: true },
      { x: 412, w: 62, h: 40, litWindow: false },
      { x: 486, w: 64, h: 26, litWindow: true },
    ],
    mortarTicks: [
      { x: 36, y: 158, w: 6 },
      { x: 112, y: 164, w: 8 },
      { x: 192, y: 157, w: 5 },
      { x: 266, y: 166, w: 7 },
      { x: 342, y: 159, w: 6 },
      { x: 418, y: 163, w: 8 },
      { x: 486, y: 158, w: 5 },
    ],
  };
}

export function startOrRetryRunner(engine: RunnerEngine): void {
  engine.state = 'playing';
  engine.jumpY = 0;
  engine.vy = 0;
  engine.jumpBuffer = 0;
  engine.speed = BASE_SPEED;
  engine.distance = 0;
  engine.score = 0;
  engine.runTimer = 0;
  engine.duskBlend = 0;
  engine.spawnGap = 200;
  engine.accum = 0;
  engine.newBest = false;
  engine.obstacles = [];
}

export function triggerJump(engine: RunnerEngine): 'jumped' | 'resumed' | 'started' | 'buffered' {
  engine.jumpHeld = true;
  if (engine.state === 'idle') {
    startOrRetryRunner(engine);
    engine.vy = JUMP_VEL;
    return 'started';
  }
  if (engine.state === 'playing') {
    if (engine.jumpY <= 0.5) {
      engine.vy = JUMP_VEL;
      engine.jumpBuffer = 0;
      return 'jumped';
    }
    engine.jumpBuffer = 0.1;
    return 'buffered';
  }
  if (engine.state === 'paused') {
    engine.state = 'playing';
    return 'resumed';
  }
  startOrRetryRunner(engine);
  return 'started';
}

export function releaseJump(engine: RunnerEngine): void {
  engine.jumpHeld = false;
  if (engine.state === 'playing' && engine.vy > 180) {
    engine.vy *= 0.52;
  }
}

export function togglePauseRunner(engine: RunnerEngine): void {
  if (engine.state === 'playing') engine.state = 'paused';
  else if (engine.state === 'paused') engine.state = 'playing';
}

export function getCatHitbox(engine: RunnerEngine): [number, number, number, number] {
  const isDucking = engine.duckHeld && engine.jumpY <= 0.5 && engine.state === 'playing';
  if (isDucking) {
    return [CAT_X + 10, GROUND_Y - 17, CAT_X + 42, GROUND_Y - 2];
  }
  const bottom = GROUND_Y - engine.jumpY;
  return [CAT_X + 12, bottom - 26, CAT_X + 34, bottom - 2];
}

export function checkCollision(engine: RunnerEngine): boolean {
  const [dx0, dy0, dx1, dy1] = getCatHitbox(engine);
  for (const ob of engine.obstacles) {
    const ox0 = ob.x + 2.5;
    const oy0 = ob.yBottom - ob.h + 2.5;
    const ox1 = ob.x + ob.w - 2.5;
    const oy1 = ob.yBottom;
    if (dx0 < ox1 && dx1 > ox0 && dy0 < oy1 && dy1 > oy0) {
      return true;
    }
  }
  return false;
}

function spawnObstacle(engine: RunnerEngine): void {
  const allowBird = engine.score >= 400;
  const roll = Math.floor(nextRand(engine) * (allowBird ? 10 : 8));
  let obs: Obstacle;
  if (roll <= 1) {
    obs = { x: RUNNER_W + 12, yBottom: GROUND_Y, w: 18, h: 24, kind: 'planter' };
  } else if (roll <= 3) {
    obs = { x: RUNNER_W + 12, yBottom: GROUND_Y, w: 16, h: 30, kind: 'chimney' };
  } else if (roll <= 5) {
    obs = { x: RUNNER_W + 12, yBottom: GROUND_Y, w: 26, h: 22, kind: 'ac' };
  } else if (roll <= 7) {
    obs = { x: RUNNER_W + 12, yBottom: GROUND_Y, w: 36, h: 26, kind: 'combo' };
  } else {
    const laneRoll = Math.floor(nextRand(engine) * 3);
    const lane = laneRoll === 0 ? GROUND_Y - 4 : laneRoll === 1 ? GROUND_Y - 26 : GROUND_Y - 44;
    obs = {
      x: RUNNER_W + 12,
      yBottom: lane,
      w: BIRD_W * 2,
      h: (BIRD_H - 3) * 2,
      kind: 'bird',
    };
  }
  engine.obstacles.push(obs);
  const minGap = 160 + (engine.speed - BASE_SPEED) * 0.38;
  engine.spawnGap = randRange(engine, minGap, minGap + 145);
}

export function stepRunnerFixed(engine: RunnerEngine, dt: number): boolean {
  if (engine.state === 'idle') {
    engine.idleTimer = (engine.idleTimer + dt) % 2.8;
    return false;
  }
  if (engine.state !== 'playing') {
    return false;
  }

  engine.runTimer += dt;
  if (engine.jumpBuffer > 0) {
    engine.jumpBuffer = Math.max(0, engine.jumpBuffer - dt);
  }

  if (engine.jumpY > 0 || engine.vy > 0) {
    const gMul = engine.duckHeld ? 2.6 : 1.0;
    engine.vy -= GRAVITY * gMul * dt;
    engine.jumpY += engine.vy * dt;
    if (engine.jumpY <= 0) {
      engine.jumpY = 0;
      engine.vy = 0;
      if (engine.jumpBuffer > 0) {
        engine.vy = JUMP_VEL;
        engine.jumpBuffer = 0;
      }
    }
  } else if (engine.jumpBuffer > 0) {
    engine.vy = JUMP_VEL;
    engine.jumpBuffer = 0;
  }

  engine.speed = Math.min(MAX_SPEED, BASE_SPEED + engine.score * 0.16);
  engine.distance += engine.speed * dt;
  const newScore = Math.floor(engine.distance * 0.036);
  if (newScore > engine.score) {
    engine.score = newScore;
    if (engine.score > engine.highScore) {
      engine.highScore = engine.score;
      engine.newBest = true;
    }
  }

  const cycle = engine.score % 700;
  const targetDusk = cycle >= 460 && engine.score >= 460 ? 1 : 0;
  const blendStep = dt * 1.1;
  if (engine.duskBlend < targetDusk) {
    engine.duskBlend = Math.min(1, engine.duskBlend + blendStep);
  } else if (engine.duskBlend > targetDusk) {
    engine.duskBlend = Math.max(0, engine.duskBlend - blendStep);
  }

  for (const cloud of engine.clouds) {
    cloud.x -= engine.speed * cloud.speedMul * dt;
    if (cloud.x + CLOUD_W * cloud.scale < -10) {
      cloud.x = RUNNER_W + randRange(engine, 16, 75);
      cloud.y = randRange(engine, 44, 82);
    }
  }

  const farSpeed = engine.speed * 0.12 * dt;
  for (const b of engine.farSkyline) {
    b.x -= farSpeed;
    if (b.x + b.w < -4) b.x += 552;
  }
  const nearSpeed = engine.speed * 0.24 * dt;
  for (const b of engine.nearSkyline) {
    b.x -= nearSpeed;
    if (b.x + b.w < -4) b.x += 564;
  }

  for (const tick of engine.mortarTicks) {
    tick.x -= engine.speed * dt;
    if (tick.x + tick.w < 0) {
      tick.x = RUNNER_W + randRange(engine, 4, 48);
      tick.y = randRange(engine, GROUND_Y + 6, RUNNER_H - 10);
    }
  }

  for (const ob of engine.obstacles) {
    const obSpeed = ob.kind === 'bird' ? engine.speed * 1.12 : engine.speed;
    ob.x -= obSpeed * dt;
  }
  engine.obstacles = engine.obstacles.filter((ob) => ob.x + ob.w > -24);

  let rightEdge = 0;
  for (const ob of engine.obstacles) {
    if (ob.x + ob.w > rightEdge) rightEdge = ob.x + ob.w;
  }
  if (engine.obstacles.length === 0 || RUNNER_W - rightEdge >= engine.spawnGap) {
    spawnObstacle(engine);
  }

  if (checkCollision(engine)) {
    engine.state = 'gameover';
    if (engine.score >= engine.highScore) {
      engine.highScore = engine.score;
    }
    return true;
  }
  return false;
}

export function updateRunner(engine: RunnerEngine, dtSec: number): boolean {
  const clamped = Math.min(dtSec, 0.05);
  engine.accum += clamped;
  let crashed = false;
  while (engine.accum >= FIXED_DT) {
    if (stepRunnerFixed(engine, FIXED_DT)) crashed = true;
    engine.accum -= FIXED_DT;
  }
  return crashed;
}

function lerpRgb(hexA: number, hexB: number, t: number): string {
  const ar = (hexA >> 16) & 0xff;
  const ag = (hexA >> 8) & 0xff;
  const ab = hexA & 0xff;
  const br = (hexB >> 16) & 0xff;
  const bg = (hexB >> 8) & 0xff;
  const bb = hexB & 0xff;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const b = Math.round(ab + (bb - ab) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

function fillRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawChimney(
  ctx: CanvasRenderingContext2D,
  x: number,
  yBottom: number,
  w: number,
  h: number,
  dusk: number,
): void {
  const y = yBottom - h;
  ctx.fillStyle = lerpRgb(0xb85d43, 0xc6684c, dusk);
  ctx.fillRect(x + 1, y + 4, w - 2, h - 4);
  ctx.fillStyle = lerpRgb(0x934630, 0x9e4d36, dusk);
  ctx.fillRect(x + w - 4, y + 4, 3, h - 4);
  ctx.fillStyle = '#D87C5E';
  ctx.fillRect(x + 3, y + 10, 5, 2);
  ctx.fillRect(x + 6, y + 18, 5, 2);
  ctx.fillStyle = lerpRgb(0x49526d, 0x5b5876, dusk);
  ctx.fillRect(x, y, w, 4);
  ctx.fillStyle = '#6E7A9C';
  ctx.fillRect(x, y, w, 1.2);
  ctx.fillStyle = 'rgba(152, 164, 194, 0.43)';
  ctx.fillRect(x + w * 0.45, y - 5, 3, 3);
  ctx.fillStyle = 'rgba(152, 164, 194, 0.27)';
  ctx.fillRect(x + w * 0.3, y - 10, 4, 3);
}

function drawPlanter(
  ctx: CanvasRenderingContext2D,
  x: number,
  yBottom: number,
  w: number,
  h: number,
): void {
  const potH = Math.round(h * 0.56);
  const potY = yBottom - potH;
  ctx.fillStyle = '#B96345';
  ctx.fillRect(x + 2, potY + 3, w - 4, potH - 3);
  ctx.fillStyle = '#8F4831';
  ctx.fillRect(x + w - 4.5, potY + 3, 2.5, potH - 3);
  ctx.fillStyle = '#CF7858';
  ctx.fillRect(x, potY, w, 3.5);

  const topY = yBottom - h;
  const cx = x + w * 0.5;
  ctx.fillStyle = '#24B48A';
  fillRoundedRect(ctx, cx - 4.5, topY + 1, 9, h - potH + 1, 3.5);
  ctx.fill();
  ctx.fillStyle = '#2CE5C5';
  fillRoundedRect(ctx, cx - 2, topY, 4, 4, 1.5);
  ctx.fill();
  ctx.fillStyle = '#1E9C77';
  ctx.fillRect(cx - 7, topY + 4, 3, 6);
  ctx.fillStyle = '#24B48A';
  ctx.fillRect(cx + 4, topY + 5, 3, 5);
}

function drawAcUnit(
  ctx: CanvasRenderingContext2D,
  x: number,
  yBottom: number,
  w: number,
  h: number,
): void {
  const y = yBottom - h;
  ctx.fillStyle = '#47546E';
  fillRoundedRect(ctx, x, y, w, h, 2.5);
  ctx.fill();
  ctx.fillStyle = '#647494';
  ctx.fillRect(x + 1, y + 1, w - 2, 2);
  ctx.fillStyle = '#1C2230';
  ctx.beginPath();
  ctx.arc(x + 9.5, y + h * 0.52, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#374259';
  ctx.fillRect(x + 5, y + h * 0.52 - 0.8, 9, 1.6);
  ctx.fillRect(x + 8.7, y + h * 0.52 - 4.5, 1.6, 9);
  ctx.fillStyle = '#262E40';
  ctx.fillRect(x + 18, y + 7, 5.5, 1.5);
  ctx.fillRect(x + 18, y + 10.5, 5.5, 1.5);
  ctx.fillRect(x + 18, y + 14, 5.5, 1.5);
  ctx.fillStyle = '#2CE5C5';
  ctx.fillRect(x + w - 4, y + 4, 2, 2);
}

function blitCharSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  rows: string[],
): void {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r]!;
    for (let c = 0; c < row.length; c++) {
      const ch = row[c]!;
      const col = CAT_PALETTE[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
    }
  }
}

function blitNumSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  palette: Record<number, string>,
  rows: number[][],
): void {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r]!;
    for (let c = 0; c < row.length; c++) {
      const idx = row[c]!;
      const col = palette[idx];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
    }
  }
}

export function renderRunnerScene(
  ctx: CanvasRenderingContext2D,
  engine: RunnerEngine,
  viewportHeight = RUNNER_H,
): void {
  const sky = lerpRgb(0x151822, 0x22192a, engine.duskBlend);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, RUNNER_W, viewportHeight);

  const horizon = lerpRgb(0x1a2030, 0x332238, engine.duskBlend);
  ctx.save();
  ctx.globalAlpha = 120 / 255;
  ctx.fillStyle = horizon;
  ctx.fillRect(0, GROUND_Y - TITLEBAR_H - 38, RUNNER_W, 38);
  ctx.restore();

  // Offset y by -TITLEBAR_H because React draws the shared 34px FloatPlay titlebar above the canvas
  const offY = -TITLEBAR_H;

  const stars: Array<[number, number, number]> = [
    [84, 46, 145],
    [158, 56, 95],
    [226, 42, 165],
    [308, 52, 110],
    [388, 45, 150],
    [488, 62, 120],
  ];
  for (const [sx, sy, alpha] of stars) {
    ctx.fillStyle = `rgba(214, 228, 255, ${alpha / 255})`;
    ctx.fillRect(sx, sy + offY, 1.8, 1.8);
  }

  // Crescent moon
  const moonCol = lerpRgb(0xdfebff, 0xffd28a, engine.duskBlend);
  ctx.save();
  ctx.globalAlpha = 210 / 255;
  ctx.fillStyle = moonCol;
  ctx.beginPath();
  ctx.arc(464, 52 + offY, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.arc(468, 50 + offY, 6.5, 0, Math.PI * 2);
  ctx.fill();

  for (const c of engine.clouds) {
    blitNumSprite(ctx, c.x, c.y + offY, c.scale, CLOUD_PALETTE, CLOUD_SPRITE);
  }

  ctx.fillStyle = lerpRgb(0x1b2030, 0x281f34, engine.duskBlend);
  for (const b of engine.farSkyline) {
    ctx.fillRect(b.x, GROUND_Y - b.h + offY, b.w, b.h);
  }

  const nearCol = lerpRgb(0x21273a, 0x2f243c, engine.duskBlend);
  for (const b of engine.nearSkyline) {
    const top = GROUND_Y - b.h + offY;
    ctx.fillStyle = nearCol;
    ctx.fillRect(b.x, top, b.w, b.h);
    if (b.litWindow) {
      ctx.fillStyle = 'rgba(255, 159, 67, 0.45)';
      ctx.fillRect(b.x + 12, top + 8, 4, 5);
      ctx.fillStyle = 'rgba(255, 159, 67, 0.3)';
      ctx.fillRect(b.x + 22, top + 8, 4, 5);
    }
  }

  // Parapet ledge
  const parapetWall = lerpRgb(0x1e2333, 0x281e32, engine.duskBlend);
  const parapetRail = lerpRgb(0x374059, 0x483b58, engine.duskBlend);
  const parapetHighlight = lerpRgb(0x4b5778, 0x604e74, engine.duskBlend);
  ctx.fillStyle = parapetWall;
  ctx.fillRect(0, GROUND_Y + offY, RUNNER_W, RUNNER_H - GROUND_Y);
  ctx.fillStyle = parapetRail;
  ctx.fillRect(0, GROUND_Y + offY, RUNNER_W, 3);
  ctx.fillStyle = parapetHighlight;
  ctx.fillRect(0, GROUND_Y + offY, RUNNER_W, 1);
  ctx.fillStyle = parapetRail;
  for (const tick of engine.mortarTicks) {
    ctx.fillRect(tick.x, tick.y + offY, tick.w, 1.5);
  }

  // Obstacles
  for (const ob of engine.obstacles) {
    const oy = ob.yBottom + offY;
    if (ob.kind === 'chimney') {
      drawChimney(ctx, ob.x, oy, ob.w, ob.h, engine.duskBlend);
    } else if (ob.kind === 'planter') {
      drawPlanter(ctx, ob.x, oy, ob.w, ob.h);
    } else if (ob.kind === 'ac') {
      drawAcUnit(ctx, ob.x, oy, ob.w, ob.h);
    } else if (ob.kind === 'combo') {
      drawChimney(ctx, ob.x, oy, 16, ob.h, engine.duskBlend);
      drawPlanter(ctx, ob.x + 18, oy, 18, ob.h - 4);
    } else {
      const frame = Math.floor(engine.runTimer * 8) % 2 === 0 ? BIRD_FRAME_1 : BIRD_FRAME_2;
      const top = oy - (BIRD_H - 3) * 2;
      blitNumSprite(ctx, ob.x, top, 2, BIRD_PALETTE, frame);
    }
  }

  // Cat sprite
  const isDucking = engine.duckHeld && engine.jumpY <= 0.5 && engine.state === 'playing';
  const px = 2;
  if (isDucking) {
    const top = GROUND_Y + offY - (DUCK_H - 1) * px;
    const frame = Math.floor(engine.runTimer * 12) % 2 === 0 ? CAT_DUCK_1 : CAT_DUCK_2;
    blitCharSprite(ctx, CAT_X, top, px, frame);
  } else {
    const top = GROUND_Y + offY - engine.jumpY - (CAT_H - 1) * px;
    let sprite = CAT_IDLE;
    if (engine.state === 'idle') {
      sprite = engine.idleTimer > 2.62 ? CAT_BLINK : CAT_IDLE;
    } else if (engine.state === 'playing') {
      if (engine.jumpY > 0.5) sprite = CAT_JUMP;
      else sprite = Math.floor(engine.runTimer * 12) % 2 === 0 ? CAT_RUN_1 : CAT_RUN_2;
    } else if (engine.state === 'paused') {
      sprite = engine.jumpY > 0.5 ? CAT_JUMP : CAT_IDLE;
    } else {
      sprite = CAT_BONK;
    }
    blitCharSprite(ctx, CAT_X, top, px, sprite);
  }

  // Overlays inside scene
  if (engine.state === 'idle') {
    const pillW = 204;
    const pillH = 28;
    const px0 = (RUNNER_W - pillW) / 2;
    const py0 = 80 + offY;
    ctx.fillStyle = 'rgba(30, 34, 48, 0.91)';
    fillRoundedRect(ctx, px0, py0, pillW, pillH, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(44, 229, 197, 0.47)';
    ctx.lineWidth = 1;
    fillRoundedRect(ctx, px0, py0, pillW, pillH, 14);
    ctx.stroke();
    ctx.fillStyle = '#F0F3FA';
    ctx.font = '500 11.5px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Press Space or click to leap', RUNNER_W / 2, py0 + pillH / 2 + 0.5);
  } else if (engine.state === 'paused') {
    ctx.fillStyle = 'rgba(13, 15, 22, 0.59)';
    ctx.fillRect(0, 0, RUNNER_W, viewportHeight);
    const cw = 196;
    const ch = 46;
    const cx = (RUNNER_W - cw) / 2;
    const cy = 80 + offY;
    ctx.fillStyle = 'rgba(30, 34, 48, 0.96)';
    fillRoundedRect(ctx, cx, cy, cw, ch, 10);
    ctx.fill();
    ctx.strokeStyle = '#333B52';
    ctx.lineWidth = 1;
    fillRoundedRect(ctx, cx, cy, cw, ch, 10);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F0F3FA';
    ctx.font = '600 13px Inter, system-ui, sans-serif';
    ctx.fillText('Paused', RUNNER_W / 2, cy + 16);
    ctx.fillStyle = '#A8B4CD';
    ctx.font = '400 10.5px Inter, system-ui, sans-serif';
    ctx.fillText('Space or click to resume', RUNNER_W / 2, cy + 33);
  } else if (engine.state === 'gameover') {
    ctx.fillStyle = 'rgba(13, 15, 22, 0.59)';
    ctx.fillRect(0, 0, RUNNER_W, viewportHeight);
    const cw = 216;
    const ch = 52;
    const cx = (RUNNER_W - cw) / 2;
    const cy = 76 + offY;
    ctx.fillStyle = 'rgba(30, 34, 48, 0.96)';
    fillRoundedRect(ctx, cx, cy, cw, ch, 10);
    ctx.fill();
    ctx.strokeStyle = engine.newBest ? '#2CE5C5' : '#333B52';
    ctx.lineWidth = 1;
    fillRoundedRect(ctx, cx, cy, cw, ch, 10);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = engine.newBest ? '#2CE5C5' : '#F0F3FA';
    ctx.font = '600 12.5px Inter, system-ui, sans-serif';
    ctx.fillText(
      engine.newBest ? `New Best! ${engine.score}` : `Bonked · Score ${engine.score}`,
      RUNNER_W / 2,
      cy + 18,
    );
    ctx.fillStyle = '#A8B4CD';
    ctx.font = '400 10.5px Inter, system-ui, sans-serif';
    ctx.fillText('Space or click to retry', RUNNER_W / 2, cy + 36);
  }
}

export { CAT_W, CAT_H, DUCK_W, DUCK_H };
