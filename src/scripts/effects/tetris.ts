import {
  arr,
  rotateArrayClockwise,
  rotateArrayCounterClockwise,
  shuffle,
} from '../util';
import { AsideEffect, type AsideEffectOptions } from './base';

// Credit: https://github.com/LeeYiyuan/tetrisai
const ROW = 25;
const COL = 10;

class Piece {
  dimension: number;
  row: number;
  column: number;

  constructor(
    public variance: number,
    public cells: number[][],
  ) {
    this.dimension = cells.length;
    this.row = 0;
    this.column = Math.floor((COL - this.dimension) / 2);
  }

  static fromIndex(index: number): Piece {
    switch (index) {
      case 0:
        return new Piece(1, [
          [1, 1],
          [1, 1],
        ]);
      case 1:
        return new Piece(4, [
          [1, 0, 0],
          [1, 1, 1],
          [0, 0, 0],
        ]);
      case 2:
        return new Piece(4, [
          [0, 0, 1],
          [1, 1, 1],
          [0, 0, 0],
        ]);
      case 3:
        return new Piece(2, [
          [1, 1, 0],
          [0, 1, 1],
          [0, 0, 0],
        ]);
      case 4:
        return new Piece(2, [
          [0, 1, 1],
          [1, 1, 0],
          [0, 0, 0],
        ]);
      case 5:
        return new Piece(4, [
          [0, 1, 0],
          [1, 1, 1],
          [0, 0, 0],
        ]);
      case 6:
      default:
        return new Piece(2, [
          [0, 0, 0, 0],
          [1, 1, 1, 1],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ]);
    }
  }

  clone(): Piece {
    const c = this.cells.map((row) => row.slice());
    const piece = new Piece(this.variance, c);
    piece.row = this.row;
    piece.column = this.column;
    return piece;
  }

  rotate(clockwise: boolean): this {
    if (clockwise) {
      rotateArrayClockwise(this.cells);
    } else {
      rotateArrayCounterClockwise(this.cells);
    }
    return this;
  }

  calcOffset(p: Piece): { rowOffset: number; columnOffset: number } {
    return {
      rowOffset: this.row - p.row,
      columnOffset: this.column - p.column,
    };
  }
}

class RandomPieceGenerator {
  private bag = [0, 1, 2, 3, 4, 5, 6];
  private iterator = 0;

  constructor() {
    this.init();
  }

  private init(): this {
    shuffle(this.bag);
    this.iterator = 0;
    return this;
  }

  next(): Piece {
    if (this.iterator === this.bag.length) {
      this.init();
    }
    return Piece.fromIndex(this.bag[this.iterator++]);
  }
}

class TetrisGrid {
  cells: number[][];
  rows: number[];

  constructor(
    public rowSize: number,
    public colSize: number,
  ) {
    this.cells = arr(rowSize, colSize) as number[][];
    this.rows = arr(rowSize) as number[];
  }

  isLine(row: number): boolean {
    return this.rows[row] === this.colSize;
  }

  isEmptyRow(row: number): boolean {
    return this.rows[row] === 0;
  }

  clearLines(): number {
    let dis = 0;
    for (let i = this.rowSize - 1; i >= 0; i--) {
      if (this.isLine(i)) {
        ++dis;
        for (let j = 0; j < this.colSize; j++) {
          this.cells[i][j] = 0;
        }
        this.rows[i] = 0;
      } else if (dis > 0) {
        for (let j = 0; j < this.colSize; j++) {
          this.cells[i + dis][j] = this.cells[i][j];
          this.cells[i][j] = 0;
        }
        this.rows[i + dis] = this.rows[i];
        this.rows[i] = 0;
      }
    }
    return dis;
  }

  overflowed(): boolean {
    return !this.isEmptyRow(0) || !this.isEmptyRow(1);
  }

  calcFeatures(): [number, number, number, number] {
    const colHeight = new Array<number>(this.colSize).fill(0);
    let cumulatedHeight = 0;
    let bumpiness = 0;
    let holes = 0;
    let lines = 0;

    for (let j = 0; j < this.colSize; j++) {
      let block = false;
      for (let i = 0; i < this.rowSize; i++) {
        if (this.cells[i][j] === 1) {
          block = true;
          if (!colHeight[j]) {
            colHeight[j] = this.rowSize - i;
          }
        }
        if (block) {
          holes += 1 - this.cells[i][j];
        }
      }
      cumulatedHeight += colHeight[j];
    }

    for (let i = 0; i < this.rowSize; i++) {
      if (this.isLine(i)) ++lines;
    }

    for (let i = 0; i < this.colSize - 1; i++) {
      bumpiness += Math.abs(colHeight[i] - colHeight[i + 1]);
    }

    return [cumulatedHeight, lines, holes, bumpiness];
  }

