import { randRange } from "../utils";

export class Snake {
  constructor(rows = 30, cols = 30) {
    this.rows = rows;
    this.cols = cols;
    this.head = {
      x: randRange(0, cols - 1),
      y: randRange(0, rows - 1),
    };
    // Prevent head from mutating
    this.body = [structuredClone(this.head)];
    // TODO: FIX VELOCITY BUG FOR SELF COLLISION
    this.velocity = {
      x: 1,
      y: 0,
    };
    this.snakeCollidedWithItself = false;
    this.snakeCollidedWithFood = false;
    this.snakeCollidedWithBorder = false;
    this.borderMode = "die"; // "die" or "wrap"
  }

  hasVelocity() {
    return !!(this.velocity.x || this.velocity.y);
  }

  setBorderMode(mode) {
    this.borderMode = mode;
  }

  setGridSize(rows, cols) {
    this.rows = rows;
    this.cols = cols;
  }

  checkBorderCollision() {
    if (this.borderMode === "wrap") {
      // 穿墙模式：边界环绕
      if (this.head.x > this.cols - 1) this.head.x = 0;
      if (this.head.x < 0) this.head.x = this.cols - 1;
      if (this.head.y > this.rows - 1) this.head.y = 0;
      if (this.head.y < 0) this.head.y = this.rows - 1;
      return false;
    } else {
      // 碰边失败模式：检测边界碰撞
      if (
        this.head.x > this.cols - 1 ||
        this.head.x < 0 ||
        this.head.y > this.rows - 1 ||
        this.head.y < 0
      ) {
        this.snakeCollidedWithBorder = true;
        return true;
      }
      return false;
    }
  }

  increaseHead() {
    const { x, y } = this.velocity;
    this.head.x += x;
    this.head.y += y;
    this.checkBorderCollision();
  }

  snakeGrow() {
    if (this.hasVelocity()) {
      this.body.unshift(structuredClone(this.head));
      if (this.snakeCollidedWithFood) return;
      if (this.body.length < 4) return;
      this.body.pop();
    }
  }

  // Must be inside the game loop
  move() {
    this.increaseHead();
    this.checkSelfCollision();
    this.checkCollisionWithFood();
    this.snakeGrow();
  }

  set foodPosition(food) {
    this.food = food;
  }

  set changeVelocity(newVelocity) {
    this.velocity = newVelocity;
  }

  checkCollisionWithFood() {
    if (this.head.x === this.food.x && this.head.y === this.food.y) {
      this.snakeCollidedWithFood = true;
    }
  }

  checkSelfCollision() {
    if (this.body.some((box) => box.x === this.head.x && box.y === this.head.y))
      this.snakeCollidedWithItself = true;
  }

  containsFood(food) {
    return this.body.some((box) => box.x === food.x && box.y === food.y);
  }

  get foodCollision() {
    return this.snakeCollidedWithFood;
  }

  get selfCollision() {
    return this.snakeCollidedWithItself;
  }

  get borderCollision() {
    return this.snakeCollidedWithBorder;
  }

  removeFoodCollision() {
    this.snakeCollidedWithFood = false;
  }

  removeSelfCollision() {
    this.snakeCollidedWithItself = false;
  }

  removeBorderCollision() {
    this.snakeCollidedWithBorder = false;
  }

  get getSnakeBody() {
    return this.body;
  }
}
