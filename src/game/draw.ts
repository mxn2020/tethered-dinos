import type Phaser from "phaser";
import type { GameConfig } from "./config";
import { gapEdges } from "./geom";
import { cameraTop } from "./model";
import type { Gate, RunState } from "./types";

export function paint(
  g: Phaser.GameObjects.Graphics,
  state: RunState,
  cfg: GameConfig,
): void {
  const top = cameraTop(state.y, cfg.viewH) - 48;
  sky(g, cfg, top);
  clouds(g, cfg, top);
  for (const gate of state.gates) {
    walls(g, cfg, gate);
  }
  const half = cfg.rope * 0.5;
  const bob = Math.sin(state.time * 7) * 2;
  const y = state.y + bob;
  const ax = state.x - half;
  const bx = state.x + half;
  rope(g, ax, bx, y);
  const hurt = state.invuln > 0;
  const leftColor = hurt ? 0xb61537 : 0x3fbf86;
  const rightColor = hurt ? 0xb61537 : 0xe07a3d;
  oneDino(g, ax, y, -1, leftColor);
  oneDino(g, bx, y, 1, rightColor);
}

function sky(g: Phaser.GameObjects.Graphics, cfg: GameConfig, top: number): void {
  g.fillStyle(0x8ecae6, 1);
  g.fillRect(-30, top, cfg.worldW + 60, cfg.viewH + 120);
  g.fillStyle(0x1b4332, 1);
  g.fillRect(-30, top, 16, cfg.viewH + 120);
  g.fillRect(cfg.worldW + 14, top, 16, cfg.viewH + 120);
}

function clouds(g: Phaser.GameObjects.Graphics, cfg: GameConfig, top: number): void {
  g.fillStyle(0xffffff, 0.72);
  const start = Math.floor(top / 220) * 220;
  const end = top + cfg.viewH + 140;
  for (let y = start; y < end; y += 220) {
    const lane = Math.abs(Math.floor(y / 220));
    const x = 70 + (lane % 4) * 70;
    g.fillCircle(x, y, 16);
    g.fillCircle(x + 20, y + 4, 12);
    g.fillCircle(x - 18, y + 6, 11);
  }
}

function walls(g: Phaser.GameObjects.Graphics, cfg: GameConfig, gate: Gate): void {
  const edges = gapEdges(gate.x, gate.gap);
  const top = gate.y - cfg.postH * 0.5;
  const color = wallColor(gate);
  const open = edges.right - edges.left;
  g.fillStyle(0xd8f3dc, 0.55);
  g.fillRect(edges.left, gate.y - 8, open, 16);
  g.fillStyle(color, 1);
  g.fillRect(0, top, edges.left, cfg.postH);
  g.fillRect(edges.right, top, cfg.worldW - edges.right, cfg.postH);
  g.fillStyle(0x5c3a21, 1);
  g.fillRect(edges.left - 10, top, 10, cfg.postH);
  g.fillRect(edges.right, top, 10, cfg.postH);
  g.fillStyle(0xf2d16b, 1);
  g.fillTriangle(edges.left - 4, top, edges.left - 4, top + 16, edges.left - 22, top + 8);
  g.fillTriangle(edges.right + 4, top, edges.right + 4, top + 16, edges.right + 22, top + 8);
}

function wallColor(gate: Gate): number {
  if (gate.touched) {
    return 0xb61537;
  }
  if (gate.resolved && gate.clean) {
    return 0x2d6a4f;
  }
  return 0xc08552;
}

function rope(g: Phaser.GameObjects.Graphics, ax: number, bx: number, y: number): void {
  g.lineStyle(4, 0x6b3f1f, 1);
  g.beginPath();
  g.moveTo(ax, y);
  for (let i = 1; i <= 8; i += 1) {
    const t = i / 8;
    const lx = ax + (bx - ax) * t;
    const ly = y + Math.sin(Math.PI * t) * 8;
    g.lineTo(lx, ly);
  }
  g.strokePath();
  g.fillStyle(0x6b3f1f, 1);
  g.fillCircle(ax, y, 3);
  g.fillCircle(bx, y, 3);
}

function oneDino(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  face: number,
  color: number,
): void {
  g.fillStyle(color, 1);
  g.fillEllipse(x, y + 1, 22, 14);
  g.fillCircle(x + face * 7, y - 4, 6);
  g.fillTriangle(x - face * 6, y, x - face * 13, y - 4, x - face * 12, y + 4);
  g.fillStyle(0xffffff, 1);
  g.fillCircle(x + face * 9, y - 5, 2.2);
  g.fillStyle(0x121a2b, 1);
  g.fillCircle(x + face * 9.6, y - 5, 1.1);
  g.fillRect(x - 6, y + 6, 4, 5);
  g.fillRect(x + 3, y + 6, 4, 5);
}
