import { GAME_STATES } from './states.js';
import { LEVELS } from './levels.js';
import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from './canvas.js';
import { SoundManager } from './audio.js';
import { PaddyWorld } from './world.js';
import { Player } from './player.js';

const GRAVITY_DIRECTIONS = Object.freeze(['↓ Down', '← Left', '↑ Up', '→ Right']);
const STORAGE_KEY = 'hillside_paddy_sluices_progress';

/**
 * Core game controller managing state transitions, menu UI, and render loop.
 */
export class Game {
  /**
   * @param {import('./canvas.js').CanvasManager} canvasManager
   */
  constructor(canvasManager) {
    this.canvasManager = canvasManager;
    this.ctx = canvasManager.ctx;
    this.sound = new SoundManager();
    this.state = GAME_STATES.MENU;
    this.currentLevelIndex = 0;
    this.progress = this.loadProgress();
    this.unlockedLevelIndex = this.progress.unlockedLevelIndex;
    this.lastStars = 0;
    this.rafId = null;
    this.lastTimestamp = 0;
    this.elapsedTime = 0;

    // HUD & level state
    this.score = 0;
    this.moves = 0;
    this.waterLevel = 35;
    this.gravityIndex = 0;
    this.gravityDirection = GRAVITY_DIRECTIONS[0];
    this.gravityWarning = 'Gravity Shift in 5 actions';
    this.gravityTransition = 0;
    this.playerStatus = 'Ready';
    this.gameOverReason = '';
    this.world = new PaddyWorld(this.currentLevelIndex);
    this.player = new Player();
    this.player.spawnForLevel(this.currentLevelIndex, this.world.terraces);
    this.keysPressed = new Set();
    this.touchDir = 0;

    this.handleKeyDown = this.onKeyDown.bind(this);
    this.handleKeyUp = this.onKeyUp.bind(this);
    this.handlePointerDown = this.onPointerDown.bind(this);

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.canvasManager.canvas.addEventListener('pointerdown', this.handlePointerDown);

    this.setupUI();
    this.syncUI();
  }

  get currentLevel() {
    return LEVELS[this.currentLevelIndex];
  }

