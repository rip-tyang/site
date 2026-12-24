import { arr } from '../util';
import { AsideEffect, type AsideEffectOptions } from './base';

const MASK = [0, 0x1, 0x2, 0x4, 0x8, 0x10, 0x20, 0x40, 0x80, 0x100];

class GameOfLifeBoard {
  rowSize: number;
  colSize: number;
  arr: number[][];
  private m: number[];

  constructor(options: { rowSize?: number; colSize?: number } = {}) {
    this.rowSize = options.rowSize ?? 40;
    this.colSize = options.colSize ?? 20;
    this.arr = arr(this.rowSize + 2, this.colSize + 2) as number[][];
    this.m = new Array<number>(1 << 9);
    this.buildMap().seed();
  }

  seed(): this {
    this.emitter();
    return this;
  }

  emitter(): void {
    const fig = [
      '000000000000000000000000100000000000',
      '000000000000000000000010100000000000',
      '000000000000110000001100000000000011',
      '000000000001000100001100000000000011',
      '110000000010000010001100000000000000',
      '110000000010001011000010100000000000',
      '000000000010000010000000100000000000',
      '000000000001000100000000000000000000',
      '000000000000110000000000000000000000',
    ];
    const row = 3;
    const col = 1;

    fig.forEach((line, i) => {
      line
        .split('')
        .map(Number)
        .forEach((v, j) => {
          this.arr[row + j][col + i] = v;
        });
    });
  }

  private countBit(x: number): number {
    return MASK.reduce((p, c) => (c & x ? p + 1 : p));
  }

  private buildMap(): this {
    for (let i = 0; i < 1 << 9; i++) {
      const x = this.countBit(i);
      if (i & 0o20) {
        this.m[i] = x === 3 || x === 4 ? 1 : 0;
      } else {
        this.m[i] = x === 3 ? 1 : 0;
      }
    }
    return this;
  }

  update(): this {
    for (let i = 1; i <= this.rowSize; i++) {
      let x = 0;
      x |= (this.arr[i - 1][1] & 1) << 2;
      x |= (this.arr[i][1] & 1) << 1;
      x |= this.arr[i + 1][1] & 1;
      for (let j = 1; j <= this.colSize; j++) {
        let y = 0;
        y |= (this.arr[i - 1][j + 1] & 1) << 2;
        y |= (this.arr[i][j + 1] & 1) << 1;
        y |= this.arr[i + 1][j + 1] & 1;
        x = ((x << 3) | y) & 0o777;
        this.arr[i][j] |= this.m[x] << 1;
      }
    }

    for (let i = 1; i <= this.rowSize; i++) {
      for (let j = 1; j <= this.colSize; j++) {
        this.arr[i][j] >>= 1;
      }
    }
    return this;
  }
}

export class AsideEffectGameOfLife extends AsideEffect {
  static readonly effectName = 'game-of-life';

  private gap = 2;
  private rowSize = 40;
  private colSize = 20;
  private origin = { x: 0, y: 0 };
  private g: GameOfLifeBoard;
  private cellSize = 0;
  private width = 0;
  private height = 0;

  constructor(option: AsideEffectOptions) {
    super(option);
    this.delay = 1000 / 24;
    this.g = new GameOfLifeBoard({
      rowSize: this.rowSize,
      colSize: this.colSize,
    });
    this.onResize();
  }

  override switch(): this {
    this.toggle();
    return this;
  }

  override reset(): this {
    super.reset();
    this.ctx.fillStyle = 'rgba(255,255,255,0.5)';
    return this;
  }

  protected override onTick(): void {
    this.g.update();
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = 1; i <= this.rowSize; i++) {
      for (let j = 1; j <= this.colSize; j++) {
        if (this.g.arr[i][j] === 1) {
          this.ctx.fillRect(
            this.origin.x + this.cellSize * (j - 1) + this.gap * j,
            this.origin.y + this.cellSize * (i - 1) + this.gap * i,
            this.cellSize,
            this.cellSize,
          );
        }
      }
    }
  }

  protected override onResize(): void {
    super.onResize();
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    if (this.width * 2 > this.height) {
      this.cellSize = (this.height - this.gap) / 40 - this.gap;
    } else {
      this.cellSize = (this.width - this.gap) / 20 - this.gap;
    }
    this.origin.x = (this.width - this.cellSize * 20 - this.gap * 21) / 2;
    this.origin.y = this.height - this.cellSize * 40 - this.gap * 41;
  }
}
