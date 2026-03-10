export const GRID_WIDTH = 20;
export const GRID_HEIGHT = 20;
export const CELL_SIZE = 24;
export const HUD_HEIGHT = 72;
export const INITIAL_TICK_MS = 150;
export const SPEED_INCREASE_INTERVAL = 5;
export const SPEED_STEP_MS = 10;
export const MIN_TICK_MS = 70;

export const COLORS = {
  background: "#08130f",
  boardInset: "#0c1c16",
  grid: "rgba(122, 168, 124, 0.12)",
  snakeHead: "#76ff7a",
  snakeBody: "#37c46a",
  food: "#ff5c5c",
  text: "#e8f7ea",
  textMuted: "#95b49b",
  overlay: "rgba(4, 8, 8, 0.7)",
} as const;

export const CANVAS_WIDTH = GRID_WIDTH * CELL_SIZE;
export const CANVAS_HEIGHT = GRID_HEIGHT * CELL_SIZE + HUD_HEIGHT;
