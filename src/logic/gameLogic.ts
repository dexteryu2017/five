
import { Cell, Player, Move, DifficultyTarget } from '../types';

export const BOARD_SIZE = 15;

export function createEmptyBoard(): Cell[][] {
  return Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
}

export function checkWinner(board: Cell[][], row: number, col: number): Player | 'DRAW' | null {
  const player = board[row][col];
  if (!player) return null;

  const directions = [
    [0, 1],  // Horizontal
    [1, 0],  // Vertical
    [1, 1],  // Diagonal \
    [1, -1]  // Diagonal /
  ];

  for (const [dr, dc] of directions) {
    let count = 1;

    // Check one direction
    for (let i = 1; i < 5; i++) {
        const nr = row + dr * i;
        const nc = col + dc * i;
        if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && board[nr][nc] === player) {
            count++;
        } else {
            break;
        }
    }

    // Check opposite direction
    for (let i = 1; i < 5; i++) {
        const nr = row - dr * i;
        const nc = col - dc * i;
        if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && board[nr][nc] === player) {
            count++;
        } else {
            break;
        }
    }

    if (count >= 5) return player;
  }

  // Check for Draw
  const isFull = board.every(row => row.every(cell => cell !== null));
  if (isFull) return 'DRAW';

  return null;
}

// AI Scoring Constants
const SCORES = {
  FIVE: 1000000,
  LIVE_FOUR: 100000,
  DEAD_FOUR: 10000,
  LIVE_THREE: 1000,
  DEAD_THREE: 100,
  LIVE_TWO: 10,
  DEAD_TWO: 1,
};

function getScore(cells: Cell[], player: Player): number {
  const opponent = player === 'BLACK' ? 'WHITE' : 'BLACK';
  const line = cells.map(c => (c === player ? 'P' : c === opponent ? 'O' : 'E')).join('');

  if (line.includes('PPPPP')) return SCORES.FIVE;
  
  // Live Four: EPPPP E
  if (line.includes('EPPPPE')) return SCORES.LIVE_FOUR;
  
  // Dead Four: OPPPP E, EPPPP O, PPPPE, EPPPP
  if (line.includes('OPPPPE') || line.includes('EPPPPO') || line.startsWith('PPPPE') || line.endsWith('EPPPP')) return SCORES.DEAD_FOUR;

  // Live Three: EPPPE
  if (line.includes('EPPPE')) return SCORES.LIVE_THREE;

  // Dead Three
  if (line.includes('OPPPE') || line.includes('EPPPO')) return SCORES.DEAD_THREE;

  // Live Two
  if (line.includes('EPPE')) return SCORES.LIVE_TWO;

  return 0;
}

export function getBestMove(board: Cell[][], aiPlayer: Player, difficulty: DifficultyTarget): { row: number, col: number } {
  const opponent = aiPlayer === 'BLACK' ? 'WHITE' : 'BLACK';
  let bestScore = -Infinity;
  let bestMoves: { row: number, col: number }[] = [];

  // Scan board for available spots
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] !== null) continue;

      // Simple heuristic: distance to closest piece
      // Optimization: Only consider spots near existing pieces
      let hasNeighbor = false;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && board[nr][nc] !== null) {
            hasNeighbor = true;
            break;
          }
        }
        if (hasNeighbor) break;
      }
      
      // If board is empty, pick center
      if (board.every(row => row.every(cell => cell === null))) {
        return { row: Math.floor(BOARD_SIZE / 2), col: Math.floor(BOARD_SIZE / 2) };
      }

      if (!hasNeighbor) continue;

      const score = evaluateSpot(board, r, c, aiPlayer, opponent, difficulty);
      
      if (score > bestScore) {
        bestScore = score;
        bestMoves = [{ row: r, col: c }];
      } else if (score === bestScore) {
        bestMoves.push({ row: r, col: c });
      }
    }
  }

  // Pick a random move from the best ones for variety
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

function evaluateSpot(board: Cell[][], row: number, col: number, player: Player, opponent: Player, difficulty: DifficultyTarget): number {
  let score = 0;
  const directions = [
    [0, 1], [1, 0], [1, 1], [1, -1]
  ];

  for (const [dr, dc] of directions) {
    const line: Cell[] = [];
    for (let i = -4; i <= 4; i++) {
      const nr = row + dr * i;
      const nc = col + dc * i;
      if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
        if (i === 0) {
          line.push(player); // Simulate placing player's piece
        } else {
          line.push(board[nr][nc]);
        }
      }
    }
    
    // Attack score
    score += getScore(line, player);
    
    // Defense score (evaluate what opponent would get)
    const opponentLine = [...line];
    opponentLine[4] = opponent; // Simulate opponent placing there
    let defenseScore = getScore(opponentLine, opponent);
    
    // Scale defense based on difficulty
    if (difficulty === 'BASIC') {
      score += defenseScore * 0.5;
    } else if (difficulty === 'MEDIUM') {
      score += defenseScore * 0.8;
    } else {
      score += defenseScore * 1.2; // Aggressive blocking for HARD
    }
  }

  // Random factor for Basic difficulty to make it "messy"
  if (difficulty === 'BASIC') {
    score += Math.random() * 5;
  }

  return score;
}
