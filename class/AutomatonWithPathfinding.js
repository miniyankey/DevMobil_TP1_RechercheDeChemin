import Automaton from "./Automaton.js";

const REACHABLE_COLOR = "#007d7d";
const UNREACHABLE_COLOR = "#d03030";
const ARROW_COLOR = "#888888";
const ARROW_SIZE_RATIO = 0.25;
const ARROW_LINE_WIDTH = 2;

// Orthogonales d'abord : à nombre de pas égal, le BFS préfère les lignes droites
const DIRECTIONS = [
  { dRow: -1, dCol: 0 },
  { dRow: 1, dCol: 0 },
  { dRow: 0, dCol: -1 },
  { dRow: 0, dCol: 1 },
  { dRow: -1, dCol: -1 },
  { dRow: -1, dCol: 1 },
  { dRow: 1, dCol: -1 },
  { dRow: 1, dCol: 1 },
];

const isSameCell = (a, b) => a.row === b.row && a.col === b.col;

export default class AutomatonWithPathfinding extends Automaton {
  #flowMap = [];
  #destination = null;
  #isDestinationReachable = false;

  isValidAndAlive(row, col) {
    return this.matrix.isValidIndex(row, col) && this.isAlive(row, col);
  }

  canMove(row, col, dRow, dCol) {
    if (!this.isValidAndAlive(row + dRow, col + dCol)) return false;

    const isDiagonal = dRow !== 0 && dCol !== 0;
    if (!isDiagonal) return true;

    // Une diagonale exige que les deux cases qui la bordent soient libres
    return this.isAlive(row, col + dCol) && this.isAlive(row + dRow, col);
  }

  getWalkableNeighbors({ row, col }) {
    return DIRECTIONS.filter(({ dRow, dCol }) =>
      this.canMove(row, col, dRow, dCol),
    ).map(({ dRow, dCol }) => ({ row: row + dRow, col: col + dCol }));
  }

  initFlowMap() {
    this.#flowMap = [];
    for (let row = 0; row < this.rows; row++) {
      this.#flowMap[row] = [];
      for (let col = 0; col < this.cols; col++) {
        this.#flowMap[row][col] = false;
      }
    }
  }

  flowFieldTo(row, col) {
    this.initFlowMap();
    const frontier = [];
    frontier.push({ row, col });
    this.#flowMap[row][col] = { row, col };

    while (frontier.length > 0) {
      const cell = frontier.shift();

      this.getWalkableNeighbors(cell).forEach((next) => {
        if (this.#flowMap[next.row][next.col] === false) {
          frontier.push(next);
          this.#flowMap[next.row][next.col] = cell;
        }
      });
    }
    this.#flowMap[row][col] = false;
  }

  getNextCell({ row, col }) {
    return this.#flowMap[row][col];
  }

  canReach(cell) {
    return (
      isSameCell(cell, this.#destination) || this.getNextCell(cell) !== false
    );
  }

  setDestination(destination, fromCell) {
    this.flowFieldTo(destination.row, destination.col);
    this.#destination = destination;
    this.#isDestinationReachable = this.canReach(fromCell);
    return this.#isDestinationReachable;
  }

  draw(ctx) {
    super.draw(ctx);
    if (!this.#destination) return;

    const color = this.#isDestinationReachable
      ? REACHABLE_COLOR
      : UNREACHABLE_COLOR;
    this.fillCell(ctx, this.#destination.row, this.#destination.col, color);
    this.drawFlowArrows(ctx);
  }

  drawFlowArrows(ctx) {
    this.matrix.forEach((row, col) => {
      const next = this.getNextCell({ row, col });
      if (!next) return;

      const center = this.cellToPosition(row, col);
      const nextCenter = this.cellToPosition(next.row, next.col);
      const direction = nextCenter.clone().add(center.clone().multiply(-1));
      this.drawArrow(ctx, center, direction.angle());
    });
  }

  drawArrow(ctx, center, angle) {
    const size =
      Math.min(this.cellSize.width, this.cellSize.height) * ARROW_SIZE_RATIO;

    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.moveTo(-size, 0);
    ctx.lineTo(size, 0);
    ctx.moveTo(size / 2, -size / 2);
    ctx.lineTo(size, 0);
    ctx.lineTo(size / 2, size / 2);
    ctx.strokeStyle = ARROW_COLOR;
    ctx.lineWidth = ARROW_LINE_WIDTH;
    ctx.stroke();

    ctx.restore();
  }
}
