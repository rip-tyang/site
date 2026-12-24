export interface IntervalHandle {
  value: number;
}

export function requestInterval(options: {
  fn: () => void;
  delay?: number;
}): IntervalHandle {
  const { fn, delay } = options;
  const handle: IntervalHandle = { value: 0 };

  if (!delay) {
    const loop = () => {
      handle.value = window.requestAnimationFrame(loop);
      fn();
    };
    handle.value = window.requestAnimationFrame(loop);
  } else {
    let start = performance.now();
    const loop = (now: number) => {
      handle.value = window.requestAnimationFrame(loop);
      if (now - start >= delay) {
        fn();
        start = now;
      }
    };
    handle.value = window.requestAnimationFrame(loop);
  }

  return handle;
}

export function clearRequestInterval(handle: IntervalHandle | null): void {
  if (handle) {
    window.cancelAnimationFrame(handle.value);
  }
}

export function loopFunc(delay: number, func: () => void): ReturnType<typeof setInterval> {
  return setInterval(func, delay);
}

/**
 * Construct a multidimensional array filled with 0 or values returned by a generator function.
 *
 * Examples:
 * - arr() -> []
 * - arr(2) -> [0, 0]
 * - arr(2, 3) -> [[0, 0, 0], [0, 0, 0]]
 * - arr(2, 3, (i, j) => i + j) -> [[0, 1, 2], [1, 2, 3]]
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function arr(...args: any[]): any[] {
  if (args.length === 0 || args[0] == null) {
    return [];
  }

  const firstSize = args[0];
  if (typeof firstSize !== 'number' || !Number.isFinite(firstSize)) {
    throw new TypeError('first param should be a finite number');
  }

  const last = args[args.length - 1];
  const generator: (...indices: number[]) => unknown =
    typeof last === 'function' ? last : () => 0;
  const dims: number[] =
    typeof last === 'function' ? args.slice(0, -1) : args.slice();

  const build = (dimIndex: number, indices: number[]): unknown => {
    if (dimIndex >= dims.length) {
      return generator(...indices);
    }
    const size = dims[dimIndex];
    const result = new Array(size);
    for (let i = 0; i < size; i++) {
      result[i] = build(dimIndex + 1, [...indices, i]);
    }
    return result;
  };

  return build(0, []) as unknown[];
}

/** Fisher-Yates (Knuth) in-place shuffle. */
export function shuffle<T>(array: T[]): T[];
export function shuffle(array: unknown): null;
export function shuffle<T>(array: unknown): T[] | null {
  if (!Array.isArray(array)) {
    return null;
  }
  let currentIndex = array.length;
  while (currentIndex !== 0) {
    const randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex],
      array[currentIndex],
    ];
  }
  return array as T[];
}

/** Deep clone a nested array of primitives; throws on plain objects. */
export function cloneArray<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => cloneArray(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    throw new Error('Cannot clone nested array with object');
  }
  return value;
}

export function isSquareArray(value: unknown): value is unknown[][] {
  return (
    Array.isArray(value) &&
    Array.isArray(value[0]) &&
    value.length === value[0].length
  );
}

/** Rotate a square 2D array in-place clockwise. */
export function rotateArrayClockwise<T>(matrix: T[][]): T[][] {
  if (!isSquareArray(matrix)) {
    throw new Error('Not a square array');
  }

  const size = matrix.length;
  const center = Math.floor(size / 2);

  for (let i = 0; i < center; i++) {
    for (let j = i; j < size - i - 1; j++) {
      const top = matrix[i][j];
      matrix[i][j] = matrix[size - j - 1][i];
      matrix[size - j - 1][i] = matrix[size - i - 1][size - j - 1];
      matrix[size - i - 1][size - j - 1] = matrix[j][size - i - 1];
      matrix[j][size - i - 1] = top;
    }
  }

  return matrix;
}

/** Rotate a square 2D array in-place counter-clockwise. */
export function rotateArrayCounterClockwise<T>(matrix: T[][]): T[][] {
  if (!isSquareArray(matrix)) {
    throw new Error('Not a square array');
  }

  const size = matrix.length;
  const center = Math.floor(size / 2);

  for (let i = 0; i < center; i++) {
    for (let j = i; j < size - i - 1; j++) {
      const top = matrix[i][j];
      matrix[i][j] = matrix[j][size - i - 1];
      matrix[j][size - i - 1] = matrix[size - i - 1][size - j - 1];
      matrix[size - i - 1][size - j - 1] = matrix[size - j - 1][i];
      matrix[size - j - 1][i] = top;
    }
  }

  return matrix;
}
