/**
 * Represents a single row of parsed simulation data.
 *
 * - sim_datetime is converted to a JavaScript Date (US/Central time).
 * - All other properties represent simulation paths (columns in the CSV)
 *   and contain numeric load values.
 *
 * Example:
 * {
 *   sim_datetime: Date,
 *   "0": 44241.63,
 *   "1": 47711.84,
 *   "2": 69608.54,
 *   ...
 * }
 */
export type RawRow = {
  sim_datetime: Date;
  [key: string]: number | Date;
};

/**
 * Supported aggregation methods.
 *
 * These determine how values are aggregated per path
 * before percentile calculation.
 */
export type Aggregation = 'min' | 'max' | 'mean';

/**
 * Supported time grouping periods.
 *
 * These determine how data is grouped along the time axis.
 */
export type Period = 'hourly' | 'daily' | 'monthly';

/**
 * Represents a single point on the chart.
 *
 * - datetime is the X-axis value.
 * - Other keys represent percentiles (e.g. P50, P90)
 *   and contain numeric values to be plotted.
 *
 * Example:
 * {
 *   datetime: Date,
 *   P50: 48000,
 *   P90: 55000
 * }
 */
export type ChartPoint = {
  datetime: Date;
  [percentile: string]: number | Date;
};

/**
 * Represents a raw CSV row before parsing and normalization.
 *
 * - sim_datetime is still a string as read from the CSV.
 * - Other values may be strings or numbers depending on the parser.
 *
 * This type is useful only at the CSV parsing stage.
 */
export type CsvRow = {
  sim_datetime: string;
  [key: string]: string | number;
};
