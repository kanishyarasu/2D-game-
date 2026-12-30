/**
 * Per-level starting terrace index and horizontal offset ratio (0..1).
 */
const LEVEL_SPAWNS = Object.freeze([
  { terraceIndex: 0, xRatio: 0.18 },
  { terraceIndex: 0, xRatio: 0.28 },
  { terraceIndex: 0, xRatio: 0.14 },
]);

/**
 * 2D Player character ("Paddy Water-Keeper") with idle/walking animations
 * and terrace boundary clamping.
 */
export class Player {
  constructor() {
    // Position & movement variables prepared for gameplay
    this.x = 150;
    this.y = 175;
    this.vx = 0;
    this.vy = 0;
    this.speed = 210;
    this.facing = 1; // 1 = right, -1 = left
    this.state = 'idle'; // 'idle' | 'walking'
    this.isGrounded = true;
    this.currentTerraceIndex = 0;

    // Dimensions & animation state
    this.radius = 14;
    this.height = 42;
    this.animTime = 0;
  }

  /**
   * Places the player at the designated starting position for the given level.
   * @param {number} levelIndex
   * @param {Array<{x: number, y: number, w: number, h: number}>} terraces
   */
  spawnForLevel(levelIndex, terraces) {
    const spawn = LEVEL_SPAWNS[levelIndex] || LEVEL_SPAWNS[0];
    const terrace = terraces[spawn.terraceIndex] || terraces[0];

    this.currentTerraceIndex = spawn.terraceIndex;
    this.x = terrace.x + terrace.w * spawn.xRatio;
    this.y = terrace.y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.state = 'idle';
    this.isGrounded = true;
    this.animTime = 0;
    this.clampToTerrace(terrace);
  }

  /**
   * Keeps the player within the horizontal bounds of the active terrace.
   * @param {{x: number, y: number, w: number, h: number}} terrace
   */
  clampToTerrace(terrace) {
    if (!terrace) return;
    const minX = terrace.x + this.radius + 4;
    const maxX = terrace.x + terrace.w - this.radius - 4;
    if (this.x < minX) this.x = minX;
    if (this.x > maxX) this.x = maxX;
    this.y = terrace.y;
  }

  /**
   * Updates movement, collision detection, and animation timers.
   * @param {number} dt
   * @param {Array<{x: number, y: number, w: number, h: number}>} terraces
   * @param {import('./world.js').PaddyWorld} [world]
   */
  update(dt, terraces, world) {
    this.animTime += dt;

    if (Math.abs(this.vx) > 5) {
      const nextX = this.x + this.vx * dt;
      const canPass = !world || world.isPathPassable(nextX, this.y - 12);
      if (canPass) {
        this.x = nextX;
      } else {
        this.vx = 0;
      }
    }

    this.state = Math.abs(this.vx) > 5 ? 'walking' : 'idle';
    if (this.vx > 5) this.facing = 1;
    if (this.vx < -5) this.facing = -1;

    const terrace = terraces[this.currentTerraceIndex];
    this.clampToTerrace(terrace);
  }

  /**
   * Renders the player clearly above the terrace environment.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const isWalking = this.state === 'walking';
    const bob = isWalking
      ? Math.abs(Math.sin(this.animTime * 10)) * 3.5
      : Math.sin(this.animTime * 3) * 1.5;
    const legSwing = isWalking ? Math.sin(this.animTime * 10) * 6 : 0;
    const armSwing = isWalking ? Math.sin(this.animTime * 10) * 5 : Math.sin(this.animTime * 3) * 1.2;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(16, 33, 18, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(this.facing, 1);
    ctx.translate(0, -bob);

    // Legs
    ctx.strokeStyle = '#3e2a20';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -12);
    ctx.lineTo(-4 - legSwing, -2);
    ctx.moveTo(4, -12);
    ctx.lineTo(4 + legSwing, -2);
    ctx.stroke();

    // Tunic body (earthy brown with paddy-green sash)
    ctx.fillStyle = '#7a5542';
    ctx.strokeStyle = '#2b1c14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-9, -27, 18, 16, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4a7c38';
    ctx.fillRect(-8, -18, 16, 4);

    // Arm
    ctx.strokeStyle = '#f6d5b0';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -23);
    ctx.lineTo(7 + armSwing * 0.5, -15);
    ctx.stroke();

    // Head
    ctx.fillStyle = '#f6d5b0';
    ctx.strokeStyle = '#2b1c14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -32, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#2b1c14';
    ctx.beginPath();
    ctx.arc(3, -32.5, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Woven bamboo conical hat
    ctx.fillStyle = '#e6c87c';
    ctx.strokeStyle = '#5c4033';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, -35);
    ctx.lineTo(0, -47);
    ctx.lineTo(16, -35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
