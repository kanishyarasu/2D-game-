import { CanvasManager } from './canvas.js';
import { Game } from './game.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error('Could not find #game-canvas element.');
  }

  const canvasManager = new CanvasManager(canvas);
  const game = new Game(canvasManager);
  game.start();
});
