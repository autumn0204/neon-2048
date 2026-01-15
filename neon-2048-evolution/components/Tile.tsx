
import React from 'react';
import { Tile } from '../types';

interface TileProps {
  tile: Tile;
}

const getTileStyles = (value: number): string => {
  // Vibrant Evolution Palette: Transitions from soft neutrals to intense neon glows
  switch (value) {
    case 2: 
      return 'bg-[#eee4da] text-[#776e65] shadow-sm';
    case 4: 
      return 'bg-[#ede0c8] text-[#776e65] shadow-sm';
    case 8: 
      return 'bg-[#f2b179] text-white shadow-md';
    case 16: 
      return 'bg-[#f59563] text-white shadow-md';
    case 32: 
      return 'bg-[#f67c5f] text-white shadow-lg';
    case 64: 
      return 'bg-[#f65e3b] text-white shadow-lg';
    case 128: 
      return 'bg-[#edcf72] text-white text-2xl shadow-[0_0_15px_rgba(237,207,114,0.6)] ring-1 ring-yellow-200/50';
    case 256: 
      return 'bg-[#edcc61] text-white text-2xl shadow-[0_0_20px_rgba(237,204,97,0.7)] ring-2 ring-yellow-200/50';
    case 512: 
      return 'bg-[#22d3ee] text-slate-900 text-2xl shadow-[0_0_25px_rgba(34,211,238,0.8)] ring-2 ring-cyan-100/50';
    case 1024: 
      return 'bg-[#3b82f6] text-white text-xl shadow-[0_0_30px_rgba(59,130,246,0.9)] ring-2 ring-blue-200/50';
    case 2048: 
      return 'bg-[#8b5cf6] text-white text-xl shadow-[0_0_40px_rgba(139,92,246,1)] ring-4 ring-white/30 animate-pulse';
    case 4096:
      return 'bg-[#ec4899] text-white text-xl shadow-[0_0_50px_rgba(236,72,153,1)] ring-4 ring-pink-200/50';
    case 8192:
      return 'bg-[#10b981] text-white text-xl shadow-[0_0_60px_rgba(16,185,129,1)] ring-4 ring-emerald-200/50';
    default: 
      return 'bg-slate-900 text-white shadow-2xl ring-4 ring-white/20';
  }
};

const TileComponent: React.FC<TileProps> = ({ tile }) => {
  const [row, col] = tile.position;
  
  const style = {
    transform: `translate(${col * 100}%, ${row * 100}%)`,
    width: '25%',
    height: '25%',
  };

  // Adjust font size for larger numbers to prevent overflow
  const getFontSize = (val: number) => {
    if (val >= 10000) return 'text-lg';
    if (val >= 1024) return 'text-xl';
    if (val >= 128) return 'text-2xl';
    return 'text-3xl';
  };

  return (
    <div 
      className="absolute top-0 left-0 p-1.5 tile-transition"
      style={style}
    >
      <div 
        className={`
          w-full h-full flex items-center justify-center rounded-lg 
          font-black tracking-tighter
          ${getTileStyles(tile.value)}
          ${getFontSize(tile.value)}
          ${tile.isNew ? 'animate-pop' : ''}
          ${tile.isMerged ? 'animate-merge' : ''}
        `}
      >
        {tile.value}
      </div>
    </div>
  );
};

export default TileComponent;
