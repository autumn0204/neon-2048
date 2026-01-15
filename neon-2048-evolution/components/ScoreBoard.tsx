
import React from 'react';

interface ScoreBoardProps {
  label: string;
  value: number;
}

const ScoreBoard: React.FC<ScoreBoardProps> = ({ label, value }) => {
  return (
    <div className="bg-slate-800 rounded-lg px-3 py-1.5 flex flex-col items-center min-w-[85px] border border-slate-700/50 shadow-inner">
      <span className="text-[10px] font-black text-slate-500 tracking-tighter leading-none mb-1">{label}</span>
      <span className="text-lg font-black text-white leading-none tabular-nums">{value}</span>
    </div>
  );
};

export default ScoreBoard;
