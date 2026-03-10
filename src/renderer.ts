import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  CELL_SIZE,
  COLORS,
  GRID_HEIGHT,
  GRID_WIDTH,
  HUD_HEIGHT,
} from "./constants";
import { Snake } from "./snake";
import { Food } from "./food";
import { GameState } from "./utils";

export interface RenderPayload {
  snake: Snake;
  food: Food;
  score: number;
  highScore: number;
  gameState: GameState;
}

export class Renderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;
  private dpr = Math.max(window.devicePixelRatio || 1, 1);

  constructor(container: HTMLElement) {
    this.canvas = document.createElement("canvas");
    this.canvas.width = CANVAS_WIDTH;
    this.canvas.height = CANVAS_HEIGHT;
    this.canvas.setAttribute("aria-label", "Snake game");
    this.context = this.getContext(this.canvas);
    container.appendChild(this.canvas);

    this.resizeCanvas();
    window.addEventListener("resize", this.resizeCanvas);
  }

  render({ snake, food, score, highScore, gameState }: RenderPayload): void {
    const ctx = this.context;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.drawHud(score, highScore, gameState);
    this.drawBoard();
    this.drawFood(food);
    this.drawSnake(snake);

    if (gameState !== GameState.Running) {
      this.drawOverlay(gameState);
    }
  }

  dispose(): void {
    window.removeEventListener("resize", this.resizeCanvas);
  }

  private drawHud(score: number, highScore: number, gameState: GameState): void {
    const ctx = this.context;

    ctx.fillStyle = COLORS.text;
    ctx.font = "bold 28px Trebuchet MS";
    ctx.textAlign = "left";
    ctx.fillText(`Score: ${score}`, 18, 32);

    ctx.fillStyle = COLORS.textMuted;
    ctx.font = "16px Trebuchet MS";
    ctx.fillText(`High Score: ${highScore}`, 18, 56);

    ctx.textAlign = "right";
    const statusText = gameState === GameState.Paused ? "P to resume" : "P to pause";
    ctx.fillText(statusText, CANVAS_WIDTH - 18, 32);
    ctx.fillText("Arrows to move, R to restart", CANVAS_WIDTH - 18, 56);
  }

  private drawBoard(): void {
    const ctx = this.context;
    const top = HUD_HEIGHT;

    ctx.fillStyle = COLORS.boardInset;
    ctx.fillRect(0, top, GRID_WIDTH * CELL_SIZE, GRID_HEIGHT * CELL_SIZE);

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;

    for (let x = 0; x <= GRID_WIDTH; x += 1) {
      const offsetX = x * CELL_SIZE;
      ctx.beginPath();
      ctx.moveTo(offsetX + 0.5, top);
      ctx.lineTo(offsetX + 0.5, top + GRID_HEIGHT * CELL_SIZE);
      ctx.stroke();
    }

    for (let y = 0; y <= GRID_HEIGHT; y += 1) {
      const offsetY = top + y * CELL_SIZE;
      ctx.beginPath();
      ctx.moveTo(0, offsetY + 0.5);
      ctx.lineTo(GRID_WIDTH * CELL_SIZE, offsetY + 0.5);
      ctx.stroke();
    }
  }

  private drawSnake(snake: Snake): void {
    snake.segments.forEach((segment, index) => {
      this.context.fillStyle = index === 0 ? COLORS.snakeHead : COLORS.snakeBody;
      this.context.fillRect(
        segment.x * CELL_SIZE + 2,
        segment.y * CELL_SIZE + HUD_HEIGHT + 2,
        CELL_SIZE - 4,
        CELL_SIZE - 4,
      );
    });
  }

  private drawFood(food: Food): void {
    this.context.fillStyle = COLORS.food;
    this.context.fillRect(
      food.position.x * CELL_SIZE + 4,
      food.position.y * CELL_SIZE + HUD_HEIGHT + 4,
      CELL_SIZE - 8,
      CELL_SIZE - 8,
    );
  }

  private drawOverlay(gameState: GameState): void {
    const ctx = this.context;

    ctx.fillStyle = COLORS.overlay;
    ctx.fillRect(0, HUD_HEIGHT, CANVAS_WIDTH, CANVAS_HEIGHT - HUD_HEIGHT);

    ctx.fillStyle = COLORS.text;
    ctx.font = "bold 34px Trebuchet MS";
    ctx.textAlign = "center";

    const title = gameState === GameState.GameOver ? "GAME OVER" : "PAUSED";
    ctx.fillText(title, CANVAS_WIDTH / 2, HUD_HEIGHT + 200);

    ctx.font = "18px Trebuchet MS";
    const subtitle =
      gameState === GameState.GameOver ? "Press R to restart" : "Press P to continue";
    ctx.fillText(subtitle, CANVAS_WIDTH / 2, HUD_HEIGHT + 236);
  }

  private resizeCanvas = (): void => {
    const containerWidth = this.canvas.parentElement?.clientWidth ?? CANVAS_WIDTH;
    const scale = Math.min(containerWidth / CANVAS_WIDTH, 1.4);
    const pixelWidth = Math.floor(CANVAS_WIDTH * scale);
    const pixelHeight = Math.floor(CANVAS_HEIGHT * scale);

    this.canvas.style.width = `${pixelWidth}px`;
    this.canvas.style.height = `${pixelHeight}px`;

    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    if (ratio !== this.dpr) {
      this.dpr = ratio;
    }
  };

  private getContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Canvas 2D context is not available.");
    }

    return context;
  }
}
