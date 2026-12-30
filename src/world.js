import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from './canvas.js';
import { Sentry } from './sentry.js';

/**
 * Renders the 2D hillside paddy terrace environment for the active level.
 * Playable bounds are kept within y: [95, 645] and x: [60, 1220] so nothing
 * is covered by the top or bottom HUD bars.
 */
export class PaddyWorld {
  /**
   * @param {number} levelIndex
   */
  constructor(levelIndex = 0) {
    this.levelIndex = levelIndex;
    this.buildLayout(levelIndex);
  }

  buildLayout(levelIndex) {
    if (levelIndex === 0) {
      // Level 1: Introduce prism rotation, periscope vision, and basic navigation
      this.terraces = [
        { x: 100, y: 185, w: 360, h: 34 },
        { x: 490, y: 295, w: 360, h: 34 },
        { x: 660, y: 495, w: 480, h: 34 },
      ];
      this.waterPaths = [
        { x1: 420, y1: 185, x2: 520, y2: 295 },
        { x1: 790, y1: 329, x2: 720, y2: 495 },
      ];
      this.sluices = [
        { x: 405, y: 157, w: 30, h: 28, open: true },
        { x: 775, y: 267, w: 30, h: 28, open: true },
      ];
      this.safeCorridors = [
        { x: 130, y: 165, w: 220, h: 20 },
        { x: 530, y: 275, w: 220, h: 20 },
        { x: 710, y: 475, w: 260, h: 20 },
      ];
      this.hiddenPaths = [
        { x: 380, y: 230, w: 110, h: 22, revealed: false, safe: true, flooded: false },
      ];
      this.obstacles = [
        { type: 'boulder', x: 290, y: 162, r: 18 },
      ];
      this.prismStalks = [
        { x: 200, y: 135, h: 50, angle: 0 },
        { x: 640, y: 245, h: 50, angle: 90 },
      ];
      this.periscopes = [
        { x: 560, y: 257, dir: 1 },
      ];
      this.sentries = [];
      this.exitPoint = { x: 1055, y: 443, w: 54, h: 52 };
    } else if (levelIndex === 1) {
      // Level 2: Introduce sentry patrols, gravity shifts, and water challenges
      this.terraces = [
        { x: 90, y: 175, w: 340, h: 34 },
        { x: 460, y: 255, w: 370, h: 34 },
        { x: 850, y: 350, w: 340, h: 34 },
        { x: 180, y: 450, w: 420, h: 34 },
        { x: 640, y: 545, w: 510, h: 34 },
      ];
      this.waterPaths = [
        { x1: 390, y1: 175, x2: 490, y2: 255 },
        { x1: 790, y1: 255, x2: 880, y2: 350 },
        { x1: 880, y1: 384, x2: 540, y2: 450 },
        { x1: 540, y1: 484, x2: 680, y2: 545 },
      ];
      this.sluices = [
        { x: 375, y: 147, w: 30, h: 28, open: true },
        { x: 775, y: 227, w: 30, h: 28, open: false },
        { x: 520, y: 422, w: 30, h: 28, open: true },
      ];
      this.safeCorridors = [
        { x: 110, y: 155, w: 220, h: 20 },
        { x: 500, y: 235, w: 220, h: 20 },
        { x: 690, y: 525, w: 260, h: 20 },
      ];
      this.hiddenPaths = [
        { x: 340, y: 295, w: 120, h: 22, revealed: false, safe: true, flooded: false },
        { x: 590, y: 465, w: 90, h: 22, revealed: false, safe: false, flooded: false },
      ];
      this.obstacles = [
        { type: 'boulder', x: 260, y: 152, r: 20 },
        { type: 'stake', x: 640, y: 223, w: 18, h: 32 },
        { type: 'boulder', x: 980, y: 327, r: 22 },
      ];
      this.prismStalks = [
        { x: 180, y: 125, h: 50, angle: 0 },
        { x: 910, y: 300, h: 50, angle: 90 },
        { x: 420, y: 400, h: 50, angle: 180 },
      ];
      this.periscopes = [
        { x: 560, y: 217, dir: 1 },
        { x: 760, y: 507, dir: -1 },
      ];
      this.sentries = [
        new Sentry({ x: 520, y: 255, minX: 485, maxX: 610, speed: 60, dir: 1, range: 85 }),
      ];
      this.exitPoint = { x: 1065, y: 493, w: 54, h: 52 };
    } else {
      // Level 3: Final challenge combining all mechanics with harder puzzles and hazards
      this.terraces = [
        { x: 80, y: 165, w: 360, h: 34 },
        { x: 470, y: 250, w: 350, h: 34 },
        { x: 840, y: 340, w: 360, h: 34 },
        { x: 140, y: 440, w: 440, h: 34 },
        { x: 630, y: 545, w: 530, h: 34 },
      ];
      this.waterPaths = [
        { x1: 400, y1: 165, x2: 500, y2: 250 },
        { x1: 790, y1: 250, x2: 880, y2: 340 },
        { x1: 880, y1: 374, x2: 520, y2: 440 },
        { x1: 520, y1: 474, x2: 670, y2: 545 },
      ];
      this.sluices = [
        { x: 385, y: 137, w: 30, h: 28, open: false },
        { x: 775, y: 222, w: 30, h: 28, open: false },
        { x: 505, y: 412, w: 30, h: 28, open: true },
      ];
      this.safeCorridors = [
        { x: 100, y: 145, w: 200, h: 20 },
        { x: 500, y: 230, w: 200, h: 20 },
        { x: 680, y: 525, w: 240, h: 20 },
      ];
      this.hiddenPaths = [
        { x: 340, y: 295, w: 120, h: 22, revealed: false, safe: true, flooded: false },
        { x: 590, y: 465, w: 90, h: 22, revealed: false, safe: false, flooded: false },
      ];
      this.obstacles = [
        { type: 'boulder', x: 255, y: 142, r: 20 },
        { type: 'stake', x: 640, y: 218, w: 18, h: 32 },
        { type: 'boulder', x: 980, y: 317, r: 22 },
        { type: 'stake', x: 320, y: 408, w: 18, h: 32 },
      ];
      this.prismStalks = [
        { x: 175, y: 115, h: 50, angle: 90 },
        { x: 910, y: 290, h: 50, angle: 180 },
        { x: 420, y: 390, h: 50, angle: 270 },
      ];
      this.periscopes = [
        { x: 560, y: 212, dir: 1 },
        { x: 760, y: 507, dir: -1 },
      ];
      this.sentries = [
        new Sentry({ x: 515, y: 250, minX: 490, maxX: 610, speed: 70, dir: 1, range: 90 }),
        new Sentry({ x: 760, y: 545, minX: 670, maxX: 980, speed: 82, dir: -1, range: 100 }),
      ];
      this.exitPoint = { x: 1075, y: 493, w: 54, h: 52 };
    }

    this.selectedPrismIndex = 0;
    this.visionBeams = [];
    this.splashes = [];
    this.gravityIndex = 0; // 0: Down, 1: Left, 2: Up, 3: Right
    this.prismStalks.forEach((p) => {
      p.displayAngle = p.angle;
    });
    this.periscopes.forEach((peri) => {
      peri.pulse = 0;
    });
    this.updatePeriscopeVisibility();
  }

