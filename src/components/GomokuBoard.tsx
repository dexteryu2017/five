
import { motion } from 'motion/react';
import { Cell, Player, Move } from '../types';
import { BOARD_SIZE } from '../logic/gameLogic';

interface BoardProps {
  board: Cell[][];
  onCellClick: (row: number, col: number) => void;
  lastMove: Move | null;
  winner: Player | 'DRAW' | null;
}

export const GomokuBoard: React.FC<BoardProps> = ({ board, onCellClick, lastMove, winner }) => {
  return (
    <div className="relative aspect-square w-full max-w-[600px] bg-[#d4a373] shadow-[inset_0_0_40px_rgba(0,0,0,0.3)] rounded-sm touch-none overflow-hidden mx-auto">
      {/* Board Texture / Grid Lines */}
      <svg viewBox={`0 0 ${BOARD_SIZE} ${BOARD_SIZE}`} className="absolute inset-0 pointer-events-none">
        {/* Draw lines manually for better control */}
        {Array.from({ length: BOARD_SIZE }).map((_, i) => (
          <React.Fragment key={i}>
            {/* Horizontal */}
            <line 
                x1="0.5" y1={i + 0.5} 
                x2={BOARD_SIZE - 0.5} y2={i + 0.5} 
                stroke="#2d2419" strokeWidth="0.02" 
                className="opacity-40"
            />
            {/* Vertical */}
            <line 
                x1={i + 0.5} y1="0.5" 
                x2={i + 0.5} y2={BOARD_SIZE - 0.5} 
                stroke="#2d2419" strokeWidth="0.02" 
                className="opacity-40"
            />
          </React.Fragment>
        ))}

        {/* Star Points (Tradition: 15x15 standard positions) */}
        {[
          [3, 3], [3, 11], [7, 7], [11, 3], [11, 11]
        ].map(([r, c]) => (
          <circle key={`${r}-${c}`} cx={c + 0.5} cy={r + 0.5} r="0.08" fill="#2d2419" className="opacity-80" />
        ))}
      </svg>

      {/* Interactive Layer */}
      <div className="absolute inset-0 grid grid-cols-15 grid-rows-15">
        {board.map((rowArr, rowIndex) =>
          rowArr.map((cell, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              className="relative cursor-pointer group flex items-center justify-center p-[10%]"
              onClick={() => !winner && onCellClick(rowIndex, colIndex)}
            >
              {/* Invisible touch target (larger area) */}
              <div className="absolute inset-0 z-10" />

              {/* Ghost Piece on Hover */}
              {!cell && !winner && (
                <div className="w-[85%] h-[85%] rounded-full bg-black/5 hidden group-hover:block transition-all border border-black/5" />
              )}

              {/* Piece */}
              {cell && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  className={`
                    w-[85%] h-[85%] rounded-full z-20 relative
                    ${cell === 'BLACK' 
                      ? 'bg-gradient-to-br from-[#333] via-[#111] to-[#000] shadow-[0_4px_8px_rgba(0,0,0,0.6)] border-t border-white/10' 
                      : 'bg-gradient-to-br from-[#fff] via-[#f9f9f9] to-[#ddd] shadow-[0_4px_8px_rgba(0,0,0,0.3)] border-b border-black/10'}
                  `}
                >
                    {/* Last Move Indicator */}
                    {lastMove?.row === rowIndex && lastMove?.col === colIndex && (
                        <div className={`absolute inset-0 flex items-center justify-center`}>
                           <div className={`w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]`} />
                        </div>
                    )}
                </motion.div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// Help React understand the SVG React.Fragment usage if it's missing types, but it's fine usually.
import React from 'react';
