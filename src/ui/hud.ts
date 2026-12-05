import { copy } from "../game/config";
import type { SaveState } from "../game/types";
import type { RunState } from "../game/types";
import { bindInput } from "./input";

let ready = false;

export function mountHud(onRestart: () => void): void {
  if (ready) {
    return;
  }
  ready = true;
  must("#hint").textContent = `${copy.title}. ${copy.hint}`;
  must("#left").textContent = copy.left;
  must("#right").textContent = copy.right;
  must("#restart").textContent = copy.restart;
  bindInput(onRestart);
}

export function paintHud(state: RunState, save: SaveState): void {
  const best = Math.max(save.best, state.score);
  must("#score").textContent = `${copy.score} ${state.score}`;
  must("#lives").textContent = `${copy.lives} ${state.lives}`;
  must("#best").textContent = `${copy.best} ${best}`;
  document.body.classList.toggle("flash", state.invuln > 0);
}

export function showResult(state: RunState, save: SaveState): void {
  const best = Math.max(save.best, state.score);
  must("#panel").hidden = false;
  must("#hint").hidden = true;
  must("#result-title").textContent = copy.over;
  must("#result-score").textContent = `${copy.result}: ${state.score} · ${copy.best} ${best}`;
}

export function hideResult(): void {
  must("#panel").hidden = true;
  must("#hint").hidden = false;
  document.body.classList.remove("flash");
}

function must(sel: string): HTMLElement {
  const node = document.querySelector(sel);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${sel}`);
  }
  return node;
}
