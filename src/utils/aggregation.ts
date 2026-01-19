import type { RawRow, Period, Aggregation, ChartPoint } from "../types";
import { percentile } from "./percentile";
import { DateTime } from "luxon";

/**
 * Internal helper type representing a time bucket.
 *
 * - datetime: normalized timestamp (start of hour/day/month)
 * - rows: all RawRow entries that fall into this bucket
 */
type Group = {
  datetime: Date;
  rows: RawRow[];
};

/**
 * Aggregates raw simulation data into chart-ready points.
 *
 * This function performs:
 * 1) time-based grouping (hourly / daily / monthly)
 * 2) per-path aggregation (min / max / mean)
 * 3) percentile calculation across all paths
 */
export function aggregate(
  data: RawRow[],
  period: Period,
  agg: Aggregation,
  percentiles: number[]
): ChartPoint[] {

  /**
   * Groups are stored in a dictionary keyed by ISO datetime string.
   * The value contains the normalized datetime and all rows in that bucket.
   */
  const groups: Record<string, Group> = {};

  // ======================
  // 1) GROUP DATA BY PERIOD
  // ======================

  /**
   * Iterate over all raw rows and assign each row
   * to the correct time bucket.
   *
   * IMPORTANT:
   * We use Luxon DateTime operations instead of string parsing
   * to avoid timezone and formatting issues.
   */
  data.forEach((row) => {
    const dt = DateTime.fromJSDate(row.sim_datetime);

    /**
     * Normalize the timestamp to the beginning of the selected period.
     * This ensures consistent grouping.
     */
    const bucket =
      period === "hourly"
        ? dt.startOf("hour")
        : period === "daily"
        ? dt.startOf("day")
        : dt.startOf("month");

    /**
     * Use ISO string as a stable dictionary key.
     */
    const key = bucket.toISO();
    if (!key) return;

    /**
     * Initialize the group if it does not exist.
     */
    if (!groups[key]) {
      groups[key] = {
        datetime: bucket.toJSDate(),
        rows: [],
      };
    }

    /**
     * Add the current row to its corresponding time bucket.
     */
    groups[key].rows.push(row);
  });

  // ======================
  // 2) AGGREGATION + PERCENTILES
  // ======================

  /**
   * Convert grouped data into chart points.
   * Each group produces exactly one ChartPoint.
   */
  return Object.values(groups).map(({ datetime, rows }) => {

    /**
     * Extract all simulation path keys (exclude sim_datetime).
     */
    const pathKeys = Object.keys(rows[0]).filter(
      (k) => k !== "sim_datetime"
    );

    // ----------------------
    // 2a) AGGREGATE PER PATH
    // ----------------------

    /**
     * For each simulation path:
     * - collect values across all rows in the group
     * - apply the selected aggregation method
     */
    const perPath: number[] = pathKeys.map((pk) => {
      const values = rows
        .map((r) => r[pk])
        .filter(
          (v): v is number =>
            typeof v === "number" && !Number.isNaN(v)
        );

      // If no valid values exist for this path, return NaN
      if (!values.length) return NaN;

      if (agg === "min") return Math.min(...values);
      if (agg === "max") return Math.max(...values);

      // Mean aggregation
      return values.reduce((a, b) => a + b, 0) / values.length;
    });

    /**
     * Initialize the chart point with its X-axis datetime.
     */
    const point: ChartPoint = { datetime };

    // ----------------------
    // 2b) PERCENTILE CALCULATION
    // ----------------------

    /**
     * Compute percentiles across all aggregated path values.
     * Percentiles are validated to be in range 1–99.
     */
    percentiles
      .filter((p) => p >= 1 && p <= 99)
      .forEach((p) => {
        const v = percentile(perPath, p);

        /**
         * Only add valid percentile values to the chart point.
         */
        if (!Number.isNaN(v)) {
          point[`P${p}`] = v;
        }
      });

    return point;
  });
}
