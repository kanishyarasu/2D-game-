import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from './canvas.js';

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
    // Stepped terrace platforms (x, y, w, h)
    this.terraces = [
      { x: 90, y: 175, w: 340, h: 34 },
      { x: 470, y: 265, w: 360, h: 34 },
      { x: 850, y: 355, w: 340, h: 34 },
      { x: 160, y: 445, w: 420, h: 34 },
      { x: 640, y: 545, w: 510, h: 34 },
    ];

    if (levelIndex === 1) {
      this.terraces[1].y = 245;
      this.terraces[2].x = 820;
    } else if (levelIndex === 2) {
      this.terraces[0].w = 380;
      this.terraces[3].w = 460;
    }

    // Sluice channels & water paths connecting terraces
    this.waterPaths = [
      { x1: 390, y1: 175, x2: 500, y2: 265 },
      { x1: 790, y1: 265, x2: 880, y2: 355 },
      { x1: 880, y1: 389, x2: 530, y2: 445 },
      { x1: 520, y1: 479, x2: 680, y2: 545 },
    ];

    // Sluice gates
    this.sluices = [
      { x: 375, y: 147, w: 30, h: 28, open: true },
      { x: 775, y: 237, w: 30, h: 28, open: false },
      { x: 505, y: 417, w: 30, h: 28, open: true },
    ];

    // Visible safe corridors
    this.safeCorridors = [
      { x: 110, y: 155, w: 220, h: 20 },
      { x: 510, y: 245, w: 220, h: 20 },
      { x: 690, y: 525, w: 260, h: 20 },
    ];

    // Hidden paths (subtle dashed secret passages)
    this.hiddenPaths = [
      { x: 340, y: 295, w: 120, h: 22 },
      { x: 590, y: 465, w: 90, h: 22 },
    ];

    // Obstacles (boulders & stakes)
    this.obstacles = [
      { type: 'boulder', x: 260, y: 152, r: 20 },
      { type: 'stake', x: 640, y: 233, w: 18, h: 32 },
      { type: 'boulder', x: 980, y: 332, r: 22 },
      { type: 'stake', x: 320, y: 413, w: 18, h: 32 },
    ];

    // Prism stalks (angle in degrees: 0, 90, 180, 270)
    this.prismStalks = [
      { x: 180, y: 125, h: 50, angle: 0 },
      { x: 910, y: 305, h: 50, angle: 90 },
      { x: 420, y: 395, h: 50, angle: 180 },
    ];
    this.selectedPrismIndex = 0;

    // Periscope mechanisms
    this.periscopes = [
      { x: 560, y: 227, dir: 1 },
      { x: 760, y: 507, dir: -1 },
    ];

    // Designated exit point
    this.exitPoint = { x: 1065, y: 493, w: 54, h: 52 };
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

    // Immediately update periscope direction based on prism orientation
    const dir = prism.angle === 0 || prism.angle === 90 ? 1 : -1;
    this.periscopes.forEach((peri) => {
      peri.dir = dir;
    });

    return true;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} elapsedTime
   */
  render(ctx, elapsedTime) {
    ctx.save();

    this.renderWaterPaths(ctx, elapsedTime);
    this.renderHiddenPaths(ctx);
    this.renderTerraces(ctx);
    this.renderSafeCorridors(ctx);
    this.renderSluices(ctx);
    this.renderObstacles(ctx);
    this.renderPrismStalks(ctx, elapsedTime);
    this.renderPeriscopes(ctx);
    this.renderExitPoint(ctx, elapsedTime);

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

      // Animated water dashes
      ctx.save();
      ctx.strokeStyle = '#a6ddf0';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 14]);
      ctx.lineDashOffset = -elapsedTime * 48;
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
    ctx.setLineDash([6, 6]);
    this.hiddenPaths.forEach((h) => {
      ctx.fillStyle = 'rgba(31, 63, 27, 0.35)';
      ctx.strokeStyle = 'rgba(166, 221, 240, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(h.x, h.y, h.w, h.h, 5);
      ctx.fill();
      ctx.stroke();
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
      ctx.rotate((p.angle * Math.PI) / 180);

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
    });
  }

  renderExitPoint(ctx, elapsedTime) {
    const e = this.exitPoint;
    const pulse = 0.8 + Math.sin(elapsedTime * 3.5) * 0.2;

    ctx.fillStyle = `rgba(242, 201, 76, ${0.28 * pulse})`;
    ctx.strokeStyle = '#f2c94c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(e.x, e.y, e.w, e.h, [18, 18, 4, 4]);
    ctx.fill();
    ctx.stroke();

    // Exit label
    ctx.fillStyle = '#fff6d6';
    ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', e.x + e.w / 2, e.y + e.h / 2 + 4);
  }
}
