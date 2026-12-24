import { arr } from '../util';
import { AsideEffect, type AsideEffectOptions } from './base';

type DirectionName = 'up' | 'right' | 'down' | 'left';

class Point {
  constructor(
    public x: number,
    public y: number,
  ) {}

  equal(p: Point): boolean {
    return p.x === this.x && p.y === this.y;
  }

  left(): Point {
    return new Point(this.x, this.y - 1);
  }

  right(): Point {
    return new Point(this.x, this.y + 1);
  }

  up(): Point {
    return new Point(this.x - 1, this.y);
  }

  down(): Point {
    return new Point(this.x + 1, this.y);
  }
}

class Edge {
  weight: number;
  constructor(
    public from: Point,
    public to: Point,
  ) {
    this.weight = Math.random();
  }
}

class Grid {
  row: number;
  column: number;
  points: Point[][];
  mst: number[][];
  hEdges: Edge[][];
  vEdges: Edge[][];

  constructor(options: { row?: number; column?: number } = {}) {
    this.row = options.row ?? 30;
    this.column = options.column ?? 10;
    this.points = arr(
      this.row,
      this.column,
      (i: number, j: number) => new Point(i, j),
    ) as Point[][];
    this.mst = arr(this.row, this.column, () => 0) as number[][];
    this.hEdges = arr(
      this.row,
      this.column - 1,
      (i: number, j: number) =>
        new Edge(this.points[i][j], this.points[i][j + 1]),
    ) as Edge[][];
    this.vEdges = arr(
      this.row - 1,
      this.column,
      (i: number, j: number) =>
        new Edge(this.points[i][j], this.points[i + 1][j]),
    ) as Edge[][];
    this.prim();
  }

  private getEdge(p1: Point, p2: Point): Edge {
    if (p1.x === p2.x) {
      return p1.y < p2.y
        ? this.hEdges[p1.x][p1.y]
        : this.hEdges[p2.x][p2.y];
    }
    return p1.x < p2.x ? this.vEdges[p1.x][p1.y] : this.vEdges[p2.x][p2.y];
  }

  private getAdjacent(p: Point): Point[] {
    const res: Point[] = [];
    if (p.x > 0) res.push(this.points[p.x - 1][p.y]);
    if (p.x < this.row - 1) res.push(this.points[p.x + 1][p.y]);
    if (p.y > 0) res.push(this.points[p.x][p.y - 1]);
    if (p.y < this.column - 1) res.push(this.points[p.x][p.y + 1]);
    return res;
  }

  private prim(): number[][] {
    const cValue = arr(this.row, this.column, () => 1) as number[][];
    const cEdge = arr(this.row, this.column, () => null) as (Edge | null)[][];
    const vertices = new Set<Point>();
    for (const row of this.points) {
      for (const p of row) {
        vertices.add(p);
      }
    }

    const initP =
      this.points[Math.floor(Math.random() * this.row)][
        Math.floor(Math.random() * this.column)
      ];
    vertices.delete(initP);
    for (const p of this.getAdjacent(initP)) {
      const edge = this.getEdge(initP, p);
      if (edge.weight < cValue[p.x][p.y]) {
        cValue[p.x][p.y] = edge.weight;
        cEdge[p.x][p.y] = edge;
      }
    }

    while (vertices.size > 0) {
      let minC = 1;
      let p: Point | null = null;
      vertices.forEach((e) => {
        const v = cValue[e.x][e.y];
        if (v < minC) {
          minC = v;
          p = e;
        }
      });
      if (!p) break;
      const chosen: Point = p;
      vertices.delete(chosen);
      for (const ap of this.getAdjacent(chosen)) {
        const edge = this.getEdge(ap, chosen);
        if (edge.weight < cValue[ap.x][ap.y]) {
          cValue[ap.x][ap.y] = edge.weight;
          cEdge[ap.x][ap.y] = edge;
        }
      }
      const tEdge = cEdge[chosen.x][chosen.y];
      if (tEdge) {
        if (tEdge.from.x === tEdge.to.x) {
          if (tEdge.from.y < tEdge.to.y) {
            this.mst[tEdge.from.x][tEdge.from.y] |= 0x2;
            this.mst[tEdge.to.x][tEdge.to.y] |= 0x8;
          } else {
            this.mst[tEdge.from.x][tEdge.from.y] |= 0x8;
            this.mst[tEdge.to.x][tEdge.to.y] |= 0x2;
          }
        } else if (tEdge.from.x < tEdge.to.x) {
          this.mst[tEdge.from.x][tEdge.from.y] |= 0x4;
          this.mst[tEdge.to.x][tEdge.to.y] |= 0x1;
        } else {
          this.mst[tEdge.from.x][tEdge.from.y] |= 0x1;
          this.mst[tEdge.to.x][tEdge.to.y] |= 0x4;
        }
      }
    }
    return this.mst;
  }

