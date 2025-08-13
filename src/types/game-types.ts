import type { useGameSounds } from "@/hooks/use-game-sounds";

export interface Position {
  x: number;
  y: number;
}

export interface Player {
  x: number;
}

export interface Alien extends Position {
  type: number;
}

export interface Laser extends Position {
  type: 'player' | 'alien';
}

export interface Shield {
  x: number;
  y: number;
  grid: number[][];
}

export interface Explosion extends Position {
  time: number;
}

export type GameStatus = 'playing' | 'level-up' | 'game-over' | 'life-lost';

export interface GameState {
  player: Player;
  aliens: Alien[];
  alienDirection: 'left' | 'right';
  lasers: Laser[];
  shields: Shield[];
  explosions: Explosion[];
  time: number;
  score: number;
  shotsFired: number;
  shotsHit: number;
  isPlayerHit: boolean;
  playerHitTime: number;
  gameStatus: GameStatus;
}

export interface GameSettings {
    gameSpeedMultiplier: number;
    enemyFireRateMultiplier: number;
    enemyMovementPattern: string;
}

export interface GameProps {
  onScoreChange: (score: number) => void;
  onLifeChange: (lives: number) => void;
  onGameOver: (finalScore: number) => void;
  onPauseToggle: (isPaused: boolean) => void;
  onLevelUp: (currentLevel: number, livesRemaining: number, enemiesRemaining: number, accuracy: number) => void;
  isPaused: boolean;
  settings: GameSettings;
  level: number;
  lives: number;
}

export type Action =
  | { type: 'TICK', settings: GameSettings, lives: number, level: number, sounds: ReturnType<typeof useGameSounds> }
  | { type: 'MOVE_PLAYER', dx: number }
  | { type: 'SHOOT', settings: GameSettings, level: number, sounds: ReturnType<typeof useGameSounds> }
  | { type: 'RESET', level: number, settings: GameSettings, sounds: ReturnType<typeof useGameSounds> }
  | { type: 'RESET_LEVEL', level: number, settings: GameSettings, sounds: ReturnType<typeof useGameSounds> }
  | { type: 'RESET_PLAYER', level: number, settings: GameSettings, sounds: ReturnType<typeof useGameSounds> };
