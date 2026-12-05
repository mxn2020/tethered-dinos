export const SAVE_VERSION = 1;

export interface SaveState {
  version: number;
  best: number;
  lastScore: number;
  runs: number;
}

export interface Gate {
  x: number;
  y: number;
  gap: number;
  resolved: boolean;
  touched: boolean;
  mid: boolean;
  clean: boolean;
}

export interface RunState {
  x: number;
  y: number;
  lives: number;
  score: number;
  invuln: number;
  over: boolean;
  gates: Gate[];
  nextY: number;
  spawned: number;
  time: number;
  shake: number;
}
