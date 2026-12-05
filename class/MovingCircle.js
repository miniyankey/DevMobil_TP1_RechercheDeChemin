import Circle from "./Circle.js";

const DEFAULT_SPEED = 0.6; // pixels par milliseconde

export default class MovingCircle extends Circle {
  #currentCell;
  #speed;
  #automaton;
  #tweens;
  #isMoving = false;

  constructor({
    currentCell,
    speed = DEFAULT_SPEED,
    automaton,
    tweens,
    ...circleOptions
  }) {
    super(circleOptions);
    this.#currentCell = currentCell;
    this.#speed = speed;
    this.#automaton = automaton;
    this.#tweens = tweens;
  }

  isMoving() {
    return this.#isMoving;
  }

  getCurrentCell() {
    return this.#currentCell;
  }

  moveToDestination() {
    const nextCell = this.#automaton.getNextCell(this.#currentCell);
    if (!nextCell) {
      this.#isMoving = false;
      return;
    }

    const start = this.position.clone();
    const end = this.#automaton.cellToPosition(nextCell.row, nextCell.col);
    const distance = Math.hypot(end.x - start.x, end.y - start.y);
    const duration = distance / this.#speed;

    this.#isMoving = true;
    this.#tweens.create({
      dur: duration,
      from: 0,
      to: 1,
      ease: "linear",
      animate: (progress) => {
        this.position = start.clone().lerp(end, progress);
      },
      onComplete: () => {
        this.#currentCell = nextCell;
        this.moveToDestination();
      },
    });
  }
}
