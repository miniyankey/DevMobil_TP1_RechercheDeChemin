import Vector2D from "./Vector2D.js";

export default class Circle {
  constructor({ position, radius, color, blurColor = color }) {
    if (!Vector2D.isVector2D(position))
      throw new TypeError("Position must be a Vector2D instance");

    this.radius = radius;
    this.position = position;
    this.color = color;
    this.blurColor = blurColor;
  }

  draw(ctx) {
    ctx.save();
    ctx.shadowBlur = this.radius;
    ctx.shadowColor = this.blurColor;
    ctx.beginPath();
    ctx.arc(
      this.position.x,
      this.position.y,
      this.radius,
      0,
      Math.PI * 2,
      false,
    );
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.closePath();
    ctx.restore();
  }
}
