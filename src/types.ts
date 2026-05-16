
export type Player = 'BLACK' | 'WHITE';
export type Cell = Player | null;
export type GameMode = 'PvP' | 'PvE';
export type DifficultyTarget = 'BASIC' | 'MEDIUM' | 'HARD';

export interface Move {
  row: number;
  col: number;
  player: Player;
}

export interface GameState {
  board: Cell[][];
  currentPlayer: Player;
  winner: Player | 'DRAW' | null;
  history: Move[];
  mode: GameMode;
  difficulty: DifficultyTarget;
  undoCount: number;
}

export type Language = 'en' | 'zh';

export interface Translation {
  title: string;
  pvp: string;
  pve: string;
  restart: string;
  undo: string;
  undoLeft: string;
  blackTurn: string;
  whiteTurn: string;
  playerTurn: string;
  aiTurn: string;
  win: string;
  draw: string;
  difficulty: string;
  basic: string;
  medium: string;
  hard: string;
  stats: string;
  blackWins: string;
  whiteWins: string;
  aiWins: string;
  playerWins: string;
  lastMove: string;
}
