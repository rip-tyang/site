import { AsideEffect, type AsideEffectOptions } from './base';

export class AsideEffectRandomWalk extends AsideEffect {
  static readonly effectName = 'random-walk';

  private firstLayer: HTMLCanvasElement;
  private fCtx: CanvasRenderingContext2D;
  private width: number;
  private height: number;
  private cellSize = 8;
  private cursorSize = 4;
  private cursorExpandCurrSize = 4;
  private cursorExpandSize = 160;
  private curr = { x: 0, y: 0 };
  private cursor = { x: 0, y: 0 };
  private isPaused = false;
  private showCursorThreshold = 2;
  private showCursorCounter = 2;

  constructor(option: AsideEffectOptions) {
    super(option);
    this.firstLayer = document.createElement('canvas');
    const fCtx = this.firstLayer.getContext('2d');
    if (!fCtx) {
      throw new Error('Failed to get offscreen 2D context');
    }
    this.fCtx = fCtx;
    this.firstLayer.width = this.width = this.canvas.width;
    this.firstLayer.height = this.height = this.canvas.height;

    this.onResize();
    this.curr = {
      x: Math.floor(this.width * 0.5),
      y: Math.floor(this.height * 0.7),
    };
  }

  override switch(): this {
    this.isPaused = !this.isPaused;
    return this;
  }

  protected override onTick(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (!this.isPaused) {
      this.fCtx.beginPath();
      this.fCtx.moveTo(this.curr.x, this.curr.y);
      const rand = (Math.floor(Math.random() * 2) * 2 - 1) * this.cellSize;
      const axis = Math.random() > 0.5 ? 'x' : 'y';
      this.curr[axis] += rand;
      this.fCtx.lineTo(this.curr.x, this.curr.y);
      this.curr.x = (this.curr.x + this.width) % this.width;
      this.curr.y = (this.curr.y + this.height) % this.height;
      this.fCtx.stroke();

      if (this.showCursorCounter === this.showCursorThreshold) {
        this.showCursorCounter = -1;
        this.cursor.x = this.curr.x - this.cursorSize;
        this.cursor.y = this.curr.y - this.cursorSize;
      }
      this.showCursorCounter++;
    } else {
      let alpha = this.cursorExpandSize - this.cursorExpandCurrSize;
      alpha /= this.cursorExpandSize - this.cursorSize;
      alpha = alpha * 0.9 + 0.1;
      this.ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
      this.ctx.beginPath();
      this.cursorExpandCurrSize += this.cursorExpandSize / 120;
      if (this.cursorExpandCurrSize > this.cursorExpandSize) {
        this.cursorExpandCurrSize = this.cursorSize;
      }
      this.ctx.arc(
        this.cursor.x,
        this.cursor.y,
        this.cursorExpandCurrSize,
        0,
        2 * Math.PI,
      );
      this.ctx.stroke();
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 1)';
    }

    this.ctx.beginPath();
    this.ctx.arc(this.cursor.x, this.cursor.y, this.cursorSize, 0, 2 * Math.PI);
    this.ctx.stroke();
    this.ctx.drawImage(this.firstLayer, 0, 0);
  }

  override reset(): this {
    super.reset();
    this.fCtx.strokeStyle = 'rgba(255, 255, 255, .2)';
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 1)';
    return this;
  }

  protected override onResize(): void {
    super.onResize();
    this.firstLayer.width = this.width = this.canvas.width;
    this.firstLayer.height = this.height = this.canvas.height;
    if (this.width > 0 && this.height > 0) {
      this.curr.x = ((this.curr.x % this.width) + this.width) % this.width;
      this.curr.y = ((this.curr.y % this.height) + this.height) % this.height;
    }
  }
}
