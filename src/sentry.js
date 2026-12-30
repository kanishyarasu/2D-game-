/**
 * Patrolling terrace sentry with fixed patrol points and forward detection zone.
 */
export class Sentry {
  /**
   * @param {{x: number, y: number, minX: number, maxX: number, speed?: number, dir?: number, range?: number}} config
   */
  constructor(config) {
    this.x = config.x;
    this.y = config.y;
    this.minX = config.minX;
    this.maxX = config.maxX;
    this.speed = config.speed ?? 68;
    this.dir = config.dir ?? 1;
    this.range = config.range ?? 95;
    this.radius = 13;
    this.animTime = 0;
  }

  update(dt) {
    this.animTime += dt;
    this.x += this.dir * this.speed * dt;
    if (this.x >= this.maxX) {
      this.x = this.maxX;
      this.dir = -1;
    } else if (this.x <= this.minX) {
      this.x = this.minX;
      this.dir = 1;
    }
  }

  /**
   * Checks if the player collides with the sentry or enters its detection zone.
   * @param {{x: number, y: number, radius: number}} player
   * @returns {boolean}
   */
  detectsPlayer(player) {
    const dy = Math.abs(player.y - this.y);
    if (dy > 26) return false;

    const dx = player.x - this.x;
    // Direct collision
    if (Math.abs(dx) <= this.radius + player.radius - 2) {
      return true;
    }
    // Forward detection zone
    if (this.dir > 0 && dx > 0 && dx <= this.range) {
      return true;
    }
    if (this.dir < 0 && dx < 0 && -dx <= this.range) {
      return true;
    }
    return false;
  }

  render(ctx) {
    ctx.save();

    // Forward detection zone cone
    const grad = ctx.createLinearGradient(this.x, this.y - 16, this.x + this.dir * this.range, this.y - 16);
    grad.addColorStop(0, 'rgba(239, 83, 80, 0.36)');
    grad.addColorStop(1, 'rgba(239, 83, 80, 0.05)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y - 18);
    ctx.lineTo(this.x + this.dir * this.range, this.y - 34);
    ctx.lineTo(this.x + this.dir * this.range, this.y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(239, 83, 80, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Sentry body
    const bob = Math.abs(Math.sin(this.animTime * 7)) * 2;
    ctx.translate(this.x, this.y - bob);

    ctx.fillStyle = '#b71c1c';
    ctx.strokeStyle = '#3e2a20';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-10, -28, 20, 26, 6);
    ctx.fill();
    ctx.stroke();

    // Visor / eye
    ctx.fillStyle = '#ffebee';
    ctx.fillRect(this.dir > 0 ? 2 : -8, -22, 6, 4);

    // Danger indicator
    ctx.fillStyle = '#f2c94c';
    ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -34);

    ctx.restore();
  }
}
