
import React from 'react';
import { Player, GameMode, Translation, Cell, Language } from '../types';
import { Trophy, Info, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GameInfoProps {
  t: Translation;
  lang: Language;
  currentPlayer: Player;
  winner: Player | 'DRAW' | null;
  mode: GameMode;
  onReset: () => void;
  stats: { black: number, white: number, ai: number, player: number };
}

export const GameInfo: React.FC<GameInfoProps> = ({
  t,
  lang,
  currentPlayer,
  winner,
  mode,
  onReset,
  stats
}) => {
  const isBlackTurn = currentPlayer === 'BLACK';

  return (
    <div className="flex flex-col gap-4 w-full max-w-2xl mx-auto">
      {/* Status Banner */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-xl">
        <div className="flex justify-between items-center mb-6">
          <span className="text-[10px] font-black text-slate-500 tracking-[0.2em] uppercase">STATUS / 状态</span>
          <div className="flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
             <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded tracking-widest uppercase">IN PROGRESS</span>
          </div>
        </div>

        <div className="flex items-center gap-5">
           <div className={`
              w-16 h-16 rounded-full border-2 transition-all duration-500 flex items-center justify-center relative
              ${isBlackTurn 
                ? 'bg-black border-white/20 shadow-[0_0_30px_rgba(0,0,0,1)]' 
                : 'bg-[#f4f4f4] border-black/10 shadow-[0_0_30px_rgba(255,255,255,0.1)]'}
           `}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPlayer}
                  initial={{ scale: 0, opacity: 0, rotate: -45 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0, opacity: 0, rotate: 45 }}
                  transition={{ type: 'spring', damping: 20 }}
                >
                  <ChevronRight size={28} className={isBlackTurn ? 'text-white/80' : 'text-black/80'} />
                </motion.div>
              </AnimatePresence>
              
              {/* Outer Glow */}
              <motion.div 
                animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className={`absolute -inset-2 rounded-full ${isBlackTurn ? 'bg-black' : 'bg-white'}`}
              />
           </div>

           <div className="flex-1">
              <div className="text-[10px] font-bold text-slate-500 tracking-widest leading-none mb-1 uppercase">CURRENT TURN</div>
              <div className="text-2xl font-black text-white italic tracking-tight">
                {isBlackTurn 
                  ? (lang === 'zh' ? 'BLACK / 黑子' : 'BLACK PIECE') 
                  : (lang === 'zh' ? 'WHITE / 白子' : 'WHITE PIECE')}
              </div>
           </div>
        </div>
      </div>

      {/* Winner Popup */}
      <AnimatePresence>
        {winner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#000]/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-[#1a1c23] rounded-[2rem] p-10 max-w-sm w-full shadow-[0_0_100px_rgba(0,0,0,1)] text-center border border-white/10 relative overflow-hidden"
            >
              {/* Decorative circle */}
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-indigo-600/20 rounded-full blur-3xl" />
              
              <div className="w-24 h-24 bg-gradient-to-tr from-amber-500 to-yellow-300 rounded-2xl flex items-center justify-center mx-auto mb-8 text-black shadow-[0_10px_40px_rgba(245,158,11,0.3)] rotate-12">
                <Trophy size={48} />
              </div>

              <h2 className="text-4xl font-black text-white mb-3 italic">
                {winner === 'DRAW' ? t.draw : (lang === 'zh' ? `${winner === 'BLACK' ? (mode === 'PvE' ? '玩家' : '黑方') : (mode === 'PvE' ? 'AI' : '白方')}获胜！` : `${winner === 'BLACK' ? (mode === 'PvE' ? 'YOU' : 'BLACK') : (mode === 'PvE' ? 'AI' : 'WHITE')} WINS!`)}
              </h2>
              <p className="text-slate-400 mb-10 font-medium text-sm tracking-wide">MATCH COMPLETED. REMARKABLE PERFORMANCE.</p>
              
              <button
                onClick={onReset}
                className="w-full py-5 bg-white text-black rounded-2xl font-black text-xl shadow-[0_10px_20px_rgba(255,255,255,0.1)] hover:bg-slate-200 active:scale-95 transition-all uppercase tracking-widest"
              >
                {t.restart}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
