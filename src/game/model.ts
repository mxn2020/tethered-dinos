import type { GameConfig } from "./config";
import { circleHitsRect, gapEdges } from "./geom";
import type { Gate, RunState } from "./types";

export function createRun(cfg: GameConfig): RunState {
  return {
    x: cfg.worldW * 0.5,
    y: 0,
    lives: cfg.lives,
    score: 0,
    invuln: 0,
    over: false,
    gates: [],
    nextY: -cfg.firstGate,
    spawned: 0,
    time: 0,
    shake: 0,
  };
}

export function cameraTop(y: number, viewH: number): number {
  return y - viewH * 0.68;
}

export function stepRun(state: RunState, cfg: GameConfig, dir: number, dtIn: number): void {
  if (state.over) {
    return;
  }
  const dt = dtIn > 0.05 ? 0.05 : dtIn;
  if (dt <= 0) {
    return;
  }
  const speed = Math.min(cfg.speedCap, cfg.speed + state.score * cfg.speedUp);
  const limit = cfg.rope * 0.5 + cfg.dinoR + 8;
  const prevY = state.y;
  state.time += dt;
  state.invuln = Math.max(0, state.invuln - dt);
  state.shake = Math.max(0, state.shake - dt);
  state.y -= speed * dt;
  state.x += dir * cfg.steer * dt;
  if (state.x < limit) {
    state.x = limit;
  }
  if (state.x > cfg.worldW - limit) {
    state.x = cfg.worldW - limit;
  }
  spawn(state, cfg);
  scan(state, cfg, prevY);
  trim(state);
}

function spawn(state: RunState, cfg: GameConfig): void {
  if (cfg.spacing <= 0) {
    return;
  }
  const ahead = state.y - cfg.viewH - 80;
  while (state.nextY > ahead && state.gates.length < 24) {
    const index = state.spawned;
    state.spawned += 1;
    state.gates.push(makeGate(cfg, state.nextY, index));
    state.nextY -= cfg.spacing;
  }
}

function makeGate(cfg: GameConfig, y: number, index: number): Gate {
  const easy = index < 2;
  const span = cfg.gapMax - cfg.gapMin;
  const gap = easy ? cfg.gapMax : cfg.gapMin + Math.random() * span;
  const half = gap * 0.5;
  const minX = half + cfg.edge;
  const maxX = cfg.worldW - half - cfg.edge;
  let x = cfg.worldW * 0.5;
  if (!easy && maxX > minX) {
    x = minX + Math.random() * (maxX - minX);
  }
  return {
    x,
    y,
    gap,
    resolved: false,
    touched: false,
    mid: false,
    clean: false,
  };
}

function scan(state: RunState, cfg: GameConfig, prevY: number): void {
  for (const gate of state.gates) {
    if (gate.resolved || state.over) {
      continue;
    }
    const y1 = gate.y - cfg.postH * 0.5;
    const y2 = gate.y + cfg.postH * 0.5;
    const near = prevY >= y1 - cfg.dinoR && state.y <= y2 + cfg.dinoR;
    if (near && overlaps(state, cfg, gate)) {
      gate.touched = true;
      if (state.invuln <= 0) {
        hurt(state, cfg);
      }
    }
    if (prevY > gate.y && state.y <= gate.y) {
      gate.mid = true;
      gate.resolved = true;
      gate.clean = threaded(state, cfg, gate) && !gate.touched;
      if (gate.clean) {
        state.score += 1;
      }
    }
  }
}

function hurt(state: RunState, cfg: GameConfig): void {
  state.lives -= 1;
  state.invuln = cfg.invuln;
  state.shake = 0.28;
  if (state.lives <= 0) {
    state.lives = 0;
    state.over = true;
  }
}

function trim(state: RunState): void {
  const keep = state.y + 420;
  state.gates = state.gates.filter((gate) => gate.y < keep);
}

function dinoXs(state: RunState, cfg: GameConfig): [number, number] {
  const half = cfg.rope * 0.5;
  return [state.x - half, state.x + half];
}

function threaded(state: RunState, cfg: GameConfig, gate: Gate): boolean {
  const edges = gapEdges(gate.x, gate.gap);
  const [ax, bx] = dinoXs(state, cfg);
  return ax >= edges.left + cfg.dinoR && bx <= edges.right - cfg.dinoR;
}

function overlaps(state: RunState, cfg: GameConfig, gate: Gate): boolean {
  const edges = gapEdges(gate.x, gate.gap);
  const top = gate.y - cfg.postH * 0.5;
  const [ax, bx] = dinoXs(state, cfg);
  const rightW = cfg.worldW - edges.right;
  if (hitsDino(ax, state.y, cfg, edges.left, top, rightW)) {
    return true;
  }
  return hitsDino(bx, state.y, cfg, edges.left, top, rightW);
}

function hitsDino(
  px: number,
  py: number,
  cfg: GameConfig,
  leftW: number,
  top: number,
  rightW: number,
): boolean {
  if (circleHitsRect(px, py, cfg.dinoR, 0, top, leftW, cfg.postH)) {
    return true;
  }
  const rightX = cfg.worldW - rightW;
  return circleHitsRect(px, py, cfg.dinoR, rightX, top, rightW, cfg.postH);
}
