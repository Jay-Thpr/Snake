import { Direction, Segment, getDirectionVector, isOppositeDirection, positionsEqual } from "./utils";

export class Snake {
  public segments: Segment[];
  public direction: Direction;
  private pendingGrowth = 0;

  constructor(segments: Segment[], direction: Direction) {
    this.segments = segments;
    this.direction = direction;
  }

  get head(): Segment {
    return this.segments[0];
  }

  setDirection(nextDirection: Direction): void {
    if (isOppositeDirection(nextDirection, this.direction)) {
      return;
    }

    this.direction = nextDirection;
  }

  move(): void {
    const vector = getDirectionVector(this.direction);
    const newHead = {
      x: this.head.x + vector.x,
      y: this.head.y + vector.y,
    };

    this.segments.unshift(newHead);

    if (this.pendingGrowth > 0) {
      this.pendingGrowth -= 1;
      return;
    }

    this.segments.pop();
  }

  grow(amount = 1): void {
    this.pendingGrowth += amount;
  }

  occupies(position: Segment): boolean {
    return this.segments.some((segment) => positionsEqual(segment, position));
  }

  checkSelfCollision(): boolean {
    return this.segments.slice(1).some((segment) => positionsEqual(segment, this.head));
  }
}
