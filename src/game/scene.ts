import Phaser from "phaser";
import { gameConfig } from "./config";
import { paint } from "./draw";
import { cameraTop, createRun, stepRun } from "./model";
import { loadGame, noteBest, noteEnd, saveGame } from "./save";
import type { RunState, SaveState } from "./types";
import { hideResult, mountHud, paintHud, showResult } from "../ui/hud";
import { getSteer } from "../ui/input";

export class PlayScene extends Phaser.Scene {
  private state: RunState = createRun(gameConfig);
  private save: SaveState = loadGame();
  private gfx: Phaser.GameObjects.Graphics | null = null;
  private pointerDir = 0;
  private ended = false;
  private scored = 0;
  private wired = false;

  constructor() {
    super("play");
  }

  create(): void {
    this.gfx = this.add.graphics();
    this.cameras.main.setBackgroundColor("#8ecae6");
    this.reset();
    this.wire();
    hideResult();
    paintHud(this.state, this.save);
  }

  restart(): void {
    this.reset();
    hideResult();
  }

  update(time: number, delta: number): void {
    void time;
    const dir = combine(getSteer(), this.pointerDir);
    stepRun(this.state, gameConfig, this.state.over ? 0 : dir, delta / 1000);
    this.cameras.main.scrollY = cameraTop(this.state.y, gameConfig.viewH);
    const gfx = this.gfx;
    if (!gfx) {
      return;
    }
    gfx.x = this.state.shake > 0 ? Math.sin(this.state.time * 42) * 6 : 0;
    gfx.clear();
    paint(gfx, this.state, gameConfig);
    if (this.state.score > this.scored) {
      this.scored = this.state.score;
      noteBest(this.save, this.state.score);
    }
    paintHud(this.state, this.save);
    if (this.state.over && !this.ended) {
      this.ended = true;
      noteEnd(this.save, this.state.score);
      showResult(this.state, this.save);
    }
  }

  private reset(): void {
    this.state = createRun(gameConfig);
    this.ended = false;
    this.scored = 0;
    this.pointerDir = 0;
  }

  private wire(): void {
    if (this.wired) {
      return;
    }
    this.wired = true;
    this.save = loadGame();
    mountHud(() => {
      this.restart();
    });
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      this.pointerDir = pointer.x < gameConfig.worldW * 0.5 ? -1 : 1;
    });
    this.input.on("pointerup", () => {
      this.pointerDir = 0;
    });
    this.input.on("pointerupoutside", () => {
      this.pointerDir = 0;
    });
    const persist = (): void => {
      saveGame(this.save);
    };
    window.addEventListener("pagehide", persist);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        persist();
      }
    });
  }
}

function combine(a: number, b: number): number {
  const sum = a + b;
  if (sum < -1) {
    return -1;
  }
  if (sum > 1) {
    return 1;
  }
  return sum;
}