  /**
   * Selects a prism stalk near logical coordinates (x, y).
   * @param {number} x
   * @param {number} y
   * @returns {boolean} True if a prism was hit.
   */
  selectPrismAt(x, y) {
    const hitRadius = 34;
    for (let i = 0; i < this.prismStalks.length; i++) {
      const p = this.prismStalks[i];
      const dx = x - p.x;
      const dy = y - (p.y + p.h * 0.45);
      if (dx * dx + dy * dy <= hitRadius * hitRadius) {
        this.selectedPrismIndex = i;
        return true;
      }
    }
    return false;
  }

  /**
   * Cycles the selected prism stalk for keyboard navigation.
   * @param {number} delta
   */
  cycleSelectedPrism(delta = 1) {
    if (this.prismStalks.length === 0) return;
    this.selectedPrismIndex =
      (this.selectedPrismIndex + delta + this.prismStalks.length) % this.prismStalks.length;
  }

  /**
   * Rotates the currently selected prism 90 degrees clockwise and updates periscopes.
   * @returns {boolean} True if a prism was rotated.
   */
  rotateSelectedPrism() {
    const prism = this.prismStalks[this.selectedPrismIndex];
    if (!prism) return false;

    prism.angle = (prism.angle + 90) % 360;

    // Immediately update periscope direction and vision paths
    const dir = prism.angle === 0 || prism.angle === 90 ? 1 : -1;
    this.periscopes.forEach((peri) => {
      peri.dir = dir;
    });
    this.gravityIndex = 0; // 0: Down, 1: Left, 2: Up, 3: Right
    this.updatePeriscopeVisibility();

    return true;
  }