  setupUI() {
    this.menuScreen = document.getElementById('menu-screen');
    this.levelModal = document.getElementById('level-select-modal');
    this.instructionsModal = document.getElementById('instructions-modal');
    this.levelCardsContainer = document.getElementById('level-cards-container');
    this.gameplayHud = document.getElementById('gameplay-hud');
    this.stateModal = document.getElementById('state-modal');
    this.stateModalTitle = document.getElementById('state-modal-title');
    this.stateModalReason = document.getElementById('state-modal-reason');
    this.stateBtnResume = document.getElementById('state-btn-resume');
    this.stateBtnRetry = document.getElementById('state-btn-retry');
    this.stateBtnMenu = document.getElementById('state-btn-menu');

    const btnPlay = document.getElementById('btn-play');
    const btnLevels = document.getElementById('btn-levels');
    const btnInstructions = document.getElementById('btn-instructions');
    const btnSound = document.getElementById('btn-sound');
    const btnCloseLevels = document.getElementById('btn-close-levels');
    const btnCloseInstructions = document.getElementById('btn-close-instructions');

    const hudBtnPause = document.getElementById('hud-btn-pause');
    const hudBtnRestart = document.getElementById('hud-btn-restart');
    const hudBtnSound = document.getElementById('hud-btn-sound');

    const bindHover = (el) => {
      el?.addEventListener('mouseenter', () => this.sound.playHover());
    };

    [
      btnPlay,
      btnLevels,
      btnInstructions,
      btnSound,
      btnCloseLevels,
      btnCloseInstructions,
      hudBtnPause,
      hudBtnRestart,
      hudBtnSound,
    ].forEach(bindHover);

    btnPlay?.addEventListener('click', () => {
      this.sound.playClick();
      this.startLevel(0);
    });

    btnLevels?.addEventListener('click', () => {
      this.sound.playClick();
      this.openModal(this.levelModal);
    });

    btnInstructions?.addEventListener('click', () => {
      this.sound.playClick();
      this.openModal(this.instructionsModal);
    });

    btnSound?.addEventListener('click', () => {
      const enabled = this.sound.toggle();
      this.updateSoundButtons(enabled);
    });

    hudBtnPause?.addEventListener('click', () => {
      this.sound.playClick();
      if (this.state === GAME_STATES.PLAYING) {
        this.setState(GAME_STATES.PAUSED);
      } else if (this.state === GAME_STATES.PAUSED) {
        this.setState(GAME_STATES.PLAYING);
      }
    });

    hudBtnRestart?.addEventListener('click', () => {
      this.sound.playClick();
      this.startLevel(this.currentLevelIndex);
    });

    hudBtnSound?.addEventListener('click', () => {
      const enabled = this.sound.toggle();
      this.updateSoundButtons(enabled);
    });

    const hudVolume = document.getElementById('hud-volume');
    if (hudVolume) {
      hudVolume.value = String(this.sound.volume);
      hudVolume.addEventListener('input', (e) => {
        this.sound.setVolume(Number(e.target.value));
      });
    }
    this.updateSoundButtons(this.sound.enabled);

    const touchLeft = document.getElementById('touch-left');
    const touchRight = document.getElementById('touch-right');
    const touchRotate = document.getElementById('touch-rotate');

    const bindTouchMove = (el, dir) => {
      el?.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.touchDir = dir;
      });
      const stop = () => {
        if (this.touchDir === dir) this.touchDir = 0;
      };
      el?.addEventListener('pointerup', stop);
      el?.addEventListener('pointercancel', stop);
      el?.addEventListener('pointerleave', stop);
    };

    bindTouchMove(touchLeft, -1);
    bindTouchMove(touchRight, 1);
    touchRotate?.addEventListener('click', () => this.rotateSelectedPrism());

    this.stateBtnResume?.addEventListener('click', () => {
      this.sound.playClick();
      if (this.state === GAME_STATES.PAUSED) {
        this.setState(GAME_STATES.PLAYING);
      }
    });

    this.stateBtnRetry?.addEventListener('click', () => {
      this.sound.playClick();
      this.startLevel(this.currentLevelIndex);
    });

    this.stateBtnMenu?.addEventListener('click', () => {
      this.sound.playClick();
      this.setState(GAME_STATES.MENU);
    });

    btnCloseLevels?.addEventListener('click', () => {
      this.sound.playClick();
      this.closeModals();
    });

    btnCloseInstructions?.addEventListener('click', () => {
      this.sound.playClick();
      this.closeModals();
    });

    const btnSkipTutorial = document.getElementById('btn-skip-tutorial');
    btnSkipTutorial?.addEventListener('click', () => {
      this.sound.playClick();
      this.closeModals();
      this.startLevel(0);
    });

    const btnResetProgress = document.getElementById('btn-reset-progress');
    btnResetProgress?.addEventListener('click', () => {
      this.sound.playClick();
      if (window.confirm('Reset all saved scores, stars, and unlocked levels?')) {
        this.resetProgress();
      }
    });

    this.renderLevelCards();
  }

  renderLevelCards() {
    if (!this.levelCardsContainer) return;
    this.levelCardsContainer.innerHTML = '';

    LEVELS.forEach((level, index) => {
      const locked = index > this.unlockedLevelIndex;
      const best = this.progress.bestScores[index] || 0;
      const stars = this.progress.stars[index] || 0;
      const starText = '★'.repeat(stars) + '☆'.repeat(3 - stars);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'level-card';
      card.disabled = locked;
      card.style.opacity = locked ? '0.55' : '1';
      card.style.cursor = locked ? 'not-allowed' : 'pointer';
      card.innerHTML = `
        <span class="level-tag">Level ${level.id}${locked ? ' • Locked' : ` • ${starText}`}</span>
        <span class="level-name">${level.name}</span>
        <span class="level-meta">${level.terraces} Terraces • Best: ${best}</span>
      `;
      if (!locked) {
        card.addEventListener('mouseenter', () => this.sound.playHover());
        card.addEventListener('click', () => {
          this.sound.playClick();
          this.closeModals();
          this.startLevel(index);
        });
      }
      this.levelCardsContainer.appendChild(card);
    });
  }

  updateSoundButtons(enabled) {
    const btnSound = document.getElementById('btn-sound');
    const iconOn = document.getElementById('icon-sound-on');
    const iconOff = document.getElementById('icon-sound-off');
    const label = document.getElementById('label-sound');

    btnSound?.setAttribute('aria-pressed', String(enabled));
    iconOn?.classList.toggle('hidden', !enabled);
    iconOff?.classList.toggle('hidden', enabled);
    if (label) {
      label.textContent = enabled ? 'Sound: On' : 'Sound: Off';
    }

    const hudBtnSound = document.getElementById('hud-btn-sound');
    const hudIconOn = document.getElementById('hud-icon-sound-on');
    const hudIconOff = document.getElementById('hud-icon-sound-off');
    hudBtnSound?.setAttribute('aria-pressed', String(enabled));
    hudIconOn?.classList.toggle('hidden', !enabled);
    hudIconOff?.classList.toggle('hidden', enabled);
  }

  openModal(modal) {
    this.menuScreen?.classList.add('hidden');
    this.levelModal?.classList.add('hidden');
    this.instructionsModal?.classList.add('hidden');
    modal?.classList.remove('hidden');
  }

  closeModals() {
    this.levelModal?.classList.add('hidden');
    this.instructionsModal?.classList.add('hidden');
    if (this.state === GAME_STATES.MENU) {
      this.menuScreen?.classList.remove('hidden');
    }
  }

  syncUI() {
    const inMenu = this.state === GAME_STATES.MENU;
    if (inMenu) {
      this.menuScreen?.classList.remove('hidden');
      this.gameplayHud?.classList.add('hidden');
      this.stateModal?.classList.add('hidden');
    } else {
      this.menuScreen?.classList.add('hidden');
      this.levelModal?.classList.add('hidden');
      this.instructionsModal?.classList.add('hidden');
      this.gameplayHud?.classList.remove('hidden');

      if (this.state === GAME_STATES.PAUSED) {
        this.stateModal?.classList.remove('hidden');
        if (this.stateModalTitle) this.stateModalTitle.textContent = 'PAUSED';
        if (this.stateModalReason) this.stateModalReason.textContent = 'Game paused. Take a breather.';
        this.stateBtnResume?.classList.remove('hidden');
        if (this.stateBtnRetry) this.stateBtnRetry.textContent = 'Restart';
      } else if (this.state === GAME_STATES.GAME_OVER) {
        this.stateModal?.classList.remove('hidden');
        if (this.stateModalTitle) this.stateModalTitle.textContent = 'GAME OVER';
        if (this.stateModalReason) this.stateModalReason.textContent = this.gameOverReason || 'Try again!';
        this.stateBtnResume?.classList.add('hidden');
        if (this.stateBtnRetry) this.stateBtnRetry.textContent = 'Retry';
      } else {
        this.stateModal?.classList.add('hidden');
      }

      this.updateHUD();
    }
  }

  updateHUD() {
    const level = this.currentLevel;
    const elLevel = document.getElementById('hud-level');
    const elScore = document.getElementById('hud-score');
    const elMoves = document.getElementById('hud-moves');
    const elWaterFill = document.getElementById('hud-water-fill');
    const elWaterText = document.getElementById('hud-water-text');
    const elGravity = document.getElementById('hud-gravity');
    const elWarning = document.getElementById('hud-warning-text');
    const elStatus = document.getElementById('hud-player-status');
    const elObjectives = document.getElementById('hud-objectives');

    if (elLevel) elLevel.textContent = `${level.id}/${LEVELS.length}`;
    if (elScore) elScore.textContent = String(this.score);
    if (elMoves) elMoves.textContent = String(this.moves);
    const roundedWater = Math.round(this.waterLevel);
    if (roundedWater !== this.lastDisplayedWater) {
      this.lastDisplayedWater = roundedWater;
      if (elWaterFill) elWaterFill.style.width = `${Math.max(0, Math.min(100, roundedWater))}%`;
      if (elWaterText) elWaterText.textContent = `${roundedWater}%`;
    }
    if (elGravity) elGravity.textContent = this.gravityDirection;
    if (elWarning) elWarning.textContent = this.gravityWarning;
    if (elStatus) {
      const statusText = this.state === GAME_STATES.PAUSED ? 'Paused' : this.playerStatus;
      elStatus.textContent = `Status: ${statusText}`;
    }
    if (elObjectives) {
      elObjectives.textContent = `Objective: Fill ${level.terraces} terraces • ${level.sluices} sluices • Par ${level.parTimeSeconds}s`;
    }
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
    this.sound.setPaused(nextState === GAME_STATES.PAUSED || nextState === GAME_STATES.GAME_OVER);
    this.syncUI();
  }

  /**
   * @param {number} index
   */
  startLevel(index) {
    if (index < 0 || index >= LEVELS.length) {
      return;
    }
    this.currentLevelIndex = index;
    this.score = 0;
    this.moves = 0;
    this.waterLevel = 35;
    this.gravityIndex = 0;
    this.gravityDirection = GRAVITY_DIRECTIONS[0];
    this.gravityWarning = 'Gravity Shift in 5 actions';
    this.gravityTransition = 0;
    this.playerStatus = 'Ready';
    this.gameOverReason = '';
    this.world = new PaddyWorld(index);
    this.player.spawnForLevel(index, this.world.terraces);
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
      if (key === 'escape') {
        this.closeModals();
      }
      return;
    }

    if (this.state === GAME_STATES.PLAYING) {
      this.keysPressed.add(key);
      if (key === 'p' || key === 'escape') {
        this.setState(GAME_STATES.PAUSED);
      } else if (key === 'tab') {
        event.preventDefault();
        this.world.cycleSelectedPrism(1);
        this.sound.playHover();
      } else if (key === 'r' || key === ' ' || key === 'enter') {
        event.preventDefault();
        this.rotateSelectedPrism();
      } else if (key === 'arrowdown' || key === 's') {
        event.preventDefault();
        if (this.player.currentTerraceIndex < this.world.terraces.length - 1) {
          this.player.currentTerraceIndex += 1;
          this.player.clampToTerrace(this.world.terraces[this.player.currentTerraceIndex]);
          this.sound.playWaterSplash();
        }
      } else if (key === 'arrowup' || key === 'w') {
        event.preventDefault();
        if (this.player.currentTerraceIndex > 0) {
          this.player.currentTerraceIndex -= 1;
          this.player.clampToTerrace(this.world.terraces[this.player.currentTerraceIndex]);
          this.sound.playWaterSplash();
        }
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

  onKeyUp(event) {
    this.keysPressed.delete(event.key.toLowerCase());
  }

  onPointerDown(event) {
    if (this.state === GAME_STATES.PLAYING) {
      const rect = this.canvasManager.canvas.getBoundingClientRect();
      const lx = ((event.clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
      const ly = ((event.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;

      if (this.world.selectPrismAt(lx, ly)) {
        this.rotateSelectedPrism();
      }
      return;
    }

    if (this.state === GAME_STATES.PAUSED) {
      this.setState(GAME_STATES.PLAYING);
    } else if (this.state === GAME_STATES.LEVEL_COMPLETE) {
      this.nextLevel();
    } else if (this.state === GAME_STATES.GAME_OVER) {
      this.startLevel(this.currentLevelIndex);
    }
  }

  rotateSelectedPrism() {
    if (this.state !== GAME_STATES.PLAYING) return;
    if (this.world.rotateSelectedPrism()) {
      this.moves += 1;
      this.checkGravityShift();
      this.sound.playPrismRotate();
      this.sound.playPeriscope();
      this.updateHUD();
    }
  }

  checkGravityShift() {
    const remainder = this.moves % 5;
    if (this.moves > 0 && remainder === 0) {
      this.gravityIndex = (this.gravityIndex + 1) % GRAVITY_DIRECTIONS.length;
      this.gravityDirection = GRAVITY_DIRECTIONS[this.gravityIndex];
      this.gravityWarning = `Gravity Shifted: ${this.gravityDirection}`;
      this.gravityTransition = 1;
      this.waterLevel = Math.min(100, this.waterLevel + 10);
      this.world.setGravity(this.gravityIndex);
    } else {
      const remaining = 5 - remainder;
      this.gravityWarning =
        remaining <= 2
          ? `⚠ Gravity Shift in ${remaining} ${remaining === 1 ? 'action' : 'actions'}!`
          : `Gravity Shift in ${remaining} actions`;
    }
  }

  update(dt) {
    if (this.state !== GAME_STATES.PLAYING) {
      return;
    }

    this.elapsedTime += dt;
    if (this.gravityTransition > 0) {
      this.gravityTransition = Math.max(0, this.gravityTransition - dt * 2.5);
    }
    let moveDir = this.touchDir;
    if (this.keysPressed.has('arrowleft') || this.keysPressed.has('a')) moveDir -= 1;
    if (this.keysPressed.has('arrowright') || this.keysPressed.has('d')) moveDir += 1;
    moveDir = Math.max(-1, Math.min(1, moveDir));

    this.player.vx = moveDir * this.player.speed;
    this.player.update(dt, this.world.terraces, this.world);
    this.world.update(dt);
    this.world.updateSentries(dt);

    // Monsoon water rise & sluice redirection
    const openSluices = this.world.getOpenSluiceCount();
    const riseRate = Math.max(0.8, 3.2 - openSluices * 0.8);
    this.waterLevel = Math.min(100, this.waterLevel + riseRate * dt);
    this.world.updateOverflowState(this.waterLevel);
    this.playerStatus = this.waterLevel >= 80 ? 'Overflow Risk!' : openSluices > 0 ? 'Sluices Redirecting' : 'Monsoon Rising';
    this.updateHUD();

    if (this.waterLevel >= 100 || this.world.isPlayerInOverflowZone(this.player, this.waterLevel)) {
      this.playerStatus = 'Overflow!';
      this.gameOverReason = 'Terrace monsoon water overflowed!';
      this.sound.playWaterSplash();
      this.setState(GAME_STATES.GAME_OVER);
      return;
    }

    if (this.world.checkSentryDetection(this.player)) {
      this.playerStatus = 'Caught!';
      this.gameOverReason = 'Caught by a patrolling sentry!';
      this.sound.playSentryAlert();
      this.setState(GAME_STATES.GAME_OVER);
      return;
    }

    if (this.world.areObjectivesComplete() && this.world.isPlayerAtExit(this.player)) {
      this.completeCurrentLevel();
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    this.renderPaddyBackdrop(ctx);

    switch (this.state) {
      case GAME_STATES.MENU:
        break;
      case GAME_STATES.PLAYING:
        this.renderPlaying(ctx);
        break;
      case GAME_STATES.PAUSED:
        this.renderPlaying(ctx);
        this.renderOverlay(ctx, 'PAUSED', 'Press P / Esc or Click to Resume  •  M for Menu');
        break;
      case GAME_STATES.LEVEL_COMPLETE: {
        this.renderPlaying(ctx);
        const starText = '★'.repeat(this.lastStars) + '☆'.repeat(3 - this.lastStars);
        this.renderOverlay(
          ctx,
          this.currentLevelIndex < LEVELS.length - 1 ? `LEVEL COMPLETE  ${starText}` : `VICTORY!  ${starText}`,
          this.currentLevelIndex < LEVELS.length - 1
            ? `Score: ${this.score} • Total: ${this.progress.totalScore} • Click for Next Level`
            : `All 3 Terraces Mastered! Score: ${this.score} • Total: ${this.progress.totalScore}`
        );
        break;
      }
      case GAME_STATES.GAME_OVER:
        this.renderPlaying(ctx);
        this.renderOverlay(ctx, 'GAME OVER', 'Press R / Enter / Click to Retry  •  M for Menu');
        break;
    }
  }

  renderPaddyBackdrop(ctx) {
    // Soft morning sky
    const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT * 0.45);
    sky.addColorStop(0, '#a6ddf0');
    sky.addColorStop(1, '#f6f1e3');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Distant misty hills
    ctx.fillStyle = '#5f8d54';
    ctx.beginPath();
    ctx.moveTo(0, 260);
    ctx.quadraticCurveTo(320, 170, 640, 235);
    ctx.quadraticCurveTo(960, 290, LOGICAL_WIDTH, 200);
    ctx.lineTo(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.lineTo(0, LOGICAL_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Terraced paddy layers (paddy green + water blue + earthy brown bunds)
    const terraces = [
      { y: 290, curve: -32, paddy: '#4a7c38', water: '#3b8fb0' },
      { y: 385, curve: 28, paddy: '#3d6e2f', water: '#2b7a9b' },
      { y: 490, curve: -24, paddy: '#2d5a27', water: '#236987' },
      { y: 600, curve: 20, paddy: '#1f3f1b', water: '#1e5f7a' },
    ];

    terraces.forEach((t, idx) => {
      // Water-filled terrace basin
      ctx.fillStyle = t.water;
      ctx.beginPath();
      ctx.moveTo(0, t.y);
      ctx.quadraticCurveTo(LOGICAL_WIDTH * 0.5, t.y + t.curve, LOGICAL_WIDTH, t.y - 10);
      ctx.lineTo(LOGICAL_WIDTH, LOGICAL_HEIGHT);
      ctx.lineTo(0, LOGICAL_HEIGHT);
      ctx.closePath();
      ctx.fill();

      // Gentle animated water shimmer
      const shimmerOffset = Math.sin(this.elapsedTime * 1.4 + idx) * 14;
      ctx.strokeStyle = 'rgba(246, 241, 227, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(140 + shimmerOffset, t.y + 34);
      ctx.lineTo(360 + shimmerOffset, t.y + 34);
      ctx.moveTo(760 - shimmerOffset, t.y + 42);
      ctx.lineTo(1040 - shimmerOffset, t.y + 42);
      ctx.stroke();

      // Paddy grass bank
      ctx.fillStyle = t.paddy;
      ctx.beginPath();
      ctx.moveTo(0, t.y + 52);
      ctx.quadraticCurveTo(LOGICAL_WIDTH * 0.5, t.y + 52 + t.curve, LOGICAL_WIDTH, t.y + 42);
      ctx.lineTo(LOGICAL_WIDTH, LOGICAL_HEIGHT);
      ctx.lineTo(0, LOGICAL_HEIGHT);
      ctx.closePath();
      ctx.fill();

      // Earthy brown bund ridge
      ctx.strokeStyle = '#5c4033';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, t.y);
      ctx.quadraticCurveTo(LOGICAL_WIDTH * 0.5, t.y + t.curve, LOGICAL_WIDTH, t.y - 10);
      ctx.stroke();
    });
  }

  renderPlaying(ctx) {
    ctx.save();
    if (this.gravityTransition > 0) {
      const pulse = Math.sin(this.gravityTransition * Math.PI) * 0.012;
      ctx.translate(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2);
      ctx.scale(1 + pulse, 1 - pulse);
      ctx.translate(-LOGICAL_WIDTH / 2, -LOGICAL_HEIGHT / 2);
    }
    this.world.render(ctx, this.elapsedTime, this.waterLevel);
    this.player.render(ctx);
    ctx.restore();
  }

  renderOverlay(ctx, title, subtitle) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 34, 18, 0.72)';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f6f1e3';
    ctx.font = 'bold 48px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(title, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 20);

    ctx.fillStyle = '#a6ddf0';
    ctx.font = '20px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(subtitle, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 30);
    ctx.restore();
  }

  completeCurrentLevel() {
    const objectivePoints = 500;
    const actionBonus = Math.max(0, 200 - this.moves * 15);
    const stealthBonus = 150;
    const waterBonus = this.waterLevel < 80 ? 150 : 50;

    this.score = objectivePoints + actionBonus + stealthBonus + waterBonus;
    this.lastStars = this.score >= 850 ? 3 : this.score >= 680 ? 2 : 1;

    const idx = this.currentLevelIndex;
    if (this.score > (this.progress.bestScores[idx] || 0)) {
      this.progress.bestScores[idx] = this.score;
    }
    if (this.lastStars > (this.progress.stars[idx] || 0)) {
      this.progress.stars[idx] = this.lastStars;
    }
    this.progress.totalScore = this.progress.bestScores.reduce((sum, s) => sum + s, 0);

    if (idx + 1 > this.unlockedLevelIndex) {
      this.unlockedLevelIndex = Math.min(LEVELS.length - 1, idx + 1);
      this.progress.unlockedLevelIndex = this.unlockedLevelIndex;
    }

    this.saveProgress();
    const btnResetProgress = document.getElementById('btn-reset-progress');
    btnResetProgress?.addEventListener('click', () => {
      this.sound.playClick();
      if (window.confirm('Reset all saved scores, stars, and unlocked levels?')) {
        this.resetProgress();
      }
    });

    this.renderLevelCards();
    this.updateHUD();
    this.playerStatus = 'Complete!';
    this.sound.playLevelComplete();
    this.setState(GAME_STATES.LEVEL_COMPLETE);
  }

  resetProgress() {
    this.progress = {
      bestScores: [0, 0, 0],
      stars: [0, 0, 0],
      totalScore: 0,
      unlockedLevelIndex: 0,
    };
    this.unlockedLevelIndex = 0;
    this.saveProgress();
    this.renderLevelCards();
  }

  loadProgress() {
    const fallback = {
      bestScores: [0, 0, 0],
      stars: [0, 0, 0],
      totalScore: 0,
      unlockedLevelIndex: 0,
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      const bestScores = [0, 1, 2].map((i) => Number(parsed.bestScores?.[i]) || 0);
      const stars = [0, 1, 2].map((i) => Math.max(0, Math.min(3, Number(parsed.stars?.[i]) || 0)));
      return {
        bestScores,
        stars,
        totalScore: bestScores.reduce((sum, s) => sum + s, 0),
        unlockedLevelIndex: Math.max(0, Math.min(LEVELS.length - 1, Number(parsed.unlockedLevelIndex) || 0)),
      };
    } catch {
      return fallback;
    }
  }

  saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }

  destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.canvasManager.canvas.removeEventListener('pointerdown', this.handlePointerDown);
  }
}
