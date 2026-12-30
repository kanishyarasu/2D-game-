import { GAME_STATES } from './states.js';
import { LEVELS } from './levels.js';
import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from './canvas.js';

/**
 * Core game controller managing state transitions, level selection, and render loop.
 */
export class Game {
  /**
   * @param {import('./canvas.js').CanvasManager} canvasManager
   */
  constructor(canvasManager) {
    this.canvasManager = canvasManager;
    this.ctx = canvasManager.ctx;
    this.state = GAME_STATES.MENU;
    this.currentLevelIndex = 0;
    this.rafId = null;
    this.lastTimestamp = 0;

    this.handleKeyDown = this.onKeyDown.bind(this);
    this.handlePointerDown = this.onPointerDown.bind(this);

    window.addEventListener('keydown', this.handleKeyDown);
    this.canvasManager.canvas.addEventListener('pointerdown', this.handlePointerDown);
  }

  get currentLevel() {
    return LEVELS[this.currentLevelIndex];
  }

  start() {
    this.lastTimestamp = performance.now();
    const loop = (timestamp) => {
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.1);
      this.lastTimestamp = timestamp;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  /**
   * @param {string} nextState
   */
  setState(nextState) {
    if (!Object.values(GAME_STATES).includes(nextState)) {
      return;
    }
    this.state = nextState;
  }

  /**
   * @param {number} index
   */
  startLevel(index) {
    if (index < 0 || index >= LEVELS.length) {
      return;
    }
    this.currentLevelIndex = index;
    this.setState(GAME_STATES.PLAYING);
  }

  nextLevel() {
    const nextIndex = this.currentLevelIndex + 1;
    if (nextIndex < LEVELS.length) {
      this.startLevel(nextIndex);
    } else {
      this.setState(GAME_STATES.MENU);
    }
  }

  onKeyDown(event) {
    const key = event.key.toLowerCase();

    if (this.state === GAME_STATES.MENU) {
      if (key === 'enter' || key === ' ') {
        this.startLevel(0);
      } else if (key === '1' || key === '2' || key === '3') {
        this.startLevel(Number(key) - 1);
      }
      return;
    }

    if (this.state === GAME_STATES.PLAYING) {
      if (key === 'p' || key === 'escape') {
        this.setState(GAME_STATES.PAUSED);
      }
      return;
    }

    if (this.state === GAME_STATES.PAUSED) {
      if (key === 'p' || key === 'escape') {
        this.setState(GAME_STATES.PLAYING);
      } else if (key === 'm') {
        this.setState(GAME_STATES.MENU);
      }
      return;
    }

    if (this.state === GAME_STATES.LEVEL_COMPLETE) {
      if (key === 'enter' || key === ' ') {
        this.nextLevel();
      } else if (key === 'm') {
        this.setState(GAME_STATES.MENU);
      }
      return;
    }

    if (this.state === GAME_STATES.GAME_OVER) {
      if (key === 'r' || key === 'enter' || key === ' ') {
        this.startLevel(this.currentLevelIndex);
      } else if (key === 'm') {
        this.setState(GAME_STATES.MENU);
      }
    }
  }

  onPointerDown() {
    if (this.state === GAME_STATES.MENU) {
      this.startLevel(0);
    } else if (this.state === GAME_STATES.PAUSED) {
      this.setState(GAME_STATES.PLAYING);
    } else if (this.state === GAME_STATES.LEVEL_COMPLETE) {
      this.nextLevel();
    } else if (this.state === GAME_STATES.GAME_OVER) {
      this.startLevel(this.currentLevelIndex);
    }
  }

  /**
   * @param {number} _dt
   */
  update(_dt) {
    // Gameplay update loop intentionally deferred.
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Base hillside backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    grad.addColorStop(0, '#2b5842');
    grad.addColorStop(1, '#193527');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    switch (this.state) {
      case GAME_STATES.MENU:
        this.renderMenu(ctx);
        break;
      case GAME_STATES.PLAYING:
        this.renderPlaying(ctx);
        break;
      case GAME_STATES.PAUSED:
        this.renderPlaying(ctx);
        this.renderOverlay(ctx, 'PAUSED', 'Press P / Esc or Click to Resume  •  M for Menu');
        break;
      case GAME_STATES.LEVEL_COMPLETE:
        this.renderPlaying(ctx);
        this.renderOverlay(
          ctx,
          'LEVEL COMPLETE',
          this.currentLevelIndex < LEVELS.length - 1
            ? 'Press Enter / Click for Next Level  •  M for Menu'
            : 'All 3 Levels Ready! Press Enter / Click for Menu'
        );
        break;
      case GAME_STATES.GAME_OVER:
        this.renderPlaying(ctx);
        this.renderOverlay(ctx, 'GAME OVER', 'Press R / Enter / Click to Retry  •  M for Menu');
        break;
    }
  }

  renderMenu(ctx) {
    ctx.save();
    ctx.textAlign = 'center';

    ctx.fillStyle = '#e8f5e9';
    ctx.font = 'bold 56px system-ui, sans-serif';
    ctx.fillText('Hillside Paddy Sluices', LOGICAL_WIDTH / 2, 180);

    ctx.fillStyle = '#a5d6a7';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('Press Enter / Click to Start Level 1, or press 1–3 to select a level', LOGICAL_WIDTH / 2, 235);

    const cardWidth = 320;
    const cardHeight = 160;
    const gap = 36;
    const totalWidth = LEVELS.length * cardWidth + (LEVELS.length - 1) * gap;
    const startX = (LOGICAL_WIDTH - totalWidth) / 2;
    const y = 310;

    LEVELS.forEach((level, idx) => {
      const x = startX + idx * (cardWidth + gap);
      ctx.fillStyle = 'rgba(16, 36, 26, 0.72)';
      ctx.strokeStyle = '#66bb6a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, cardWidth, cardHeight, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#81c784';
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.fillText(`LEVEL ${level.id}`, x + cardWidth / 2, y + 40);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(level.name, x + cardWidth / 2, y + 78);

      ctx.fillStyle = '#c8e6c9';
      ctx.font = '15px system-ui, sans-serif';
      ctx.fillText(level.subtitle, x + cardWidth / 2, y + 112);
      ctx.fillText(`${level.terraces} Terraces • ${level.sluices} Sluices`, x + cardWidth / 2, y + 138);
    });

    ctx.restore();
  }

  renderPlaying(ctx) {
    const level = this.currentLevel;
    ctx.save();

    // Top HUD bar
    ctx.fillStyle = 'rgba(12, 28, 20, 0.65)';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, 64);

    ctx.fillStyle = '#e8f5e9';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Level ${level.id}/3: ${level.name}`, 28, 40);

    ctx.fillStyle = '#a5d6a7';
    ctx.font = '16px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('P / Esc: Pause', LOGICAL_WIDTH - 28, 38);

    // Placeholder stage indicator
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(232, 245, 233, 0.85)';
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText(
      `Stage Ready — ${level.terraces} Terraces, ${level.sluices} Sluices`,
      LOGICAL_WIDTH / 2,
      LOGICAL_HEIGHT / 2
    );

    ctx.restore();
  }

  renderOverlay(ctx, title, subtitle) {
    ctx.save();
    ctx.fillStyle = 'rgba(8, 18, 13, 0.72)';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px system-ui, sans-serif';
    ctx.fillText(title, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 20);

    ctx.fillStyle = '#c8e6c9';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(subtitle, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 30);
    ctx.restore();
  }

  destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    window.removeEventListener('keydown', this.handleKeyDown);
    this.canvasManager.canvas.removeEventListener('pointerdown', this.handlePointerDown);
  }
}
