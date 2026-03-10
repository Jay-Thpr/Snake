import { Segment, randomInt } from "./utils";

export class Food {
  public position: Segment;

  constructor(position: Segment) {
    this.position = position;
  }

  spawnRandom(gridWidth: number, gridHeight: number, isOccupied: (position: Segment) => boolean): void {
    const maxAttempts = gridWidth * gridHeight;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const candidate = {
        x: randomInt(gridWidth),
        y: randomInt(gridHeight),
      };

      if (!isOccupied(candidate)) {
        this.position = candidate;
        return;
      }
    }

    throw new Error("Unable to spawn food on an empty cell.");
  }
}
