import AutomatonWithPathfinding from "../class/AutomatonWithPathfinding.js";
import { randomInt } from "../lib/math.js";

const CAVE_ALIVE_PROBABILITY = 0.55;
const CAVE_BIRTH = [6, 7, 8];
const CAVE_SURVIVAL = [3, 4, 5, 6, 7, 8];
const CAVE_GENERATIONS = 8;

export const generateTerrain = (gridSize, cellSize) => {
  let terrain = null;
  let freeCells = [];
  do {
    terrain = new AutomatonWithPathfinding({
      rows: gridSize.rows,
      cols: gridSize.cols,
      cellSize,
      aliveProbability: CAVE_ALIVE_PROBABILITY,
      birth: CAVE_BIRTH,
      survival: CAVE_SURVIVAL,
    });
    terrain.evolve(CAVE_GENERATIONS);
    freeCells = terrain.getAliveCells();
  } while (freeCells.length === 0);

  return {
    terrain,
    startCell: freeCells[randomInt(0, freeCells.length - 1)],
  };
};
