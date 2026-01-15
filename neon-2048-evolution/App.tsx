
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, Direction, Tile } from './types';
import { createTile, getRandomEmptyCell, moveTiles, isGameOver } from './logic';
import GameBoard from './components/GameBoard';
import ScoreBoard from './components/ScoreBoard';

const App: React.FC = () => {
  const [state, setState] = useState<GameState>({
    tiles: [],
    score: 0,
    bestScore: parseInt(localStorage.getItem('bestScore') || '0'),
    gameOver: false,
    won: false
  });

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const initGame = useCallback(() => {
    const t1Pos = getRandomEmptyCell([]);
    if (!t1Pos) return;
    const t1 = createTile(t1Pos);
    
    const t2Pos = getRandomEmptyCell([t1]);
    if (!t2Pos) return;
    const t2 = createTile(t2Pos);

    setState(prev => ({
      ...prev,
      tiles: [t1, t2],
      score: 0,
      gameOver: false,
      won: false
    }));
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const handleMove = useCallback((direction: Direction) => {
    const currentState = stateRef.current;
    if (currentState.gameOver) return;

    const { newTiles, scoreGain, moved } = moveTiles(currentState.tiles, direction);
    
    if (!moved) return;

    setState(prev => {
      const updatedTiles = [...newTiles];
      const newScore = prev.score + scoreGain;
      const newBest = Math.max(newScore, prev.bestScore);
      
      if (newBest > prev.bestScore) {
        localStorage.setItem('bestScore', newBest.toString());
      }

      const emptyPos = getRandomEmptyCell(updatedTiles);
      if (emptyPos) {
        updatedTiles.push(createTile(emptyPos, Math.random() < 0.9 ? 2 : 4));
      }

      const gameEnded = isGameOver(updatedTiles);
      const gameWon = updatedTiles.some(t => t.value === 2048);

      return {
        ...prev,
        tiles: updatedTiles,
        score: newScore,
        bestScore: newBest,
        gameOver: gameEnded,
        won: gameWon && !prev.won
      };
    });
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) {
        e.preventDefault();
      }
      switch (key) {
        case 'arrowup': case 'w': handleMove('UP'); break;
        case 'arrowdown': case 's': handleMove('DOWN'); break;
        case 'arrowleft': case 'a': handleMove('LEFT'); break;
        case 'arrowright': case 'd': handleMove('RIGHT'); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMove]);

  // Unified Gesture Logic
  const gestureStart = useRef<{ x: number, y: number } | null>(null);

  const onGestureStart = (x: number, y: number) => {
    gestureStart.current = { x, y };
  };

  const onGestureEnd = (x: number, y: number) => {
    if (!gestureStart.current) return;
    const dx = x - gestureStart.current.x;
    const dy = y - gestureStart.current.y;
    gestureStart.current = null;

    const threshold = 30;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      handleMove(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      handleMove(dy > 0 ? 'DOWN' : 'UP');
    }
  };

  // Window listeners for robust gesture completion
  useEffect(() => {
    const handleMouseUp = (e: MouseEvent) => {
      onGestureEnd(e.clientX, e.clientY);
    };
    const handleTouchEnd = (e: TouchEvent) => {
      if (e.changedTouches.length > 0) {
        onGestureEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      }
    };

    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchend', handleTouchEnd);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleMove]);

  return (
    <div 
      className="flex flex-col items-center justify-start min-h-screen pt-8 pb-12 px-4 select-none touch-none bg-gradient-to-b from-slate-900 to-slate-950 text-slate-100"
      onTouchStart={(e) => onGestureStart(e.touches[0].clientX, e.touches[0].clientY)}
      onMouseDown={(e) => onGestureStart(e.clientX, e.clientY)}
    >
      <div className="w-full max-w-[420px]">
        {/* Top Header Row */}
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-7xl font-black tracking-tighter text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.3)]">
            2048
          </h1>
          <div className="flex gap-2">
            <ScoreBoard label="SCORE" value={state.score} />
            <ScoreBoard label="BEST" value={state.bestScore} />
          </div>
        </div>

        {/* Sub-header Controls */}
        <div className="flex justify-between items-center mb-6 gap-4">
          <p className="text-slate-400 text-sm leading-tight">
            Join the numbers and get to the <br/>
            <span className="font-bold text-slate-200">2048 tile!</span>
          </p>
          <button 
            onClick={initGame}
            className="px-5 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg transition-all active:scale-95 shadow-lg whitespace-nowrap"
          >
            New Game
          </button>
        </div>

        {/* Game Container */}
        <div className="relative shadow-2xl shadow-black/50 cursor-grab active:cursor-grabbing">
          <GameBoard tiles={state.tiles} />
          
          {state.gameOver && (
            <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md flex flex-col items-center justify-center rounded-xl z-50 animate-pop border-4 border-slate-700">
              <h2 className="text-5xl font-black mb-6 text-white tracking-tight text-center">Game Over!</h2>
              <button 
                onClick={initGame}
                className="px-10 py-4 bg-cyan-600 hover:bg-cyan-500 text-white text-xl font-bold rounded-xl transition-all shadow-xl active:scale-95"
              >
                Try Again
              </button>
            </div>
          )}

          {state.won && (
            <div className="absolute inset-0 bg-yellow-500/90 backdrop-blur-md flex flex-col items-center justify-center rounded-xl z-50 animate-pop border-4 border-yellow-400">
              <h2 className="text-5xl font-black mb-2 text-white text-center tracking-tight">You Win!</h2>
              <p className="text-white/90 mb-8 font-medium text-center">Reached the 2048 tile!</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setState(prev => ({ ...prev, won: false }))}
                  className="px-6 py-3 bg-slate-900 text-white font-bold rounded-lg transition-all active:scale-95"
                >
                  Keep Playing
                </button>
                <button 
                  onClick={initGame}
                  className="px-6 py-3 bg-white text-slate-900 font-bold rounded-lg transition-all active:scale-95"
                >
                  Restart
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 p-6 bg-slate-800/30 rounded-xl border border-slate-700/50">
          <h3 className="text-slate-200 font-bold uppercase text-xs tracking-widest mb-2">How to play:</h3>
          <p className="text-slate-400 text-sm">
            Use <strong>arrow keys</strong>, <strong>swipe</strong>, or <strong>drag with your mouse</strong> to move the tiles. When two tiles with the same number touch, they <strong>merge into one!</strong>
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;