  /**
   * Traces vision beams from each prism stalk, blocks them on walls/obstacles,
   * and reveals aligned hidden corridors.
   */
  updatePeriscopeVisibility() {
    this.visionBeams = [];
    this.hiddenPaths.forEach((h) => {
      h.revealed = false;
    });

    const dirVectors = {
      0: { dx: 0, dy: -1 },
      90: { dx: 1, dy: 0 },
      180: { dx: 0, dy: 1 },
      270: { dx: -1, dy: 0 },
    };

    this.prismStalks.forEach((p) => {
      const vec = dirVectors[p.angle] || dirVectors[0];
      const startX = p.x;
      const startY = p.y + 12;
      const maxDist = 520;

      let closestT = maxDist;
      let blocked = false;

      // Check obstacle intersections
      this.obstacles.forEach((o) => {
        const t =
          o.type === 'boulder'
            ? this._rayCircle(startX, startY, vec.dx, vec.dy, o.x, o.y, o.r)
            : this._rayAABB(startX, startY, vec.dx, vec.dy, o.x, o.y, o.w, o.h);
        if (t !== null && t > 4 && t < closestT) {
          closestT = t;
          blocked = true;
        }
      });

      // Check terrace wall intersections
      this.terraces.forEach((ter) => {
        const t = this._rayAABB(startX, startY, vec.dx, vec.dy, ter.x, ter.y, ter.w, ter.h);
        if (t !== null && t > 18 && t < closestT) {
          closestT = t;
          blocked = true;
        }
      });

      const endX = startX + vec.dx * closestT;
      const endY = startY + vec.dy * closestT;
      let aligned = false;

      // Reveal any hidden path intersected by the unblocked beam
      this.hiddenPaths.forEach((h) => {
        const t = this._rayAABB(startX, startY, vec.dx, vec.dy, h.x, h.y, h.w, h.h);
        if (t !== null && t <= closestT) {
          h.revealed = true;
          if (h.safe) aligned = true;
        }
      });

      this.visionBeams.push({ x1: startX, y1: startY, x2: endX, y2: endY, blocked, aligned });
    });
  }

  /**
   * Updates flooded corridor state based on water level and open sluices.
   * @param {number} waterLevel
   */
  updateOverflowState(waterLevel) {
    const critical = waterLevel >= 80 && this.getOpenSluiceCount() < 2;
    this.hiddenPaths.forEach((h) => {
      h.flooded = critical && h.y > 350;
    });
  }

  /**
   * Returns true when required prism/sluice objectives are solved.
   * @returns {boolean}
   */
  areObjectivesComplete() {
    const safeRevealed = this.hiddenPaths.some((h) => h.safe && h.revealed);
    const openSluices = this.getOpenSluiceCount();
    const requiredSluices = this.levelIndex === 0 ? 1 : 2;
    return safeRevealed && openSluices >= requiredSluices;
  }

  /**
   * Checks if the player has reached the designated exit point.
   * @param {{x: number, y: number, radius: number}} player
   * @returns {boolean}
   */
  isPlayerAtExit(player) {
    const e = this.exitPoint;
    return (
      player.x + player.radius >= e.x &&
      player.x - player.radius <= e.x + e.w &&
      player.y >= e.y &&
      player.y <= e.y + e.h + 12
    );
  }

  /**
   * Checks if the player is caught in a critical overflow zone.
   * @param {{x: number, y: number}} player
   * @param {number} waterLevel
   * @returns {boolean}
   */
  isPlayerInOverflowZone(player, waterLevel) {
    if (waterLevel >= 92) {
      const floodTopY = LOGICAL_HEIGHT - (waterLevel / 100) * 95;
      if (player.y >= floodTopY - 8) return true;
    }
    for (const h of this.hiddenPaths) {
      if (h.flooded && player.x >= h.x && player.x <= h.x + h.w && Math.abs(player.y - (h.y + h.h)) <= 24) {
        return true;
      }
    }
    return false;
  }

