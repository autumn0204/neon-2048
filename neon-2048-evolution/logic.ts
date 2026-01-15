
import { Tile, Direction, Position } from './types';

let tileIdCounter = 0;

export const createTile = (pos: Position, value: number = 2): Tile => ({
  id: tileIdCounter++,
  value,
  position: pos,
  isNew: true,
});

export const getRandomEmptyCell = (tiles: Tile[]): Position | null => {
  const occupied = new Set(tiles.map(t => `${t.position[0]}-${t.position[1]}`));
  const empty: Position[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (!occupied.has(`${r}-${c}`)) {
        empty.push([r, c]);
      }
    }
  }
  if (empty.length === 0) return null;
  return empty[Math.floor(Math.random() * empty.length)];
};

export const moveTiles = (tiles: Tile[], direction: Direction): { 
  newTiles: Tile[], 
  scoreGain: number, 
  moved: boolean 
} => {
  return performMove(tiles, direction);
};

const performMove = (tiles: Tile[], direction: Direction) => {
  let scoreGain = 0;
  let moved = false;
  
  // Create a 4x4 grid representation
  const grid: (Tile | null)[][] = Array(4).fill(null).map(() => Array(4).fill(null));
  tiles.forEach(t => {
    grid[t.position[0]][t.position[1]] = { ...t, isMerged: false, isNew: false };
  });

  const getTraversals = () => {
    const x = [0, 1, 2, 3];
    const y = [0, 1, 2, 3];
    if (direction === 'RIGHT') y.reverse();
    if (direction === 'DOWN') x.reverse();
    return { x, y };
  };

  const traversals = getTraversals();
  const dr = direction === 'UP' ? -1 : direction === 'DOWN' ? 1 : 0;
  const dc = direction === 'LEFT' ? -1 : direction === 'RIGHT' ? 1 : 0;

  // Track which IDs were merged in this turn to avoid double merges
  const mergedIds = new Set<number>();

  traversals.x.forEach(r => {
    traversals.y.forEach(c => {
      const tile = grid[r][c];
      if (tile) {
        let currR = r;
        let currC = c;
        
        // Find furthest empty cell
        let nextR = currR + dr;
        let nextC = currC + dc;
        
        while (nextR >= 0 && nextR < 4 && nextC >= 0 && nextC < 4 && !grid[nextR][nextC]) {
          currR = nextR;
          currC = nextC;
          nextR += dr;
          nextC += dc;
        }
        
        // Check if merge is possible with the tile at nextR, nextC
        const nextTile = (nextR >= 0 && nextR < 4 && nextC >= 0 && nextC < 4) ? grid[nextR][nextC] : null;
        
        if (nextTile && nextTile.value === tile.value && !mergedIds.has(nextTile.id)) {
          // Merge
          const newValue = tile.value * 2;
          scoreGain += newValue;
          moved = true;

          // Replace the target tile with the merged result
          grid[r][c] = null;
          grid[nextR][nextC] = {
            ...tile,
            position: [nextR, nextC],
            value: newValue,
            isMerged: true
          };
          mergedIds.add(tile.id); // Mark this ID as merged
        } else if (currR !== r || currC !== c) {
          // Slide to the furthest empty cell
          moved = true;
          grid[r][c] = null;
          grid[currR][currC] = {
            ...tile,
            position: [currR, currC]
          };
        }
      }
    });
  });

  // Collect all non-null tiles from grid
  const newTiles: Tile[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c]) {
        newTiles.push(grid[r][c] as Tile);
      }
    }
  }

  return { newTiles, scoreGain, moved };
};

export const isGameOver = (tiles: Tile[]): boolean => {
  if (tiles.length < 16) return false;
  
  const grid: number[][] = Array(4).fill(0).map(() => Array(4).fill(0));
  tiles.forEach(t => grid[t.position[0]][t.position[1]] = t.value);
  
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const val = grid[r][c];
      // Check right
      if (c < 3 && grid[r][c+1] === val) return false;
      // Check down
      if (r < 3 && grid[r+1][c] === val) return false;
    }
  }
  return true;
};
