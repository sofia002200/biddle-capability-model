/**
 * Returns how many discrete values a (start, end, step) range expands to.
 *
 * MUST stay byte-equivalent to the Python implementation in
 * `apps/backend/app/scenario_generator.py::count_values`. The shared test
 * vector in `tests/count_values_vectors.json` is consumed by both sides.
 *
 * - `end` and `step` may be null (representing a single-value scenario).
 * - Returns 0 for invalid ranges (end < start, step <= 0).
 * - The Math.round on (end-start)/step is critical for floating-point steps:
 *   without it, 0.1 → 0.5 step 0.05 would give 8 values instead of 9.
 */
export function countValues(
  start: number,
  end: number | null,
  step: number | null,
): number {
  if (end === null || step === null) return 1;
  if (end < start) return 0;
  if (step <= 0) return 0;
  if (step > end - start) return 1;
  return Math.round((end - start) / step) + 1;
}
