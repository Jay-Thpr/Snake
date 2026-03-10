import {
  GRID_HEIGHT,
  GRID_WIDTH,
  INITIAL_TICK_MS,
  MIN_TICK_MS,
  SPEED_INCREASE_INTERVAL,
  SPEED_STEP_MS,
} from "./constants";
import { Food } from "./food";
import { InputHandler } from "./input";
import { Renderer } from "./renderer";
import { Snake } from "./snake";
import { Direction, GameState, Segment, positionsEqual } from "./utils";

const HIGH_SCORE_STORAGE_KEY = "snake-high-score";

export class Game {
  private readonly renderer: Renderer;
  private readonly input: InputHandler;
  private snake: Snake;
  private food: Food;
  private score = 0;
  private highScore = this.loadHighScore();
  private gameState = GameState.Running;
  private tickMs = INITIAL_TICK_MS;
  private animationFrameId = 0;
  private lastFrameTime = 0;
  private accumulatedTime = 0;

  constructor(container: HTMLElement) {
    this.renderer = new Renderer(container);
    this.snake = this.createInitialSnake();
    this.food = new Food({ x: 0, y: 0 });
    this.food.spawnRandom(GRID_WIDTH, GRID_HEIGHT, (position) => this.snake.occupies(position));

    this.input = new InputHandler(
      (direction) => this.snake.setDirection(direction),
      () => this.restart(),
      () => this.togglePause(),
    );

    this.render();
  }

  start(): void {
    this.animationFrameId = window.requestAnimationFrame(this.loop);
  }

  dispose(): void {
    window.cancelAnimationFrame(this.animationFrameId);
    this.input.dispose();
    this.renderer.dispose();
  }

  private loop = (timestamp: number): void => {
    if (this.lastFrameTime === 0) {
      this.lastFrameTime = timestamp;
    }

    const delta = timestamp - this.lastFrameTime;
    this.lastFrameTime = timestamp;

    if (this.gameState === GameState.Running) {
      this.accumulatedTime += delta;

      while (this.accumulatedTime >= this.tickMs) {
        this.update();
        this.accumulatedTime -= this.tickMs;
      }
    }

    this.render();
    this.animationFrameId = window.requestAnimationFrame(this.loop);
  };

  private update(): void {
    this.input.setNextDirection(this.snake.direction);
    this.snake.move();

    if (this.hitWall() || this.snake.checkSelfCollision()) {
      this.gameState = GameState.GameOver;
      return;
    }

    if (positionsEqual(this.snake.head, this.food.position)) {
      this.score += 1;
      this.snake.grow();
      this.tickMs = Math.max(
        INITIAL_TICK_MS - Math.floor(this.score / SPEED_INCREASE_INTERVAL) * SPEED_STEP_MS,
        MIN_TICK_MS,
      );
      this.food.spawnRandom(GRID_WIDTH, GRID_HEIGHT, (position) => this.snake.occupies(position));
      this.persistHighScore();
    }
  }

  private render(): void {
    this.renderer.render({
      snake: this.snake,
      food: this.food,
      score: this.score,
      highScore: this.highScore,
      gameState: this.gameState,
    });
  }

  private restart(): void {
    this.score = 0;
    this.tickMs = INITIAL_TICK_MS;
    this.gameState = GameState.Running;
    this.accumulatedTime = 0;
    this.lastFrameTime = 0;
    this.snake = this.createInitialSnake();
    this.food.spawnRandom(GRID_WIDTH, GRID_HEIGHT, (position) => this.snake.occupies(position));
    this.render();
  }

  private togglePause(): void {
    if (this.gameState === GameState.GameOver) {
      return;
    }

    this.gameState =
      this.gameState === GameState.Running ? GameState.Paused : GameState.Running;
  }

  private hitWall(): boolean {
    return (
      this.snake.head.x < 0 ||
      this.snake.head.x >= GRID_WIDTH ||
      this.snake.head.y < 0 ||
      this.snake.head.y >= GRID_HEIGHT
    );
  }

  private createInitialSnake(): Snake {
    const centerX = Math.floor(GRID_WIDTH / 2);
    const centerY = Math.floor(GRID_HEIGHT / 2);
    const segments: Segment[] = [
      { x: centerX, y: centerY },
      { x: centerX - 1, y: centerY },
      { x: centerX - 2, y: centerY },
    ];

    return new Snake(segments, Direction.Right);
  }

  private loadHighScore(): number {
    const storedValue = window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
    const parsed = Number(storedValue);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  private persistHighScore(): void {
    if (this.score <= this.highScore) {
      return;
    }

    this.highScore = this.score;
    window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(this.highScore));
  }
}
