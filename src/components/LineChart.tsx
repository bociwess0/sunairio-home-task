import * as d3 from 'd3';
import { useEffect, useRef } from 'react';
import type { ChartPoint } from '../types';

/**
 * Props:
 * data – already aggregated and percentile-calculated time series data.
 * Each entry represents a single timestamp on the X axis.
 */
type Props = {
  data: ChartPoint[];
};

export default function LineChart({ data }: Props) {

  /**
   * useRef is used to get direct access to the SVG element.
   * D3 works imperatively, so React should not manage the SVG contents.
   */
  const ref = useRef<SVGSVGElement>(null);

  /**
   * This effect runs every time `data` changes
   * (e.g. when the user clicks "Update Chart").
   */
  useEffect(() => {

    // If SVG is not mounted yet or there is no data, do nothing
    if (!ref.current || !data.length) return;

    /**
     * Select the SVG using D3
     * and remove all previous elements to perform a clean re-render.
     */
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();

    /**
     * Chart dimensions and margins.
     * The margin pattern prevents axes and labels from being clipped.
     */
    const width = 900;
    const height = 400;
    const margin = { top: 20, right: 30, bottom: 40, left: 70 };

    // ======================
    // X SCALE (TIME)
    // ======================

    /**
     * Time scale mapping Date objects to X pixel positions.
     * Domain is computed from min/max datetime in the dataset.
     */
    const x = d3
      .scaleTime()
      .domain(d3.extent(data, d => d.datetime) as [Date, Date])
      .range([margin.left, width - margin.right]);

    // ======================
    // Y SCALE (LOAD VALUES)
    // ======================

    /**
     * Extract all percentile values (P50, P90, etc.)
     * to compute the maximum Y value.
     */
    const allValues = data.flatMap(d =>
      Object.entries(d)
        .filter(([k, v]) => k.startsWith('P') && typeof v === 'number')
        .map(([, v]) => v)
    );

    /**
     * Linear scale mapping load values to Y pixel positions.
     * `nice()` rounds ticks to human-friendly values.
     */
    const y = d3
      .scaleLinear()
      .domain([0, d3.max(allValues) ?? 0])
      .nice()
      .range([height - margin.bottom, margin.top]);

    // ======================
    // X AXIS
    // ======================

    /**
     * Bottom time axis with limited number of ticks
     * for better readability.
     */
    svg.append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).ticks(6))
      .call(g =>
        g.selectAll('text')
          .attr('fill', '#374151')   // gray-700
          .attr('font-size', '12px')
      )
      .call(g => g.select('.domain').attr('stroke', '#9ca3af'))
      .call(g => g.selectAll('.tick line').attr('stroke', '#e5e7eb'));

    // ======================
    // Y AXIS
    // ======================

    /**
     * Left axis displaying load values.
     */
    svg.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(d3.axisLeft(y))
      .call(g =>
        g.selectAll('text')
          .attr('fill', '#374151')
          .attr('font-size', '12px')
      )
      .call(g => g.select('.domain').attr('stroke', '#9ca3af'))
      .call(g => g.selectAll('.tick line').attr('stroke', '#e5e7eb'));

    // ======================
    // GRID LINES
    // ======================

    /**
     * Horizontal grid lines improve readability
     * and make it easier to compare values over time.
     */
    svg.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(
        d3.axisLeft(y)
          .ticks(5)
          .tickSize(-(width - margin.left - margin.right))
          .tickFormat(() => '')
      )
      .call(g => g.selectAll('.tick line').attr('stroke', '#e5e7eb'))
      .call(g => g.select('.domain').remove());

    // ======================
    // PERCENTILE LINES
    // ======================

    /**
     * Extract all percentile keys (P50, P90, etc.)
     * from the data object.
     */
    const percentileKeys = Object.keys(data[0]).filter(
      (k): k is `P${number}` => k.startsWith('P')
    );

    /**
     * Draw one line per percentile.
     */
    percentileKeys.forEach((key, i) => {

      /**
       * d3.line generates the SVG path for a time series.
       */
      const line = d3
        .line<ChartPoint>()
        .defined(d => typeof d[key] === 'number') // skip invalid points
        .x(d => x(d.datetime))
        .y(d => y(d[key] as number));

      svg.append('path')
        .datum(data)
        .attr('fill', 'none')
        .attr('stroke', d3.schemeCategory10[i % 10])
        .attr('stroke-width', 2)
        .attr('d', line);
    });

  }, [data]);

  // ======================
  // RENDER
  // ======================

  /**
   * The SVG is wrapped to allow horizontal scrolling
   * on smaller screens.
   */
  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-225">
        <svg
          ref={ref}
          width={900}
          height={400}
          className="bg-white rounded-lg"
        />
      </div>
    </div>
  );
}