  addPiece(p: Piece): this {
    for (let i = 0; i < p.dimension; i++) {
      for (let j = 0; j < p.dimension; j++) {
        const r = p.row + i;
        const c = p.column + j;
        if (p.cells[i][j] === 1) {
          this.cells[r][c] = 1;
          ++this.rows[r];
        }
      }
    }
    return this;
  }

  removePiece(p: Piece): this {
    for (let i = 0; i < p.dimension; i++) {
      for (let j = 0; j < p.dimension; j++) {
        const r = p.row + i;
        const c = p.column + j;
        if (p.cells[i][j] === 1) {
          this.cells[r][c] = 0;
          --this.rows[r];
        }
      }
    }
    return this;
  }

  valid(p: Piece): boolean {
    for (let i = 0; i < p.dimension; i++) {
      for (let j = 0; j < p.dimension; j++) {
        const r = p.row + i;
        const c = p.column + j;
        if (
          p.cells[i][j] === 1 &&
          (c < 0 || c >= this.colSize || r >= this.rowSize || this.cells[r][c] !== 0)
        ) {
          return false;
        }
      }
    }
    return true;
  }

  canMoveDown(p: Piece): boolean {
    for (let i = 0; i < p.dimension; i++) {
      for (let j = 0; j < p.dimension; j++) {
        const r = p.row + i + 1;
        const c = p.column + j;
        if (
          p.cells[i][j] === 1 &&
          r >= 0 &&
          (r >= this.rowSize || this.cells[r][c] !== 0)
        ) {
          return false;
        }
      }
    }
    return true;
  }

  canMoveLeft(p: Piece): boolean {
    for (let i = 0; i < p.dimension; i++) {
      for (let j = 0; j < p.dimension; j++) {
        const r = p.row + i;
        const c = p.column + j - 1;
        if (p.cells[i][j] === 1 && (c < 0 || this.cells[r][c] !== 0)) {
          return false;
        }
      }
    }
    return true;
  }

  canMoveRight(p: Piece): boolean {
    for (let i = 0; i < p.dimension; i++) {
      for (let j = 0; j < p.dimension; j++) {
        const r = p.row + i;
        const c = p.column + j + 1;
        if (
          p.cells[i][j] === 1 &&
          (c >= this.colSize || this.cells[r][c] !== 0)
        ) {
          return false;
        }
      }
    }
    return true;
  }

  rotateOffset(p: Piece): { rowOffset: number; columnOffset: number } | null {
    const _p = p.clone();
    _p.rotate(true);
    if (this.valid(_p)) return _p.calcOffset(p);

    const initRow = _p.row;
    const initCol = _p.column;

    for (let i = 0; i < _p.dimension - 1; i++) {
      _p.column = initCol + i;
      if (this.valid(_p)) return _p.calcOffset(p);

      for (let j = 0; j < _p.dimension - 1; j++) {
        _p.row = initRow - j;
        if (this.valid(_p)) return _p.calcOffset(p);
      }
      _p.row = initRow;
    }
    _p.column = initCol;

    for (let i = 0; i < _p.dimension - 1; i++) {
      _p.column = initCol - i;
      if (this.valid(_p)) return _p.calcOffset(p);

      for (let j = 0; j < _p.dimension - 1; j++) {
        _p.row = initRow - j;
        if (this.valid(_p)) return _p.calcOffset(p);
      }
      _p.row = initRow;
    }
    _p.column = initCol;

    return null;
  }
}

class TetrisAI {
  constructor(private weights: [number, number, number, number]) {}

  best(
    grid: TetrisGrid,
    currP: Piece,
  ): { piece: Piece | null; score: number } {
    let bestPiece: Piece | null = null;
    let highestScore = -Infinity;
    const originalP = currP.clone();

    for (let rotation = 0; rotation < 4; rotation++) {
      const _p = originalP.rotate(true).clone();
      while (grid.canMoveLeft(_p)) --_p.column;

      while (grid.valid(_p)) {
        while (grid.canMoveDown(_p)) ++_p.row;

        grid.addPiece(_p);
        const score = grid
          .calcFeatures()
          .reduce((acc, c, i) => acc + c * this.weights[i], 0);
        grid.removePiece(_p);

        _p.row = originalP.row;

        if (score > highestScore) {
          bestPiece = _p.clone();
          highestScore = score;
        }
        ++_p.column;
      }
    }

    return { piece: bestPiece, score: highestScore };
  }
}

export class AsideEffectTetris extends AsideEffect {
  static readonly effectName = 'tetris';

