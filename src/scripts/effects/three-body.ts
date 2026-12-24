import { Vector2 } from '../vector2';
import { AsideEffect, type AsideEffectOptions } from './base';

const G = 5e-2;
const PI2 = Math.PI * 2;
const ROOT3 = Math.sqrt(3);
const DELTA = 0.0002;

type DrawFn = (this: Body, ctx: CanvasRenderingContext2D) => void;

const DRAW_CIRCLE: DrawFn = function (ctx) {
  ctx.beginPath();
  ctx.arc(this.pos.x, this.pos.y, this.r, 0, PI2);
  ctx.fill();
};

const DRAW_HALF_CIRCLE: DrawFn = function (ctx) {
  ctx.beginPath();
  ctx.arc(this.pos.x, this.pos.y, this.r, 0, PI2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(this.pos.x, this.pos.y, this.r, 0, Math.PI);
  ctx.fill();
};

const DRAW_CIRCLE_WITH_RING: DrawFn = function (ctx) {
  ctx.beginPath();
  ctx.arc(this.pos.x, this.pos.y, this.r, 0, PI2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(this.pos.x, this.pos.y, this.r * 1.5, 0, PI2);
  ctx.stroke();
};

let bodyIdCounter = 0;

interface BodyOptions {
  m?: number;
  r?: number;
  pos?: Vector2;
  speed?: Vector2;
  acc?: Vector2;
  draw?: DrawFn;
  ideal?: boolean;
}

class Body {
  id: number;
  m: number;
  r: number;
  pos: Vector2;
  speed: Vector2;
  acc: Vector2;
  ideal: boolean;
  prevpos: Vector2;
  private drawFn: (ctx: CanvasRenderingContext2D) => void;

  constructor(option: BodyOptions = {}) {
    this.id = bodyIdCounter++;
    this.m = option.m ?? 1;
    this.r = option.r ?? Math.sqrt(this.m);
    this.pos = option.pos ?? new Vector2(0, 0);
    this.speed = option.speed ?? new Vector2(0, 0);
    this.acc = option.acc ?? new Vector2(0, 0);
    this.drawFn = (option.draw ?? DRAW_CIRCLE).bind(this);
    this.ideal = option.ideal ?? false;
    this.prevpos = this.pos;
  }

  drawBody(ctx: CanvasRenderingContext2D, fCtx: CanvasRenderingContext2D): void {
    this.drawFn(ctx);
    this.drawTrajectory(fCtx);
  }

  update(): void {
    this.pos = this.speed.times(DELTA).add(this.pos);
    this.speed = this.acc.times(DELTA).add(this.speed);
  }

  private drawTrajectory(ctx: CanvasRenderingContext2D): void {
    ctx.beginPath();
    ctx.moveTo(this.prevpos.x, this.prevpos.y);
    ctx.lineTo(this.pos.x, this.pos.y);
    ctx.stroke();
    this.prevpos = this.pos;
  }
}

class Scene {
  private bodies: Body[];
  private width: number;
  private height: number;
  private updateRate: number;

  constructor(option: {
    bodies?: Body[];
    width?: number;
    height?: number;
    updateRate?: number;
  } = {}) {
    this.bodies = option.bodies ?? [];
    this.width = option.width ?? 100;
    this.height = option.height ?? 100;
    this.updateRate = option.updateRate ?? 2000;
  }

  tick(ctx: CanvasRenderingContext2D, fCtx: CanvasRenderingContext2D): void {
    this.update();
    for (const body of this.bodies) {
      body.drawBody(ctx, fCtx);
    }
  }

  private update(): void {
    for (let idx = 0; idx < this.updateRate; idx++) {
      this.applyBoundary();
      this.applyAttraction();
      for (const body of this.bodies) {
        body.update();
      }
    }
  }

  private applyBoundary(): void {
    for (const body of this.bodies) {
      if (
        (body.pos.x < body.r && body.speed.x < 0) ||
        (body.pos.x > this.width - body.r && body.speed.x > 0)
      ) {
        body.speed.x = -body.speed.x;
      }
      if (
        (body.pos.y < body.r && body.speed.y < 0) ||
        (body.pos.y > this.height - body.r && body.speed.y > 0)
      ) {
        body.speed.y = -body.speed.y;
      }
    }
  }

  private applyAttraction(): void {
    for (const body of this.bodies) {
      body.acc = new Vector2(0, 0);
      for (const other of this.bodies) {
        if (body.id !== other.id) {
          const rd = other.pos.minus(body.pos);
          let rSum = body.ideal ? 0 : body.r;
          rSum += other.ideal ? 0 : other.r;
          const dis = Math.max(rd.magnitude, rSum);
          const r2 = dis * dis;
          body.acc = rd.std().times((other.m * G) / r2).add(body.acc);
        }
      }
    }
  }
}

export class AsideEffectThreeBody extends AsideEffect {
  static readonly effectName = 'threebody';

  private firstLayer: HTMLCanvasElement;
  private fCtx: CanvasRenderingContext2D;
  private width: number;
  private height: number;
  private scenes: Scene[] = [];
  private currentScene = 0;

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

    const w = this.width;
    const h = this.height;

    // Scene 1
    this.scenes.push(
      new Scene({
        width: w,
        height: h,
        bodies: [
          new Body({
            pos: new Vector2(w / 2, h / 2 + 260),
            speed: new Vector2(1, 0),
            m: 20000,
            draw: DRAW_CIRCLE_WITH_RING,
            r: 5,
          }),
          new Body({
            pos: new Vector2(w / 2 - 80 * ROOT3, h / 2 + 20),
            speed: new Vector2(-0.5, ROOT3 / 2),
            m: 20000,
            draw: DRAW_HALF_CIRCLE,
            r: 5,
          }),
          new Body({
            pos: new Vector2(w / 2 + 80 * ROOT3, h / 2 + 20),
            speed: new Vector2(-0.5, -ROOT3 / 2),
            m: 20000,
            r: 5,
          }),
        ],
      }),
    );

    // Scene 2
    this.scenes.push(this.makeFigureEightScene(w, h, 0.3471168881, 0.5327249454));

    // Scene 3
    this.scenes.push(this.makeFigureEightScene(w, h, 0.4644451728, 0.3960600146));

    // Scene 4
    this.scenes.push(this.makeAsymmetricScene(w, h, 0.2869236336, 0.0791847624, 1000, -4));

    // Scene 5
    this.scenes.push(this.makeAsymmetricScene(w, h, 0.2374365149, 0.2536896353, 1000, -4));

    // Scene 6
    this.scenes.push(this.makeAsymmetricScene(w, h, 0.4227625247, 0.2533646387, 1500, -8 / 3));

    // Scene 7 (random)
    this.scenes.push(
      new Scene({
        width: w,
        height: h,
        bodies: [
          new Body({
            pos: new Vector2(w / 2, h / 2 + 120),
            m: Math.random() * 2000 + 2000,
            speed: new Vector2(Math.random() * 2 - 1, Math.random() * 2 - 1),
            r: 4,
            draw: DRAW_CIRCLE_WITH_RING,
          }),
          new Body({
            pos: new Vector2(w / 2 - 100, h / 2 + 120),
            m: Math.random() * 2000 + 2000,
            speed: new Vector2(Math.random() * 2 - 1, Math.random() * 2 - 1),
            r: 4,
          }),
          new Body({
            pos: new Vector2(w / 2 + 100, h / 2 + 120),
            m: Math.random() * 2000 + 2000,
            speed: new Vector2(Math.random() * 2 - 1, Math.random() * 2 - 1),
            r: 4,
            draw: DRAW_HALF_CIRCLE,
          }),
        ],
      }),
    );
  }

  private makeFigureEightScene(w: number, h: number, v1: number, v2: number): Scene {
    return new Scene({
      width: w,
      height: h,
      bodies: [
        new Body({
          pos: new Vector2(w / 2, h / 2 + 120),
          speed: new Vector2(-2 * v1, -2 * v2),
          m: 2000,
          r: 4,
          ideal: true,
          draw: DRAW_CIRCLE_WITH_RING,
        }),
        new Body({
          pos: new Vector2(w / 2 - 100, h / 2 + 120),
          speed: new Vector2(v1, v2),
          m: 2000,
          r: 4,
          ideal: true,
          draw: DRAW_CIRCLE,
        }),
        new Body({
          pos: new Vector2(w / 2 + 100, h / 2 + 120),
          speed: new Vector2(v1, v2),
          m: 2000,
          r: 4,
          ideal: true,
          draw: DRAW_HALF_CIRCLE,
        }),
      ],
    });
  }

  private makeAsymmetricScene(
    w: number,
    h: number,
    v1: number,
    v2: number,
    centerMass: number,
    centerMult: number,
  ): Scene {
    return new Scene({
      width: w,
      height: h,
      bodies: [
        new Body({
          pos: new Vector2(w / 2, h / 2 + 120),
          speed: new Vector2(centerMult * v1, centerMult * v2),
          m: centerMass,
          r: 3,
          ideal: true,
        }),
        new Body({
          pos: new Vector2(w / 2 - 100, h / 2 + 120),
          speed: new Vector2(v1, v2),
          m: 2000,
          r: 4,
          ideal: true,
          draw: DRAW_CIRCLE_WITH_RING,
        }),
        new Body({
          pos: new Vector2(w / 2 + 100, h / 2 + 120),
          speed: new Vector2(v1, v2),
          m: 2000,
          r: 4,
          ideal: true,
          draw: DRAW_HALF_CIRCLE,
        }),
      ],
    });
  }

  protected override onTick(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.scenes[this.currentScene].tick(this.ctx, this.fCtx);
    this.ctx.drawImage(this.firstLayer, 0, 0);
  }

  override switch(): this {
    this.currentScene = (this.currentScene + 1) % this.scenes.length;
    this.fCtx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    return this;
  }

  override reset(): this {
    super.reset();
    this.ctx.fillStyle = 'rgba(255,255,255,0.5)';
    this.ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    this.fCtx.strokeStyle = 'rgba(255,255,255,0.25)';
    return this;
  }

  protected override onResize(): void {
    super.onResize();
    this.firstLayer.height = this.height = this.canvas.height;
    this.firstLayer.width = this.width = this.canvas.width;
  }
}
