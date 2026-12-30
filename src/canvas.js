/**
 * Logical resolution for consistent rendering across screen sizes.
 */
export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;

/**
 * Manages responsive single-screen canvas sizing and devicePixelRatio scaling.
 */
export class CanvasManager {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scale = 1;
    this.handleResize = this.resize.bind(this);
    window.addEventListener('resize', this.handleResize);
    this.resize();
  }

  /**
   * Fits the 16:9 logical canvas inside the current viewport without scrolling.
   */
  resize() {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const targetAspect = LOGICAL_WIDTH / LOGICAL_HEIGHT;
    const viewportAspect = viewportWidth / viewportHeight;

    let displayWidth;
    let displayHeight;

    if (viewportAspect > targetAspect) {
      displayHeight = viewportHeight;
      displayWidth = displayHeight * targetAspect;
    } else {
      displayWidth = viewportWidth;
      displayHeight = displayWidth / targetAspect;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.style.width = `${Math.floor(displayWidth)}px`;
    this.canvas.style.height = `${Math.floor(displayHeight)}px`;
    this.canvas.width = Math.floor(LOGICAL_WIDTH * dpr);
    this.canvas.height = Math.floor(LOGICAL_HEIGHT * dpr);

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.scale = displayWidth / LOGICAL_WIDTH;
  }

  destroy() {
    window.removeEventListener('resize', this.handleResize);
  }
}
