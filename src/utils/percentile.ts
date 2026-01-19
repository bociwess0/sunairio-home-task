/**
 * Computes the p-th percentile of a numeric array.
 *
 * This implementation uses linear interpolation
 * between nearest ranks, which matches common
 * statistical library behavior (e.g. NumPy, Pandas).
 *
 * @param values - array of numeric values
 * @param p - percentile to compute (1–99)
 * @returns the computed percentile value
 */
export function percentile(values: number[], p: number): number {

  
  if (values.length === 0) return NaN; // If the input array is empty, return NaN  to indicate that the percentile is undefined.
  
  const sorted = [...values].sort((a, b) => a - b); // Sort the values in ascending order.

  // Compute the fractional index corresponding to percentile p.
  const index = (p / 100) * (sorted.length - 1);

  // Identify the bounding indices.
  const lo = Math.floor(index);
  const hi = Math.ceil(index);

  if (lo === hi) return sorted[lo]; // If the index is an integer, return the exact value.

  return sorted[lo] + (sorted[hi] - sorted[lo]) * (index - lo); // Otherwise, linearly interpolate between the two surrounding values.
}