  private width: number;
  private height: number;
  private origin = { x: 0, y: 0 };
  private gap = 2;
  private cellSize = 0;
  private grid: TetrisGrid;
  private rpg: RandomPieceGenerator;
  private ai: TetrisAI;
  private aiActive = true;
  private currentPieces: Piece[];
  private currentIdx = 0;
  private tickPerAction = 0;
  private currentTick = 0;
  private currP: Piece | null;
  private score = 0;
  private alive = true;

  constructor(option: AsideEffectOptions) {
    super(option);
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.onResize();

    this.grid = new TetrisGrid(ROW + 2, COL);
    this.rpg = new RandomPieceGenerator();
    this.ai = new TetrisAI([-0.51006, 0.760666, -0.35663, -0.184483]);
    this.currentPieces = [this.rpg.next(), this.rpg.next()];
    this.currP = this.aiActive ? this.aiMove() : this.currentPieces[this.currentIdx];
  }

  override reset(): this {
    super.reset();
    this.ctx.fillStyle = 'rgba(255,255,255,0.5)';
    if (this.alive) return this;

    this.alive = true;
    this.grid = new TetrisGrid(ROW + 2, COL);
    if (!this.aiActive) {
      this.aiActive = true;
      this.tickPerAction = 0;
      window.removeEventListener('keydown', this.onKeyDown);
    }
    this.currentPieces = [this.rpg.next(), this.rpg.next()];
    this.currentIdx = 0;
    this.currP = this.aiMove();
    this.score = 0;
    return this;
  }

  protected override onTick(): void {
    this.update(this.currentTick++);
  }

  private update(tick: number): void {
    if (tick & this.tickPerAction) return;
    this.gravity();
    if (!this.alive || !this.currP) {
      this.pause();
      return;
    }

    this.grid.addPiece(this.currP);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = 2; i < this.grid.rowSize; i++) {
      for (let j = 0; j < this.grid.colSize; j++) {
        if (this.grid.cells[i][j] === 1) {
          this.ctx.fillRect(
            this.origin.x + this.cellSize * j + this.gap * (j + 1),
            this.origin.y + this.cellSize * (i - 2) + this.gap * (i - 1),
            this.cellSize,
            this.cellSize,
          );
        }
      }
    }

    this.grid.removePiece(this.currP);
  }

  override switch(): this {
    this.aiActive = !this.aiActive;
    this.tickPerAction ^= 0x07;
    if (this.aiActive) {
      window.removeEventListener('keydown', this.onKeyDown);
    } else {
      window.addEventListener('keydown', this.onKeyDown);
    }
    return this;
  }

  private gravity(): void {
    if (this.currP && this.grid.canMoveDown(this.currP)) {
      ++this.currP.row;
    } else {
      this.setCurrP();
    }
  }

  private setCurrP(): void {
    if (this.currP) {
      this.grid.addPiece(this.currP);
    }
    this.score += this.grid.clearLines();
    if (this.grid.overflowed()) {
      this.alive = false;
      return;
    }

    this.currentPieces[this.currentIdx] = this.rpg.next();
    this.currP = this.aiActive
      ? this.aiMove()
      : this.currentPieces[this.currentIdx];
  }

  private aiMove(): Piece | null {
    let res: { piece: Piece | null; score: number } = {
      piece: null,
      score: -Infinity,
    };
    this.currentPieces.forEach((p, i) => {
      const tmp = this.ai.best(this.grid, p);
      if (tmp.score > res.score) {
        res = tmp;
        this.currentIdx = i;
      }
    });
    return res.piece;
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (!this.currP) return;
    switch (e.key) {
      case 'ArrowLeft':
        if (this.grid.canMoveLeft(this.currP)) --this.currP.column;
        break;
      case 'ArrowUp': {
        const offset = this.grid.rotateOffset(this.currP);
        if (offset) {
          this.currP.rotate(true);
          this.currP.row += offset.rowOffset;
          this.currP.column += offset.columnOffset;
        }
        break;
      }
      case 'ArrowRight':
        if (this.grid.canMoveRight(this.currP)) ++this.currP.column;
        break;
      case 'ArrowDown':
        while (this.grid.canMoveDown(this.currP)) ++this.currP.row;
        break;
    }
  };

  protected override onResize(): void {
    super.onResize();
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    if (this.width * ROW > this.height * COL) {
      this.cellSize = (this.height - this.gap) / ROW - this.gap;
    } else {
      this.cellSize = (this.width - this.gap) / COL - this.gap;
    }
    this.origin.x = (this.width - this.cellSize * COL - this.gap * (COL + 1)) / 2;
    this.origin.y = this.height - this.cellSize * ROW - this.gap * (ROW + 1);
  }
}
