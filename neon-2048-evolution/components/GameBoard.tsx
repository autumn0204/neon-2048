
import React from 'react';
import { Tile } from '../types';
import TileComponent from './Tile';

interface GameBoardProps {
  tiles: Tile[];
}

const GameBoard: React.FC<GameBoardProps> = ({ tiles }) => {
  const cells = Array(16).fill(null);

  return (
    <div className="relative w-full aspect-square bg-[#bbada0] p-1.5 rounded-xl overflow-hidden shadow-xl">
      {/* Background Grid */}
      <div className="grid grid-cols-4 grid-rows-4 gap-0 w-full h-full">
        {cells.map((_, i) => (
          <div key={i} className="p-1.5 w-full h-full">
            <div className="bg-[#cdc1b4] rounded-lg w-full h-full" />
          </div>
        ))}
      </div>

      {/* Tiles Layer */}
      <div className="absolute inset-0 p-1.5 pointer-events-none">
        <div className="relative w-full h-full">
          {tiles.map((tile) => (
            <TileComponent key={tile.id} tile={tile} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default GameBoard;
