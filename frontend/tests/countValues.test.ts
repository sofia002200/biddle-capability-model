/**
 * The same shared JSON vector consumed by the Python tests. If you change
 * either the Python `count_values` or the TypeScript `countValues`, run both
 * suites — they MUST agree byte-for-byte.
 */
import { describe, expect, test } from "vitest";
import vectors from "../../backend/tests/count_values_vectors.json";
import { countValues } from "../lib/countValues";

interface Vector {
  label: string;
  start: number;
  end: number | null;
  step: number | null;
  expected: number;
}

describe("countValues — parity with Python `count_values`", () => {
  for (const v of vectors as Vector[]) {
    test(v.label, () => {
      const actual = countValues(v.start, v.end, v.step);
      expect(actual).toBe(v.expected);
    });
  }
});

describe("countValues — additional spot checks", () => {
  test("the 0.1→0.5 step 0.05 floating-point trap", () => {
    expect(countValues(0.1, 0.5, 0.05)).toBe(9);
  });
  test("single value when end & step are null", () => {
    expect(countValues(1985, null, null)).toBe(1);
  });
  test("invalid ranges produce 0", () => {
    expect(countValues(10, 5, 1)).toBe(0);
    expect(countValues(0, 10, 0)).toBe(0);
    expect(countValues(0, 10, -1)).toBe(0);
  });
});
