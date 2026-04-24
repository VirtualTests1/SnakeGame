import { randRange } from "../utils";

export class Food {
  constructor(cols = 30, rows = 30) {
    this.cols = cols;
    this.rows = rows;
    this.randomFood();
  }

  setGridSize(cols, rows) {
    this.cols = cols;
    this.rows = rows;
  }

  randomFood(cols = this.cols, rows = this.rows) {
    this.cols = cols;
    this.rows = rows;
    this.food = {
      x: randRange(0, cols - 1),
      y: randRange(0, rows - 1),
    };
  }

  get getFood() {
    return structuredClone(this.food);
  }
}
