
import React from 'react';
import { Translation, GameMode, DifficultyTarget } from '../types';
import { RotateCcw, Undo2, Users, Monitor, Settings2 } from 'lucide-react';
import { motion } from 'motion/react';

interface GameControlsProps {
  t: Translation;
  mode: GameMode;
  difficulty: DifficultyTarget;
  undoCount: number;
  maxUndo: number;
  onReset: (mode?: GameMode, diff?: DifficultyTarget) => void;
  onUndo: () => void;
  canUndo: boolean;
}

export const GameControls: React.FC<GameControlsProps> = ({
  t,
  mode,
  difficulty,
  undoCount,
  maxUndo,
  onReset,
  onUndo,
  canUndo,
}) => {
  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto p-6 bg-white/5 backdrop-blur-xl rounded-[2rem] border border-white/10 shadow-2xl">
      {/* Mode Toggle */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-black text-slate-500 tracking-[0.2em] uppercase">GAME MODES / 游戏模式</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onReset('PvE')}
            className={`
              flex items-center justify-center gap-2 px-4 py-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all
              ${mode === 'PvE' ? 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)]' : 'bg-white/5 text-slate-400 hover:bg-white/10 border border-white/5'}
            `}
          >
            <Monitor size={16} />
            {t.pve}
          </button>
          <button
            onClick={() => onReset('PvP')}
            className={`
              flex items-center justify-center gap-2 px-4 py-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all
              ${mode === 'PvP' ? 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)]' : 'bg-white/5 text-slate-400 hover:bg-white/10 border border-white/5'}
            `}
          >
            <Users size={16} />
            {t.pvp}
          </button>
        </div>
      </div>

      {/* Difficulty Selection (Only for PvE) */}
      {mode === 'PvE' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">
            <Settings2 size={12} />
            {t.difficulty}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['BASIC', 'MEDIUM', 'HARD'] as DifficultyTarget[]).map((diff) => (
              <button
                key={diff}
                onClick={() => onReset('PvE', diff)}
                className={`
                  px-3 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all
                  ${difficulty === diff 
                    ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40' 
                    : 'bg-white/5 text-slate-500 hover:bg-white/10 border border-white/5'}
                `}
              >
                {t[diff.toLowerCase() as keyof Translation]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 mt-4 border-t border-white/10 pt-6">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onUndo}
          disabled={!canUndo}
          className={`
            flex items-center justify-center gap-3 flex-1 px-4 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all
            ${canUndo 
              ? 'bg-white/10 text-white border border-white/10 hover:bg-white/20' 
              : 'bg-white/5 text-slate-600 border border-white/5 cursor-not-allowed opacity-50'}
          `}
        >
          <Undo2 size={18} />
          <div className="flex flex-col items-start leading-none gap-0.5">
            <span>{t.undo}</span>
            <span className="text-[9px] font-mono opacity-50">({maxUndo - undoCount}/{maxUndo})</span>
          </div>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => onReset()}
          className="w-14 h-14 flex items-center justify-center rounded-2xl font-bold bg-white text-black hover:bg-slate-200 transition-all shrink-0 shadow-lg"
        >
          <RotateCcw size={22} />
        </motion.button>
      </div>
    </div>
  );
};
