import { describe, expect, it } from 'vitest';
import {
  arr,
  cloneArray,
  isSquareArray,
  rotateArrayClockwise,
  rotateArrayCounterClockwise,
  shuffle,
} from '../util';

describe('Util.arr', () => {
  it('should return an empty array when called without argument', () => {
    const t = arr();
    expect(Array.isArray(t)).toBe(true);
    expect(t).toHaveLength(0);
  });

  it('should return a zero-filled array with first argument as length', () => {
    const randomLen = Math.floor(Math.random() * 10);
    const t = arr(randomLen);
    expect(Array.isArray(t)).toBe(true);
    expect(t).toHaveLength(randomLen);
    expect(t.every((v) => v === 0)).toBe(true);
  });

  it('should return a zero-filled multidimensional array', () => {
    const randomL1 = Math.floor(Math.random() * 10);
    const randomL2 = Math.floor(Math.random() * 10);
    const t = arr(randomL1, randomL2);
    expect(Array.isArray(t)).toBe(true);
    expect(t).toHaveLength(randomL1);
    for (const row of t) {
      expect(row).toHaveLength(randomL2);
      expect(row.every((v: number) => v === 0)).toBe(true);
    }
  });

  it('should return multidimensional array filled with function given as last parameter', () => {
    const randomL1 = Math.floor(Math.random() * 10);
    const randomL2 = Math.floor(Math.random() * 10);
    const val = Math.floor(Math.random() * 10);
    const t = arr(randomL1, randomL2, () => val);
    expect(t).toHaveLength(randomL1);
    for (const row of t) {
      expect(row).toHaveLength(randomL2);
      expect(row.every((v: number) => v === val)).toBe(true);
    }
  });

  it('should pass indices of every dimension into the generator function', () => {
    const randomL1 = Math.floor(Math.random() * 10);
    const randomL2 = Math.floor(Math.random() * 10);
    const t = arr(randomL1, randomL2, (a: number, b: number) => a + b);
    expect(t).toHaveLength(randomL1);
    t.forEach((row: number[], i: number) => {
      expect(row).toHaveLength(randomL2);
      row.forEach((v, j) => {
        expect(v).toBe(i + j);
      });
    });
  });
});

describe('Util.shuffle', () => {
  it('should return null with invalid argument', () => {
    const inputs = [null, undefined, true, false, 0, 1, '', {}];
    const results = inputs.map((e) => shuffle(e));
    expect(results.every((r) => r === null)).toBe(true);
  });

  it('should be ok with empty array', () => {
    const t = shuffle([]);
    expect(t).toEqual([]);
  });

  it('should not change elements', () => {
    const orig = arr(Math.floor(Math.random() * 10), () =>
      Math.floor(Math.random() * 10),
    ) as number[];
    const snapshot = [...orig].sort((a, b) => a - b);
    const t = shuffle(orig);
    expect(t).toHaveLength(snapshot.length);
    expect([...t].sort((a, b) => a - b)).toEqual(snapshot);
  });
});

describe('Util.cloneArray', () => {
  it('should throw error when array contains an object', () => {
    expect(() => cloneArray([{}])).toThrow(Error);
  });

  it('should deep clone array', () => {
    const dims = arr(1 + Math.floor(Math.random() * 4), () =>
      Math.floor(Math.random() * 8),
    );
    const tArr = arr(...dims, () => Math.floor(Math.random() * 100));
    expect(cloneArray(tArr)).toEqual(tArr);
  });
});

describe('Util.isSquareArray', () => {
  it('should return false with invalid argument', () => {
    const inputs = [null, undefined, true, false, 0, 1, '', {}];
    expect(inputs.map((e) => isSquareArray(e)).every((r) => r === false)).toBe(
      true,
    );
  });

  it('should identify a square array', () => {
    expect(isSquareArray(arr(4, 4))).toBe(true);
    expect(isSquareArray(arr(4, 3))).toBe(false);
    expect(isSquareArray(arr(3, 5))).toBe(false);
  });
});

describe('Util.rotateArrayClockwise', () => {
  it('should throw error with non-square 2d array', () => {
    expect(() => rotateArrayClockwise(arr(3, 4))).toThrow(Error);
  });

  it('should rotate a 2d array clockwise', () => {
    const tArr = [
      [1, 2, 3, 4],
      [1, 2, 3, 4],
      [1, 2, 3, 4],
      [1, 2, 3, 4],
    ];
    const expected = [
      [1, 1, 1, 1],
      [2, 2, 2, 2],
      [3, 3, 3, 3],
      [4, 4, 4, 4],
    ];
    expect(rotateArrayClockwise(tArr)).toEqual(expected);
  });
});

describe('Util.rotateArrayCounterClockwise', () => {
  it('should throw error with non-square 2d array', () => {
    expect(() => rotateArrayCounterClockwise(arr(3, 4))).toThrow(Error);
  });

  it('should rotate a 2d array counter-clockwise', () => {
    const tArr = [
      [1, 1, 1, 1],
      [2, 2, 2, 2],
      [3, 3, 3, 3],
      [4, 4, 4, 4],
    ];
    const expected = [
      [1, 2, 3, 4],
      [1, 2, 3, 4],
      [1, 2, 3, 4],
      [1, 2, 3, 4],
    ];
    expect(rotateArrayCounterClockwise(tArr)).toEqual(expected);
  });
});
