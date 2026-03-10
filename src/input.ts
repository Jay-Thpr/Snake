import { Direction, GameState, isOppositeDirection } from "./utils";

type DirectionConsumer = (direction: Direction) => void;
type ActionConsumer = () => void;

const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: Direction.Up,
  ArrowDown: Direction.Down,
  ArrowLeft: Direction.Left,
  ArrowRight: Direction.Right,
};

export class InputHandler {
  private queuedDirection: Direction | null = null;
  private readonly onDirectionChange: DirectionConsumer;
  private readonly onRestart: ActionConsumer;
  private readonly onPauseToggle: ActionConsumer;

  constructor(
    onDirectionChange: DirectionConsumer,
    onRestart: ActionConsumer,
    onPauseToggle: ActionConsumer,
  ) {
    this.onDirectionChange = onDirectionChange;
    this.onRestart = onRestart;
    this.onPauseToggle = onPauseToggle;

    window.addEventListener("keydown", this.handleKeyDown);
  }

  setNextDirection(currentDirection: Direction): void {
    if (!this.queuedDirection) {
      return;
    }

    if (isOppositeDirection(this.queuedDirection, currentDirection)) {
      this.queuedDirection = null;
      return;
    }

    this.onDirectionChange(this.queuedDirection);
    this.queuedDirection = null;
  }

  dispose(): void {
    window.removeEventListener("keydown", this.handleKeyDown);
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    const direction = KEY_TO_DIRECTION[event.key];

    if (direction) {
      event.preventDefault();

      // Keep a single buffered turn so rapid input cannot overwrite a valid move
      // with an illegal reverse before the next game tick is processed.
      if (!this.queuedDirection) {
        this.queuedDirection = direction;
      }

      return;
    }

    if (event.key.toLowerCase() === "r") {
      this.onRestart();
      return;
    }

    if (event.key.toLowerCase() === "p") {
      this.onPauseToggle();
    }
  };
}