  makePath(): [number[][], Point[]] {
    const start = new Point(this.row, 0);
    const path = arr(this.row * 2, this.column * 2, () => -1) as number[][];
    const pIndex: Point[] = [];
    let next = start;
    let idx = 0;

    while (true) {
      path[next.x][next.y] = idx++;
      pIndex.push(next);
      const flag = this.mst[Math.floor(next.x / 2)][Math.floor(next.y / 2)];
      if (next.x % 2 && next.y % 2) {
        next = flag & 0x4 ? next.down() : next.left();
      } else if (next.x % 2) {
        next = flag & 0x8 ? next.left() : next.up();
      } else if (next.y % 2) {
        next = flag & 0x2 ? next.right() : next.down();
      } else {
        next = flag & 0x1 ? next.up() : next.right();
      }
      if (next.equal(start)) break;
    }

    return [path, pIndex];
  }
}

const D: Record<DirectionName, number> = {
  up: 0x1,
  right: 0x2,
  down: 0x4,
  left: 0x8,
};

const STUBBORN_PROB = 0.2;

class Snake {
  r: number;
  c: number;
  total: number;
  grid: boolean[][];
  pC: number;
  pI: number;
  arr: Point[];
  directions: number[];
  len: number;
  head: number;
  stubborn: boolean;
  stubbornSteps: number;

  constructor(
    private path: number[][],
    private pArr: Point[],
  ) {
    this.r = this.path.length;
    this.c = this.path[0].length;
    const halfR = this.r / 2;
    this.total = this.r * this.c;
    this.grid = arr(this.r, this.c, () => true) as boolean[][];
    this.pC = this.total;
    this.pI = 0;
    this.arr = [
      new Point(halfR, 0),
      new Point(halfR, -3),
      new Point(halfR, -2),
      new Point(halfR, -1),
    ];
    this.directions = [0x2, 0x2, 0x2, 0x2];
    this.grid[halfR][0] = false;
    this.len = 4;
    this.head = 0;
    this.stubborn = false;
    this.stubbornSteps = this.len / 2;
  }

  private dCompose(d1: number, d2: number): number {
    return d1 === d2 ? d1 : ((d1 << 4) | d2) & 0xff;
  }

  private firstD(d: number): number {
    return (d >> 4) & 0xf;
  }

  private secondD(d: number): number {
    return d & 0xf;
  }

  private updatePathTo(pU: Point): void {
    while (!pU.equal(this.pArr[this.pI])) {
      const p = this.pArr[this.pI];
      this.path[p.x][p.y] = this.pC++;
      this.pI = (this.pI + 1) % this.total;
    }
  }

  private turn(direction: DirectionName, grow: boolean): this {
    const ph = this.arr[this.head];
    if (grow) {
      const h = ph[direction]();
      this.arr.splice(this.head + 1, 0, h);
      this.directions.splice(this.head + 1, 0, D[direction]);
      this.directions[this.head] = this.dCompose(
        this.directions[this.head],
        D[direction],
      );
      this.grid[h.x][h.y] = false;
      this.head++;
      this.len++;
    } else {
      this.directions[this.head] = this.dCompose(
        this.directions[this.head],
        D[direction],
      );
      this.head = (this.head + 1) % this.len;

      const h = ph[direction]();
      const t = this.arr[this.head];
      this.grid[h.x][h.y] = false;
      if (this.grid[t.x]?.[t.y] !== undefined) {
        this.grid[t.x][t.y] = true;
      }
      this.arr[this.head] = h;

      const secondLast = (this.head + 1) % this.len;
      if (this.firstD(this.directions[secondLast]) === this.directions[this.head]) {
        this.directions[secondLast] = this.secondD(this.directions[secondLast]);
      }
      this.directions[this.head] = D[direction];
    }
    this.updatePathTo(this.arr[this.head]);
    return this;
  }

  private adjacents(): [DirectionName, Point][] {
    const res: [DirectionName, Point][] = [];
    const ph = this.arr[this.head];
    if (ph.x > 0) res.push(['up', ph.up()]);
    if (ph.x < this.r - 1) res.push(['down', ph.down()]);
    if (ph.y > 0) res.push(['left', ph.left()]);
    if (ph.y < this.c - 1) res.push(['right', ph.right()]);
    return res;
  }

