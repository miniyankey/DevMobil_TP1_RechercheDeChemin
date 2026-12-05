import Matrix2D from "./Matrix2D.js";
import Vector2D from "./Vector2D.js";

const FREE_CELL_COLOR = "#ffffff";
const WALL_COLOR = "#000000";
const BORDER_COLOR = "#888888";

export default class Automaton {
  constructor({
    rows,
    cols,
    cellSize,
    aliveProbability = 0,
    birth = [3],
    survival = [2, 3],
  }) {
    this.rows = rows;
    this.cols = cols;
    this.aliveProbability = aliveProbability;

    this.birth = new Set(birth);
    this.survival = new Set(survival);

    this.matrix = new Matrix2D(this.rows, this.cols);
    this.addRandomLive();

    this.cellSize = cellSize;
  }

  addRandomLive() {
    this.matrix.forEach((row, col) => {
      const isDead = Math.random() >= this.aliveProbability;
      this.matrix.set(row, col, isDead ? 0 : 1);
    });
  }

  isAlive(row, col) {
    return this.matrix.get(row, col) === 1;
  }

  switchState(row, col) {
    this.matrix.set(row, col, this.isAlive(row, col) ? 0 : 1);
  }

  getAliveCells() {
    const aliveCells = [];
    this.matrix.forEach((row, col) => {
      if (this.isAlive(row, col)) {
        aliveCells.push({ row, col });
      }
    });
    return aliveCells;
  }

  applyRule() {
    const cellsToSwitch = [];
    this.matrix.forEach((row, col) => {
      const neighbors = this.matrix.getNeighborhoodFlatTorusIndexes(row, col);
      const neighborsAlive = neighbors.filter(([row, col]) =>
        this.isAlive(row, col),
      );
      const aliveNeighborsCount = neighborsAlive.length;
      const isAlive = this.isAlive(row, col);
      if (
        (isAlive && !this.survival.has(aliveNeighborsCount)) ||
        (!isAlive && this.birth.has(aliveNeighborsCount))
      )
        cellsToSwitch.push([row, col]);
    });
    for (const [row, col] of cellsToSwitch) this.switchState(row, col);
  }

  draw(ctx) {
    this.matrix.forEach((row, col) => {
      const color = this.isAlive(row, col) ? FREE_CELL_COLOR : WALL_COLOR;
      this.fillCell(ctx, row, col, color);
    });
  }

  cellToPosition(row, col) {
    return new Vector2D({
      x: (col + 0.5) * this.cellSize.width,
      y: (row + 0.5) * this.cellSize.height,
    });
  }
  positionToCell(x, y) {
    return {
      row: Math.floor(y / this.cellSize.height),
      col: Math.floor(x / this.cellSize.width),
    };
  }

  evolve(iterations) {
    for (let index = 0; index < iterations; index++) {
      this.applyRule();
    }
  }

  fillCell(ctx, row, col, color) {
    const x = col * this.cellSize.width;
    const y = row * this.cellSize.height;

    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = BORDER_COLOR;
    ctx.fillRect(x, y, this.cellSize.width, this.cellSize.height);
    ctx.strokeRect(x, y, this.cellSize.width, this.cellSize.height);
    ctx.restore();
  }
}
