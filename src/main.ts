import { Game } from "./game";

const app = document.querySelector<HTMLElement>("#app");

if (!app) {
  throw new Error("App container was not found.");
}

const game = new Game(app);
game.start();

window.addEventListener("beforeunload", () => {
  game.dispose();
});