  next(food: Point): boolean {
    const ph = this.arr[this.head];
    const pt = this.arr[(this.head + 1) % this.len];
    const fIndex = this.path[food.x][food.y];
    const hIndex = this.path[ph.x][ph.y];
    const tIndex = this.path[pt.x]?.[pt.y] || Infinity;
    let direction: DirectionName | null = null;
    let nIndex = hIndex + 1;
    const ads = this.adjacents();

    if (this.stubborn) {
      for (const [d, p] of ads) {
        if (this.pArr[nIndex % this.total].equal(p)) {
          direction = d;
          break;
        }
      }
      if (--this.stubbornSteps < 0) {
        this.stubbornSteps = this.len / 2;
        this.stubborn = Math.random() < STUBBORN_PROB;
      }
    } else {
      this.stubborn = Math.random() < STUBBORN_PROB;
      for (const [d, p] of ads) {
        const pIdx = this.path[p.x][p.y];
        if (fIndex >= pIdx && pIdx >= nIndex && pIdx < tIndex) {
          nIndex = pIdx;
          direction = d;
        }
      }
    }

    if (direction) {
      this.turn(direction, nIndex === fIndex);
    }
    return nIndex === fIndex;
  }

  draw(
    ctx: CanvasRenderingContext2D,
    l: number,
    t: number,
    s: number,
    r: number,
  ): void {
    this.directions.forEach((d, i) => {
      const p = this.arr[i];
      ctx.save();
      ctx.translate(l + s * (p.y + 0.5), t + s * (p.x + 0.5));
      if (d & (d - 1)) {
        if (d === ((0x1 << 4) | 0x2) || d === ((0x8 << 4) | 0x4)) {
          ctx.rotate(0.5 * Math.PI);
        } else if (d === ((0x1 << 4) | 0x8) || d === ((0x2 << 4) | 0x4)) {
          ctx.rotate(Math.PI);
        } else if (d === ((0x2 << 4) | 0x1) || d === ((0x4 << 4) | 0x8)) {
          ctx.rotate(-0.5 * Math.PI);
        }
        ctx.beginPath();
        ctx.moveTo((s * -r) / 2, s * -0.5);
        ctx.lineTo((s * r) / 2, s * -0.5);
        ctx.lineTo((s * r) / 2, (s * -r) / 2);
        ctx.lineTo(s * 0.5, (s * -r) / 2);
        ctx.lineTo(s * 0.5, (s * r) / 2);
        ctx.lineTo((s * -r) / 2, (s * r) / 2);
        ctx.closePath();
        ctx.fill();
      } else {
        if (d === 0x1 || d === 0x4) {
          ctx.rotate(0.5 * Math.PI);
        }
        ctx.fillRect(s * -0.5, (s * -r) / 2, s, s * r);
      }
      ctx.restore();
    });
  }
}

export class AsideEffectSnake extends AsideEffect {
  static readonly effectName = 'snake';

  private width: number;
  private height: number;
  private ratio = 0.5;
  private colSize = 10;
  private rowSize = 24;
  private snake: Snake;
  private food: Point | null;
  private cellSize = 0;
  private leftPad = 0;
  private topPad = 0;

  constructor(option: AsideEffectOptions) {
    super(option);
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    const grid = new Grid({
      row: this.rowSize / 2,
      column: this.colSize / 2,
    });
    const [path, pI] = grid.makePath();
    this.snake = new Snake(path, pI);
    this.food = this.newFood();
    this.onResize();
  }

  override reset(): this {
    super.reset();
    this.ctx.fillStyle = 'rgba(255,255,255,0.5)';
    return this;
  }

  protected override onTick(): void {
    if (this.food && this.snake.next(this.food)) {
      this.food = this.newFood();
    }

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.snake.draw(
      this.ctx,
      this.leftPad,
      this.topPad,
      this.cellSize,
      this.ratio,
    );

    if (!this.food) {
      this.pause();
      return;
    }

    this.ctx.beginPath();
    this.ctx.arc(
      this.leftPad + (this.food.y + 0.5) * this.cellSize,
      this.topPad + (this.food.x + 0.5) * this.cellSize,
      this.ratio * this.cellSize * 0.5,
      0,
      2 * Math.PI,
    );
    this.ctx.closePath();
    this.ctx.fill();
  }

  private newFood(): Point | null {
    let count = this.colSize * this.rowSize - this.snake.len;
    if (count === 0) return null;
    for (let i = 0; i < this.rowSize; i++) {
      for (let j = 0; j < this.colSize; j++) {
        if (this.snake.grid[i][j] && Math.random() < 1 / count--) {
          return new Point(i, j);
        }
      }
    }
    return null;
  }

  protected override onResize(): void {
    super.onResize();
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.cellSize = Math.min(
      Math.floor(this.width / this.colSize),
      Math.floor(this.height / this.rowSize),
    );
    this.leftPad = Math.floor((this.width - this.cellSize * this.colSize) / 2);
    this.topPad = Math.floor((this.height - this.cellSize * this.rowSize) / 2);
  }
}
