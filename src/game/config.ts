import game from "../../config/game.json";
import texts from "../../config/texts_en.json";

export interface GameConfig {
  worldW: number;
  viewH: number;
  lives: number;
  speed: number;
  speedUp: number;
  speedCap: number;
  steer: number;
  rope: number;
  dinoR: number;
  postH: number;
  gapMin: number;
  gapMax: number;
  spacing: number;
  invuln: number;
  firstGate: number;
  edge: number;
}

export interface Copy {
  title: string;
  hint: string;
  score: string;
  lives: string;
  best: string;
  over: string;
  result: string;
  restart: string;
  left: string;
  right: string;
}

export const gameConfig: GameConfig = game;
export const copy: Copy = texts;
