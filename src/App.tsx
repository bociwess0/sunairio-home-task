import { useState } from "react";
import { parseCSV } from "./utils/csv";
import { aggregate } from "./utils/aggregation";
import type { RawRow, ChartPoint, Period, Aggregation } from "./types";

import Controls from "./components/Controls";
import LineChart from "./components/LineChart";

/**
 * Root application component.
 *
 * Responsibilities:
 * - manage application state
 * - orchestrate data flow (CSV → aggregation → chart)
 * - render layout and child components
 */
export default function App() {

  // Raw simulation data parsed from the CSV file.
  const [rawData, setRawData] = useState<RawRow[]>([]);

  // Final, chart-ready data after aggregation and percentile calculation.
  const [chartData, setChartData] = useState<ChartPoint[]>([]);

  // User-selected configuration options.
  const [period, setPeriod] = useState<Period>("hourly");
  const [aggregation, setAggregation] = useState<Aggregation>("mean");
  const [percentiles, setPercentiles] = useState<number[]>([50]);

  // ======================
  // CSV UPLOAD HANDLING
  // ======================

  /**
   * Handles CSV file upload.
   *
   * - parses the file
   * - normalizes raw data
   * - stores the result in application state
   */
  const onFileUpload = async (file: File) => {
    const parsed = await parseCSV(file);
    setRawData(parsed);
  };

  // ======================
  // CHART UPDATE LOGIC
  // ======================

  /**
   * Recomputes chart data based on:
   * - selected period
   * - aggregation method
   * - selected percentiles
   *
   * This function is triggered explicitly by the user.
   */
  const onUpdateChart = () => {
    if (!rawData.length) return;

    const result = aggregate(rawData, period, aggregation, percentiles);

    // Debugging / verification
    console.log(result.length, result.slice(0, 3));

    setChartData(result);
  };

  // ======================
  // RENDER
  // ======================

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 p-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* ======================
            HEADER
           ====================== */}
        <header className="space-y-1">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900">
            Sunairio Load Simulation Viewer
          </h1>
          <p className="text-gray-600">
            Visualize simulated load percentiles across time
          </p>
        </header>

        {/* ======================
            CSV UPLOAD
           ====================== */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload CSV file
          </label>

          <div className="flex items-center gap-4">
            {/* Custom-styled file input trigger */}
            <label
              htmlFor="csv-upload"
              className="
                inline-flex items-center justify-center
                px-6 py-2 rounded-md font-semibold
                bg-blue-600 hover:bg-blue-700
                text-white cursor-pointer transition
              "
            >
              Choose File
            </label>

            {/* File status */}
            <span className="text-sm text-gray-600">
              {rawData.length > 0
                ? `Loaded ${rawData.length} rows`
                : "No file selected"}
            </span>

            {/* Hidden native file input */}
            <input
              id="csv-upload"
              type="file"
              accept=".csv"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  onFileUpload(e.target.files[0]);
                }
              }}
              className="hidden"
            />
          </div>
        </div>

        {/* ======================
            CONTROLS
           ====================== */}
        <Controls
          period={period}
          aggregation={aggregation}
          percentiles={percentiles}
          onPeriodChange={setPeriod}
          onAggregationChange={setAggregation}
          onPercentilesChange={setPercentiles}
          onUpdate={onUpdateChart}
          disabled={!rawData.length}
        />

        {/* ======================
            CHART
           ====================== */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          {chartData.length > 0 ? (
            <LineChart data={chartData} />
          ) : (
            <div className="text-gray-500 text-sm">
              Select options and click{" "}
              <span className="font-medium">Update Chart</span> to display results.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
