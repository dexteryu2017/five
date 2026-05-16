
import { useState, useCallback, useEffect, useRef } from 'react';
import { GameState, Player, Move, Cell, GameMode, DifficultyTarget } from '../types';
import { createEmptyBoard, checkWinner, getBestMove, BOARD_SIZE } from '../logic/gameLogic';

const MAX_UNDO = 3;

export function useGomoku() {
  const [state, setState] = useState<GameState>({
    board: createEmptyBoard(),
    currentPlayer: 'BLACK',
    winner: null,
    history: [],
    mode: 'PvE',
    difficulty: 'MEDIUM',
    undoCount: 0,
  });

  const aiThinkingRef = useRef(false);

  const resetGame = useCallback((mode?: GameMode, difficulty?: DifficultyTarget) => {
    setState(prev => ({
      ...prev,
      board: createEmptyBoard(),
      currentPlayer: 'BLACK',
      winner: null,
      history: [],
      undoCount: 0,
      mode: mode || prev.mode,
      difficulty: difficulty || prev.difficulty,
    }));
    aiThinkingRef.current = false;
  }, []);

  const makeMove = useCallback((row: number, col: number) => {
    setState(prev => {
      if (prev.winner || prev.board[row][col] !== null) return prev;

      const newBoard = prev.board.map(r => [...r]);
      newBoard[row][col] = prev.currentPlayer;
      
      const winner = checkWinner(newBoard, row, col);
      const newHistory = [...prev.history, { row, col, player: prev.currentPlayer }];
      const nextPlayer = prev.currentPlayer === 'BLACK' ? 'WHITE' : 'BLACK';

      return {
        ...prev,
        board: newBoard,
        history: newHistory,
        currentPlayer: nextPlayer,
        winner: winner,
      };
    });
  }, []);

  const undo = useCallback(() => {
    setState(prev => {
      if (prev.winner || prev.history.length === 0 || prev.undoCount >= MAX_UNDO) return prev;
      
      // In PvE mode, we undo 2 moves (AI + User)
      const stepsToUndo = prev.mode === 'PvE' ? 2 : 1;
      const newHistory = prev.history.slice(0, -stepsToUndo);
      const newBoard = createEmptyBoard();
      
      newHistory.forEach(move => {
        newBoard[move.row][move.col] = move.player;
      });

      const nextPlayer = newHistory.length % 2 === 0 ? 'BLACK' : 'WHITE';

      return {
        ...prev,
        board: newBoard,
        history: newHistory,
        currentPlayer: nextPlayer,
        undoCount: prev.undoCount + 1,
      };
    });
  }, []);

  // AI Turn Logic
  useEffect(() => {
    if (state.mode === 'PvE' && state.currentPlayer === 'WHITE' && !state.winner && !aiThinkingRef.current) {
      aiThinkingRef.current = true;
      
      // Artificial delay for realism
      const timer = setTimeout(() => {
        const { row, col } = getBestMove(state.board, 'WHITE', state.difficulty);
        makeMove(row, col);
        aiThinkingRef.current = false;
      }, 600);

      return () => clearTimeout(timer);
    }
  }, [state.mode, state.currentPlayer, state.winner, state.board, state.difficulty, makeMove]);

  return {
    state,
    makeMove,
    resetGame,
    undo,
    MAX_UNDO,
  };
}
