/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { useGomoku } from './hooks/useGomoku';
import { GomokuBoard } from './components/GomokuBoard';
import { GameControls } from './components/GameControls';
import { GameInfo } from './components/GameInfo';
import { translations } from './translations';
import { Language, Player } from './types';
import { Languages, Github } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [lang, setLang] = useState<Language>('zh');
  const t = translations[lang];
  
  const { state, makeMove, resetGame, undo, MAX_UNDO } = useGomoku();
  const [stats, setStats] = useState(() => {
    const saved = localStorage.getItem('gomoku_stats');
    return saved ? JSON.parse(saved) : { black: 0, white: 0, ai: 0, player: 0 };
  });

  // Track stats
  useEffect(() => {
    if (state.winner && state.winner !== 'DRAW') {
      const isPvE = state.mode === 'PvE';
      const winner = state.winner as Player;

      setStats((prev: any) => {
        const next = { ...prev };
        if (isPvE) {
          if (winner === 'BLACK') next.player += 1;
          else next.ai += 1;
        } else {
          if (winner === 'BLACK') next.black += 1;
          else next.white += 1;
        }
        localStorage.setItem('gomoku_stats', JSON.stringify(next));
        return next;
      });
    }
  }, [state.winner, state.mode]);

  const lastMove = useMemo(() => 
    state.history.length > 0 ? state.history[state.history.length - 1] : null
  , [state.history]);

  return (
    <div className="min-h-screen text-slate-200 font-sans selection:bg-indigo-500/30 pb-12 overflow-x-hidden">
      {/* Header */}
      <header className="relative z-10 w-full px-6 py-10 flex flex-col md:flex-row items-center justify-between max-w-7xl mx-auto gap-6">
        <div className="flex flex-col items-center md:items-start space-y-1 border-b border-white/10 pb-4 md:border-b-0 md:pb-0">
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex items-center gap-3 mb-1"
          >
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.4)] transform -rotate-12">
               <div className="w-3 h-3 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white uppercase italic">
              {t.title}
            </h1>
          </motion.div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] pl-1">
             {lang === 'zh' ? '五子棋大师 • 专业版' : 'Professional Edition • v1.0'}
          </p>
        </div>

        <div className="flex items-center gap-4 bg-white/5 p-1 rounded-full border border-white/10 backdrop-blur-md">
           <button 
             onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
             className="flex items-center gap-2 px-6 py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 rounded-full transition-all font-black text-xs uppercase tracking-widest active:scale-95"
           >
             <Languages size={14} />
             {lang === 'en' ? '中文' : 'ENG'}
           </button>
           <a 
             href="https://github.com" 
             target="_blank" 
             rel="noreferrer"
             className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 text-white rounded-full transition-all border border-white/10"
           >
              <Github size={18} />
           </a>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Game Area */}
        <section className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6">
           <div className="bg-[#8b5e34] p-1.5 sm:p-2 rounded-lg shadow-[0_0_60px_rgba(0,0,0,0.6)] border-[6px] border-[#8b5e34]">
             <GomokuBoard 
                board={state.board} 
                onCellClick={makeMove} 
                lastMove={lastMove}
                winner={state.winner}
             />
           </div>
        </section>

        {/* Sidebar */}
        <aside className="lg:col-span-5 xl:col-span-4 flex flex-col gap-8 sticky top-8">
           <GameInfo 
              t={t}
              lang={lang}
              currentPlayer={state.currentPlayer}
              winner={state.winner}
              mode={state.mode}
              onReset={() => resetGame()}
              stats={stats}
           />
           
           <GameControls 
              t={t}
              mode={state.mode}
              difficulty={state.difficulty}
              undoCount={state.undoCount}
              maxUndo={MAX_UNDO}
              onReset={(m, d) => resetGame(m, d)}
              onUndo={undo}
              canUndo={!state.winner && state.history.length > 0 && state.undoCount < MAX_UNDO}
           />

           {/* Stats Panel */}
           <div className="grid grid-cols-2 gap-3 text-[11px] font-bold tracking-widest uppercase">
              <div className="bg-white/5 p-5 rounded-2xl border border-white/5 shadow-inner">
                <div className="text-slate-500 mb-1 leading-none">{state.mode === 'PvE' ? 'PLAYER (B)' : 'BLACK (B)'}</div>
                <div className="text-4xl text-white font-mono">{String(state.mode === 'PvE' ? stats.player : stats.black).padStart(2, '0')}</div>
              </div>
              <div className="bg-white/5 p-5 rounded-2xl border border-white/5 shadow-inner">
                <div className="text-slate-500 mb-1 leading-none">{state.mode === 'PvE' ? 'AI (W)' : 'WHITE (W)'}</div>
                <div className="text-4xl text-white font-mono">{String(state.mode === 'PvE' ? stats.ai : stats.white).padStart(2, '0')}</div>
              </div>
           </div>
        </aside>
      </main>

      {/* Decorative Text */}
      <div className="fixed -bottom-8 -right-8 text-[20vw] font-black text-white/5 select-none pointer-events-none leading-none -rotate-12 italic">
        {lang === 'zh' ? '五子棋' : 'GMK'}
      </div>
    </div>
  );
}
