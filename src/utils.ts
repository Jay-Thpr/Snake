export interface Segment {
  x: number;
  y: number;
}

export enum Direction {
  Up = "UP",
  Down = "DOWN",
  Left = "LEFT",
  Right = "RIGHT",
}

export enum GameState {
  Running = "RUNNING",
  Paused = "PAUSED",
  GameOver = "GAME_OVER",
}

const DIRECTION_VECTORS: Record<Direction, Segment> = {
  [Direction.Up]: { x: 0, y: -1 },
  [Direction.Down]: { x: 0, y: 1 },
  [Direction.Left]: { x: -1, y: 0 },
  [Direction.Right]: { x: 1, y: 0 },
};

export function getDirectionVector(direction: Direction): Segment {
  return DIRECTION_VECTORS[direction];
}

export function isOppositeDirection(next: Direction, current: Direction): boolean {
  return (
    (next === Direction.Up && current === Direction.Down) ||
    (next === Direction.Down && current === Direction.Up) ||
    (next === Direction.Left && current === Direction.Right) ||
    (next === Direction.Right && current === Direction.Left)
  );
}

export function positionsEqual(a: Segment, b: Segment): boolean {
  return a.x === b.x && a.y === b.y;
}

export function randomInt(max: number): number {
  return Math.floor(Math.random() * max);
}
