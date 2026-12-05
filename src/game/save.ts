import { SAVE_VERSION, type SaveState } from "./types";

const KEY = "tethered-dinos";

export function emptySave(): SaveState {
  return {
    version: SAVE_VERSION,
    best: 0,
    lastScore: 0,
    runs: 0,
  };
}

export function loadGame(): SaveState {
  const found = read();
  if (!found) {
    return emptySave();
  }
  return found;
}

function read(): SaveState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return null;
    }
    const data = JSON.parse(raw) as Partial<SaveState>;
    return migrate(data);
  } catch {
    return null;
  }
}

export function migrate(data: Partial<SaveState>): SaveState | null {
  const best = data.best;
  const lastScore = data.lastScore;
  const runsRaw = data.runs;
  if (data.version !== SAVE_VERSION) {
    return null;
  }
  if (typeof best !== "number" || !Number.isFinite(best) || best < 0) {
    return null;
  }
  if (typeof lastScore !== "number" || !Number.isFinite(lastScore) || lastScore < 0) {
    return null;
  }
  let runs = 0;
  if (typeof runsRaw === "number" && Number.isFinite(runsRaw) && runsRaw >= 0) {
    runs = runsRaw;
  }
  return {
    version: SAVE_VERSION,
    best,
    lastScore,
    runs,
  };
}

export function saveGame(state: SaveState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    return;
  }
}

export function noteBest(save: SaveState, score: number): void {
  if (score <= save.best) {
    return;
  }
  save.best = score;
  saveGame(save);
}

export function noteEnd(save: SaveState, score: number): void {
  if (score > save.best) {
    save.best = score;
  }
  save.lastScore = score;
  save.runs += 1;
  saveGame(save);
}
