import MainLoop from "./lib/mainloop.js";
import MovingCircle from "./class/MovingCircle.js";
import Tweens from "./class/Tweens.js";
import { generateTerrain } from "./utils/terrainGenerator.js";

const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");

// Le canvas prend la taille de la fenêtre
ctx.canvas.width = ctx.canvas.clientWidth;
ctx.canvas.height = ctx.canvas.clientHeight;

// Taille visée pour une case ; elle est ajustée pour remplir exactement le canvas
const TARGET_CELL_SIZE = 80;

const gridSize = {
  rows: Math.round(canvas.height / TARGET_CELL_SIZE),
  cols: Math.round(canvas.width / TARGET_CELL_SIZE),
};

const cellSize = {
  width: canvas.width / gridSize.cols,
  height: canvas.height / gridSize.rows,
};

const CIRCLE_RADIUS = Math.min(cellSize.width, cellSize.height) / 2.5;
const CIRCLE_COLOR = "#ff0000";

const { terrain, startCell } = generateTerrain(gridSize, cellSize);

const tweens = new Tweens();
const movingCircle = new MovingCircle({
  position: terrain.cellToPosition(startCell.row, startCell.col),
  radius: CIRCLE_RADIUS,
  color: CIRCLE_COLOR,
  currentCell: startCell,
  tweens,
  automaton: terrain,
});

const tickUpdate = (dt) => {
  tweens.update(dt);
};

const tickRender = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  terrain.draw(ctx);
  movingCircle.draw(ctx);
};

MainLoop.setUpdate(tickUpdate).setDraw(tickRender).start();

canvas.addEventListener("pointerdown", (event) => {
  if (movingCircle.isMoving()) return;

  const clickedCell = terrain.positionToCell(event.offsetX, event.offsetY);
  if (!terrain.isValidAndAlive(clickedCell.row, clickedCell.col)) return;

  const isReachable = terrain.setDestination(
    clickedCell,
    movingCircle.getCurrentCell(),
  );
  if (isReachable) movingCircle.moveToDestination();
});
