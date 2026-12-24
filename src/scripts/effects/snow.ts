import { arr } from '../util';
import { AsideEffect, type AsideEffectOptions } from './base';

interface SnowParticle {
  x: number;
  y: number;
  r: number;
  d: number;
}

export class AsideEffectSnow extends AsideEffect {
  static readonly effectName = 'snow';

  private nums = 52;
  private angle = 0;
  private mod = 1;
  private width: number;
  private height: number;
  private particles: SnowParticle[];

  constructor(option: AsideEffectOptions) {
    super(option);
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.particles = arr(this.nums, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: Math.random() * 4 + 1,
      d: Math.random() * this.nums,
    })) as SnowParticle[];
    this.onResize();
  }

  protected override onTick(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.beginPath();

    for (const p of this.particles) {
      this.ctx.moveTo(p.x, p.y);
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2, true);
    }

    this.ctx.fill();
    this.update();
  }

  override reset(): this {
    super.reset();
    this.ctx.fillStyle = 'rgba(255,255,255,0.5)';
    return this;
  }

  override switch(): this {
    this.mod = -this.mod;
    return this;
  }

  private update(): void {
    this.angle += 0.01 * Math.random();
    for (const p of this.particles) {
      p.y += (Math.cos(this.angle + p.d) + 0.5 + p.r / 2) * this.mod;
      p.x += Math.sin(this.angle);

      if (
        p.x > this.width + 5 ||
        p.x < -5 ||
        p.y > this.height + 10 ||
        p.y < -10
      ) {
        if (Math.random() > 0.33) {
          p.x = Math.random() * this.width;
          p.y = this.height / 2;
          p.y = p.y - this.mod * (10 + p.y);
        } else if (Math.sin(this.angle) > 0) {
          p.x = -5;
          p.y = Math.random() * this.height;
        } else {
          p.x = this.width + 5;
          p.y = Math.random() * this.height;
        }
      }
    }
  }

  protected override onResize(): void {
    super.onResize();
    if (this.width > 0 && this.height > 0) {
      for (const p of this.particles) {
        p.x = (p.x / this.width) * this.canvas.width;
        p.y = (p.y / this.height) * this.canvas.height;
      }
    }
    this.width = this.canvas.width;
    this.height = this.canvas.height;
  }
}
