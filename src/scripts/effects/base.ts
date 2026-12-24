import {
  clearRequestInterval,
  requestInterval,
  type IntervalHandle,
} from '../util';

export interface AsideEffectOptions {
  canvas: HTMLCanvasElement;
  switchElem?: HTMLElement | null;
  toggleElem?: HTMLElement | null;
}

export class AsideEffect {
  protected canvas: HTMLCanvasElement;
  protected ctx: CanvasRenderingContext2D;
  protected switchElem: HTMLElement | null;
  protected toggleElem: HTMLElement | null;
  protected delay?: number;
  protected loopId: IntervalHandle | null = null;
  protected needResize = false;

  constructor(option: AsideEffectOptions) {
    if (!option.canvas) {
      throw new Error('No Canvas Attached');
    }
    this.canvas = option.canvas;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get 2D rendering context');
    }
    this.ctx = ctx;
    this.switchElem = option.switchElem ?? null;
    this.toggleElem = option.toggleElem ?? null;

    this.bindListener();
    window.addEventListener('resize', this.checkResize, false);
  }

  bindListener(): this {
    this.switchElem?.addEventListener('click', this.onSwitch, false);
    this.toggleElem?.addEventListener('click', this.onToggle, false);
    return this;
  }

  removeListener(): this {
    this.switchElem?.removeEventListener('click', this.onSwitch, false);
    this.toggleElem?.removeEventListener('click', this.onToggle, false);
    return this;
  }

  protected onSwitch = (): void => {
    this.switch();
  };

  protected onToggle = (): void => {
    this.toggle();
  };

  protected tick = (): void => {
    if (this.needResize) {
      this.onResize();
      this.reset();
      this.needResize = false;
    }
    this.onTick();
  };

  protected onTick(): void {
    // Implemented by subclasses
  }

  play(): this {
    this.loopId = requestInterval({
      delay: this.delay,
      fn: this.tick,
    });
    return this;
  }

  reset(): this {
    return this;
  }

  pause(): this {
    if (!this.loopId) return this;
    clearRequestInterval(this.loopId);
    this.loopId = null;
    return this;
  }

  switch(): this {
    return this;
  }

  toggle(): void {
    if (this.loopId) {
      this.pause();
    } else {
      this.play();
    }
  }

  protected checkResize = (): void => {
    if (this.needResize) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width !== this.canvas.width || rect.height !== this.canvas.height) {
      this.needResize = true;
    }
  };

  protected onResize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }
}
