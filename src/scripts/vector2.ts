export class Vector2 {
  x: number;
  y: number;
  magnitude: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.magnitude = Math.sqrt(x * x + y * y);
  }

  add(v: Vector2): Vector2 {
    return new Vector2(this.x + v.x, this.y + v.y);
  }

  minus(v: Vector2): Vector2 {
    return new Vector2(this.x - v.x, this.y - v.y);
  }

  dot(v: Vector2): number {
    return this.x * v.x + this.y * v.y;
  }

  times(a: number): Vector2 {
    return new Vector2(this.x * a, this.y * a);
  }

  div(a: number): Vector2 {
    return new Vector2(this.x / a, this.y / a);
  }

  std(): Vector2 {
    return this.div(this.magnitude);
  }
}
