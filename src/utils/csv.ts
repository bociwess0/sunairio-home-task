import Papa from 'papaparse';
import { DateTime } from 'luxon';
import type { RawRow } from '../types';

/**
 * Parses a CSV file containing load simulation data.
 *
 * Responsibilities:
 * - read the CSV file
 * - parse rows into structured objects
 * - convert timestamps to JavaScript Date objects (US/Central)
 * - normalize numeric simulation path values
 */
export function parseCSV(file: File): Promise<RawRow[]> {
  return new Promise((resolve) => {

    /**
     * PapaParse is used for robust CSV parsing,
     * including large files and edge cases.
     */
    Papa.parse<string[]>(file, {
      skipEmptyLines: true,

      /**
       * Called when the entire CSV has been parsed.
       */
      complete: (results) => {
        const rows = results.data;

        /**
         * If the CSV is empty or contains only a header row,
         * return an empty dataset.
         */
        if (!rows || rows.length < 2) {
          resolve([]);
          return;
        }

        /**
         * The first row is assumed to be the header,
         * so we skip it and process only data rows.
         */
        const dataRows = rows.slice(1);

        /**
         * Convert each CSV row into a RawRow object.
         */
        const result: RawRow[] = dataRows.map((row) => {

          /**
           * The first column contains the simulation timestamp.
           */
          const datetimeRaw = row[0];

          /**
           * Parse the timestamp using a known format.
           * - input timestamps are in UTC
           * - they are converted to US/Central time
           */
          const dt = DateTime
            .fromFormat(
              datetimeRaw,
              'yyyy-MM-dd HH:mm:ssZZ',
              { zone: 'utc' }
            )
            .setZone('US/Central');

          /**
           * Initialize the RawRow with the parsed datetime.
           */
          const record: RawRow = {
            sim_datetime: dt.toJSDate(),
          };

          /**
           * Remaining columns represent simulation paths.
           * Each value is converted to a number and stored
           * using a string key ("0", "1", "2", ...).
           */
          for (let i = 1; i < row.length; i++) {
            const v = Number(row[i]);

            /**
             * Only store valid numeric values.
             */
            if (!Number.isNaN(v)) {
              record[(i - 1).toString()] = v;
            }
          }

          return record;
        });

        /**
         * Resolve the promise with the parsed and normalized data.
         */
        resolve(result);
      },
    });
  });
}