  /**
   * Returns false if (x, y) is inside a blocked obstacle, flooded, or unrevealed/unsafe hidden path.
   * @param {number} x
   * @param {number} y
   * @returns {boolean}
   */
  isPathPassable(x, y) {
    for (const h of this.hiddenPaths) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        if (!h.revealed || !h.safe || h.flooded) return false;
      }
    }
    for (const o of this.obstacles) {
      if (o.type === 'boulder') {
        const dx = x - o.x;
        const dy = y - o.y;
        if (dx * dx + dy * dy <= o.r * o.r) return false;
      } else if (x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h) {
        return false;
      }
    }
    return true;
  }

  _rayCircle(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const sqrtDisc = Math.sqrt(disc);
    const t1 = (-b - sqrtDisc) / 2;
    const t2 = (-b + sqrtDisc) / 2;
    if (t1 >= 0) return t1;
    if (t2 >= 0) return t2;
    return null;
  }

  _rayAABB(ox, oy, dx, dy, rx, ry, rw, rh) {
    const invDx = dx !== 0 ? 1 / dx : 1e9;
    const invDy = dy !== 0 ? 1 / dy : 1e9;
    const t1 = (rx - ox) * invDx;
    const t2 = (rx + rw - ox) * invDx;
    const t3 = (ry - oy) * invDy;
    const t4 = (ry + rh - oy) * invDy;

    const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
    const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

    if (tmax < 0 || tmin > tmax) return null;
    return tmin >= 0 ? tmin : tmax;
  }

  /**
   * Updates world water flow direction for the active gravity index (0..3).
   * @param {number} gravityIndex
   */
  setGravity(gravityIndex) {
    this.gravityIndex = gravityIndex;
  }

  spawnSplash(x, y) {
    for (let i = 0; i < 6; i++) {
      const angle = -Math.PI * Math.random();
      const speed = 35 + Math.random() * 45;
      this.splashes.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45,
      });
    }
  }

  update(dt) {
    this.prismStalks.forEach((p) => {
      if (p.displayAngle === undefined) p.displayAngle = p.angle;
      let diff = p.angle - p.displayAngle;
      if (diff < -180) diff += 360;
      if (diff > 180) diff -= 360;
      p.displayAngle += diff * Math.min(1, dt * 14);
    });

    this.periscopes.forEach((peri) => {
      if (peri.pulse > 0) {
        peri.pulse = Math.max(0, peri.pulse - dt * 2.5);
      }
    });

    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const s = this.splashes[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 160 * dt;
      s.life -= dt;
      if (s.life <= 0) {
        this.splashes.splice(i, 1);
      }
    }
  }

  updateSentries(dt) {
    this.sentries.forEach((s) => s.update(dt));
  }

  checkSentryDetection(player) {
    return this.sentries.some((s) => s.detectsPlayer(player));
  }

  /**
   * Returns the number of currently open/aligned sluice gates.
   * @returns {number}
   */
  getOpenSluiceCount() {
    return this.sluices.filter((s) => s.open).length;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} elapsedTime
   * @param {number} [waterLevel]
   */
  render(ctx, elapsedTime, waterLevel = 35) {
    ctx.save();

    this.renderWaterPaths(ctx, elapsedTime);
    this.renderHiddenPaths(ctx);
    this.renderTerraces(ctx);
    this.renderSafeCorridors(ctx);
    this.renderVisionBeams(ctx);
    this.renderSluices(ctx);
    this.renderObstacles(ctx);
    this.renderPrismStalks(ctx, elapsedTime);
    this.renderPeriscopes(ctx);
    this.sentries.forEach((s) => s.render(ctx));
    this.renderExitPoint(ctx, elapsedTime);
    this.renderMonsoonWater(ctx, elapsedTime, waterLevel);

    ctx.restore();
  }

  renderMonsoonWater(ctx, elapsedTime, waterLevel) {
    const maxRise = 95;
    const baseY = LOGICAL_HEIGHT - (waterLevel / 100) * maxRise;
    const flowSign = this.gravityIndex === 1 || this.gravityIndex === 2 ? -1 : 1;

    ctx.save();
    ctx.fillStyle = 'rgba(43, 122, 155, 0.42)';
    ctx.beginPath();
    ctx.moveTo(0, LOGICAL_HEIGHT);
    for (let x = 0; x <= LOGICAL_WIDTH; x += 32) {
      const wave = Math.sin(x * 0.02 + elapsedTime * 3.2 * flowSign) * 5;
      ctx.lineTo(x, baseY + wave);
    }
    ctx.lineTo(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = waterLevel >= 80 ? '#ef5350' : 'rgba(166, 221, 240, 0.7)';
    ctx.lineWidth = waterLevel >= 80 ? 3 : 2;
    ctx.stroke();

    if (waterLevel >= 80) {
      const pulse = 0.12 + Math.abs(Math.sin(elapsedTime * 5)) * 0.14;
      ctx.fillStyle = `rgba(239, 83, 80, ${pulse})`;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }

    // Water splash droplets
    this.splashes.forEach((s) => {
      ctx.fillStyle = `rgba(166, 221, 240, ${Math.min(1, s.life * 2.2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  renderWaterPaths(ctx, elapsedTime) {
    this.waterPaths.forEach((p) => {
      // Outer channel bank
      ctx.strokeStyle = '#3e2a20';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x1, p.y1);
      ctx.lineTo(p.x2, p.y2);
      ctx.stroke();

      // Inner flowing water
      ctx.strokeStyle = '#2b7a9b';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(p.x1, p.y1);
      ctx.lineTo(p.x2, p.y2);
      ctx.stroke();

      // Animated water dashes driven by gravity direction
      const flowSign = this.gravityIndex === 2 || this.gravityIndex === 1 ? -1 : 1;
      ctx.save();
      ctx.strokeStyle = '#a6ddf0';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 14]);
      ctx.lineDashOffset = -elapsedTime * 48 * flowSign;
      ctx.beginPath();
      ctx.moveTo(p.x1, p.y1);
      ctx.lineTo(p.x2, p.y2);
      ctx.stroke();
      ctx.restore();
    });
  }

  renderTerraces(ctx) {
    this.terraces.forEach((t) => {
      // Earthy brown bund body
      ctx.fillStyle = '#5c4033';
      ctx.strokeStyle = '#3e2a20';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(t.x, t.y, t.w, t.h, 8);
      ctx.fill();
      ctx.stroke();

      // Paddy green top turf
      ctx.fillStyle = '#4a7c38';
      ctx.beginPath();
      ctx.roundRect(t.x + 2, t.y + 2, t.w - 4, 11, [6, 6, 2, 2]);
      ctx.fill();

      // Subtle highlight line
      ctx.strokeStyle = '#7cb342';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(t.x + 10, t.y + 4);
      ctx.lineTo(t.x + t.w - 10, t.y + 4);
      ctx.stroke();
    });
  }

  renderSafeCorridors(ctx) {
    this.safeCorridors.forEach((c) => {
      ctx.fillStyle = 'rgba(246, 241, 227, 0.28)';
      ctx.strokeStyle = '#f6f1e3';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(c.x, c.y, c.w, c.h, 5);
      ctx.fill();
      ctx.stroke();
    });
  }

  renderHiddenPaths(ctx) {
    ctx.save();
    this.hiddenPaths.forEach((h) => {
      if (!h.revealed) {
        // Concealed until detected by periscope vision
        ctx.fillStyle = 'rgba(31, 63, 27, 0.14)';
        ctx.strokeStyle = 'rgba(246, 241, 227, 0.16)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.roundRect(h.x, h.y, h.w, h.h, 5);
        ctx.fill();
        ctx.stroke();
        return;
      }

      ctx.setLineDash([]);
      if (h.safe && !h.flooded) {
        ctx.save();
        ctx.shadowColor = '#66bb6a';
        ctx.shadowBlur = 12;
        ctx.fillStyle = 'rgba(76, 175, 80, 0.38)';
        ctx.strokeStyle = '#66bb6a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(h.x, h.y, h.w, h.h, 5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(229, 57, 53, 0.42)';
        ctx.strokeStyle = '#ef5350';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(h.x, h.y, h.w, h.h, 5);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = h.safe && !h.flooded ? '#e8f5e9' : '#ffebee';
      ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(h.flooded ? 'FLOODED' : h.safe ? 'SAFE' : 'DANGER', h.x + h.w / 2, h.y + h.h / 2 + 4);
    });
    ctx.restore();
  }

  renderVisionBeams(ctx) {
    ctx.save();
    this.visionBeams.forEach((b) => {
      if (b.aligned) {
        ctx.strokeStyle = 'rgba(102, 187, 106, 0.85)';
      } else if (b.blocked) {
        ctx.strokeStyle = 'rgba(239, 83, 80, 0.75)';
      } else {
        ctx.strokeStyle = 'rgba(166, 221, 240, 0.55)';
      }
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();

      if (b.blocked) {
        ctx.fillStyle = '#ef5350';
        ctx.beginPath();
        ctx.arc(b.x2, b.y2, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  }

  renderSluices(ctx) {
    this.sluices.forEach((s) => {
      ctx.fillStyle = s.open ? '#2b7a9b' : '#7a5542';
      ctx.strokeStyle = '#3e2a20';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(s.x, s.y, s.w, s.h, 4);
      ctx.fill();
      ctx.stroke();

      // Gate crossbar
      ctx.fillStyle = '#f6f1e3';
      ctx.fillRect(s.x + 4, s.y + (s.open ? 4 : 12), s.w - 8, 5);
    });
  }

  renderObstacles(ctx) {
    this.obstacles.forEach((o) => {
      if (o.type === 'boulder') {
        ctx.fillStyle = '#6c757d';
        ctx.strokeStyle = '#2f363d';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Moss cap
        ctx.fillStyle = '#4a7c38';
        ctx.beginPath();
        ctx.arc(o.x - 3, o.y - 6, o.r * 0.55, Math.PI, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#7a5542';
        ctx.strokeStyle = '#3e2a20';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(o.x, o.y, o.w, o.h, 4);
        ctx.fill();
        ctx.stroke();
      }
    });
  }

  renderPrismStalks(ctx, elapsedTime) {
    this.prismStalks.forEach((p, idx) => {
      const isSelected = idx === this.selectedPrismIndex;

      // Clear selection highlight ring
      if (isSelected) {
        const pulse = 0.7 + Math.sin(elapsedTime * 5) * 0.3;
        ctx.save();
        ctx.strokeStyle = `rgba(242, 201, 76, ${pulse})`;
        ctx.fillStyle = 'rgba(242, 201, 76, 0.16)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y + 18, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Stalk stem
      ctx.fillStyle = '#4a7c38';
      ctx.strokeStyle = '#1f3f1b';
      ctx.lineWidth = 2;
      ctx.fillRect(p.x - 4, p.y + 16, 8, p.h - 16);
      ctx.strokeRect(p.x - 4, p.y + 16, 8, p.h - 16);

      // Rotated crystal prism head
      const glow = 0.75 + Math.sin(elapsedTime * 3 + idx) * 0.25;
      ctx.save();
      ctx.translate(p.x, p.y + 12);
      ctx.rotate(((p.displayAngle ?? p.angle) * Math.PI) / 180);

      ctx.fillStyle = `rgba(166, 221, 240, ${glow})`;
      ctx.strokeStyle = isSelected ? '#f2c94c' : '#1e5f7a';
      ctx.lineWidth = isSelected ? 2.5 : 2;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(12, 0);
      ctx.lineTo(0, 12);
      ctx.lineTo(-12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Orientation pointer notch
      ctx.fillStyle = '#1e5f7a';
      ctx.beginPath();
      ctx.arc(0, -7, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });
  }

  renderPeriscopes(ctx) {
    this.periscopes.forEach((peri) => {
      ctx.strokeStyle = '#3e2a20';
      ctx.fillStyle = '#c89d54';
      ctx.lineWidth = 2;

      // Vertical tube
      ctx.fillRect(peri.x - 5, peri.y, 10, 38);
      ctx.strokeRect(peri.x - 5, peri.y, 10, 38);

      // Top lens hood
      const hoodX = peri.dir > 0 ? peri.x - 5 : peri.x - 13;
      ctx.fillRect(hoodX, peri.y, 18, 10);
      ctx.strokeRect(hoodX, peri.y, 18, 10);

      // Lens glint
      ctx.fillStyle = '#a6ddf0';
      const lensX = peri.dir > 0 ? peri.x + 10 : peri.x - 13;
      ctx.fillRect(lensX, peri.y + 2, 3, 6);

      if (peri.pulse > 0) {
        ctx.strokeStyle = `rgba(166, 221, 240, ${peri.pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(lensX + 1.5, peri.y + 5, 6 + (1 - peri.pulse) * 14, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  }

  renderExitPoint(ctx, elapsedTime) {
    const e = this.exitPoint;
    const unlocked = this.areObjectivesComplete();
    const pulse = 0.8 + Math.sin(elapsedTime * 3.5) * 0.2;

    ctx.fillStyle = unlocked
      ? `rgba(242, 201, 76, ${0.35 * pulse})`
      : 'rgba(122, 85, 66, 0.35)';
    ctx.strokeStyle = unlocked ? '#f2c94c' : '#7a5542';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(e.x, e.y, e.w, e.h, [18, 18, 4, 4]);
    ctx.fill();
    ctx.stroke();

    // Exit label
    ctx.fillStyle = unlocked ? '#fff6d6' : '#d7ccc8';
    ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(unlocked ? 'EXIT' : 'LOCKED', e.x + e.w / 2, e.y + e.h / 2 + 4);
  }
}
