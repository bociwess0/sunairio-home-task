import type { Period, Aggregation } from '../types';

/**
 * Props for the Controls component.
 *
 * This component is responsible for configuring
 * how the data is aggregated and visualized.
 */
type Props = {
  period: Period;
  aggregation: Aggregation;
  percentiles: number[];

  onPeriodChange: (p: Period) => void;
  onAggregationChange: (a: Aggregation) => void;
  onPercentilesChange: (p: number[]) => void;
  onUpdate: () => void;
  disabled?: boolean;
};

export default function Controls({
  period,
  aggregation,
  percentiles,
  onPeriodChange,
  onAggregationChange,
  onPercentilesChange,
  onUpdate,
  disabled
}: Props) {

  /**
   * The Controls component renders all user inputs
   * that affect how the chart is computed and displayed.
   *
   * It is a controlled component:
   * - all values come from parent state
   * - all changes are propagated via callbacks
   */
  return (
    <div
      className="
        bg-white rounded-xl p-6
        shadow-sm border border-gray-200
        flex flex-wrap gap-6 items-end
      "
    >

      {/* ======================
          PERIOD SELECT
         ====================== */}

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-gray-700">
          Period
        </span>

        {/*
          Select input for time aggregation level.
          Determines whether data is grouped hourly, daily, or monthly.
        */}
        <select
          value={period}
          onChange={e => onPeriodChange(e.target.value as Period)}
          className="
            bg-white text-gray-900
            border border-gray-300 rounded-md
            px-3 py-2
            focus:outline-none focus:ring-2 focus:ring-blue-500
            hover:border-gray-400 transition
          "
        >
          <option value="hourly">Hourly</option>
          <option value="daily">Daily</option>
          <option value="monthly">Monthly</option>
        </select>
      </label>

      {/* ======================
          AGGREGATION SELECT
         ====================== */}

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-gray-700">
          Aggregation
        </span>

        {/*
          Select input for aggregation method.
          This controls how values are combined per path
          before percentile calculation.
        */}
        <select
          value={aggregation}
          onChange={e => onAggregationChange(e.target.value as Aggregation)}
          className="
            bg-white text-gray-900
            border border-gray-300 rounded-md
            px-3 py-2
            focus:outline-none focus:ring-2 focus:ring-blue-500
            hover:border-gray-400 transition
          "
        >
          <option value="min">Min</option>
          <option value="max">Max</option>
          <option value="mean">Mean</option>
        </select>
      </label>

      {/* ======================
          PERCENTILES INPUT
         ====================== */}

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-gray-700">
          Percentiles (1–99)
        </span>

        {/*
          Text input allowing multiple percentiles.
          Users enter comma-separated values (e.g. 50,90,95).
          Input is validated immediately:
          - parsed to integers
          - filtered to range 1–99
        */}
        <input
          type="text"
          value={percentiles.join(',')}
          onChange={(e) =>
            onPercentilesChange(
              e.target.value
                .split(',')
                .map(v => parseInt(v.trim(), 10))
                .filter(v => !Number.isNaN(v) && v >= 1 && v <= 99)
            )
          }
          placeholder="e.g. 50,90,95"
          className="
            w-36
            bg-white text-gray-900
            border border-gray-300 rounded-md
            px-3 py-2
            focus:outline-none focus:ring-2 focus:ring-blue-500
            hover:border-gray-400 transition
          "
        />
      </label>

      {/* ======================
          UPDATE BUTTON
         ====================== */}

      {/*
        Primary action button.
        Disabled until CSV data is loaded.
      */}
      <button
        onClick={onUpdate}
        disabled={disabled}
        className={`
          px-6 py-2 rounded-md font-semibold transition cursor-pointer
          ${disabled
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700 text-white'}
        `}
      >
        Update Chart
      </button>

    </div>
  );
}
