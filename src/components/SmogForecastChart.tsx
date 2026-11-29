import React, { useState } from 'react';
import { BarChart3, Info, ShieldCheck } from 'lucide-react';
import type { LiveAirQualityData } from '../types/smog';
import { formatHour } from '../utils/aqiMath';

export const CHART_WIDTH = 800;
export const CHART_HEIGHT = 200;
export const PADDING_X = 40;
export const PADDING_Y = 30;
export const HEADROOM_MULTIPLIER = 1.15; // 15% chart ceiling headroom

interface SmogForecastChartProps {
  data: LiveAirQualityData;
  exposureReductionPct: number;
}

/**
 * 24-hour comparative diurnal aerosol forecast chart in Nixtio "Nafas" Sage-Mist styling.
 * Plots ambient outdoor PM2.5 curve alongside projected indoor/mitigated exposure.
 */
export const SmogForecastChart: React.FC<SmogForecastChartProps> = ({
  data,
  exposureReductionPct,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const hourly = data.hourly.slice(0, 24);
  const pm25Values = hourly.map((h) => h.pm25);
  const maxVal = Math.max(10, ...pm25Values) * HEADROOM_MULTIPLIER;

  const chartW = CHART_WIDTH - PADDING_X * 2;
  const chartH = CHART_HEIGHT - PADDING_Y * 2;

  // Compute coordinates for outdoor curve and protected curve
  const pointsOutdoor: { x: number; y: number; val: number; time: string }[] = hourly.map(
    (h, idx) => {
      const x = PADDING_X + (idx / Math.max(1, hourly.length - 1)) * chartW;
      const y = CHART_HEIGHT - PADDING_Y - (h.pm25 / maxVal) * chartH;
      return { x, y, val: h.pm25, time: h.time };
    }
  );

  const pointsProtected: { x: number; y: number; val: number }[] = hourly.map((h, idx) => {
    const protectedVal = Math.round(h.pm25 * (1 - exposureReductionPct / 100) * 10) / 10;
    const x = PADDING_X + (idx / Math.max(1, hourly.length - 1)) * chartW;
    const y = CHART_HEIGHT - PADDING_Y - (protectedVal / maxVal) * chartH;
    return { x, y, val: protectedVal };
  });

  // Construct SVG path strings
  const outdoorPath = pointsOutdoor.reduce((acc, p, idx) => {
    return idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const protectedPath = pointsProtected.reduce((acc, p, idx) => {
    return idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const activePoint = hoveredIndex !== null ? pointsOutdoor[hoveredIndex] : null;
  const activeProtected = hoveredIndex !== null ? pointsProtected[hoveredIndex] : null;

  return (
    <section
      id="section-forecast"
      aria-labelledby="forecast-heading"
      className="bg-[#BCC8C1] light:bg-[#E4ECE7] text-[#141715] rounded-[24px] p-6 shadow-sm space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#141715]/15 pb-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#141715]" aria-hidden="true" />
          <h2 id="forecast-heading" className="text-base sm:text-lg font-black text-[#141715] tracking-tight">
            Outdoor Forecast vs. Projected Protected Exposure (24h PM2.5)
          </h2>
        </div>

        <div className="flex items-center gap-4 text-xs font-bold">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-[#141715] rounded-full" aria-hidden="true"></span>
            <span>Outdoor Ambient</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-[#255C31] rounded-full" aria-hidden="true"></span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#255C31]" aria-hidden="true" />
              Protected (-{exposureReductionPct}%)
            </span>
          </span>
        </div>
      </div>

      {/* SVG Interactive Canvas */}
      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className="w-full h-auto overflow-visible select-none"
          role="img"
          aria-label={`24-hour PM2.5 comparison chart for ${data.city}. Shows ambient outdoor levels peaking at ${Math.round(
            Math.max(...pm25Values)
          )} micrograms per cubic meter versus active protected exposure reduced by ${exposureReductionPct} percent based on chosen mitigation actions.`}
        >
          {/* Subtle grid lines */}
          <line
            x1={PADDING_X}
            y1={PADDING_Y}
            x2={CHART_WIDTH - PADDING_X}
            y2={PADDING_Y}
            stroke="#141715"
            strokeOpacity="0.15"
            strokeDasharray="4 4"
          />
          <line
            x1={PADDING_X}
            y1={CHART_HEIGHT - PADDING_Y}
            x2={CHART_WIDTH - PADDING_X}
            y2={CHART_HEIGHT - PADDING_Y}
            stroke="#141715"
            strokeOpacity="0.25"
          />

          {/* Interactive Column hitboxes & column markers */}
          {pointsOutdoor.map((p, idx) => {
            const isHovered = hoveredIndex === idx;
            const barW = chartW / hourly.length;
            return (
              <g
                key={p.time || idx}
                role="img"
                tabIndex={0}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                onFocus={() => setHoveredIndex(idx)}
                onBlur={() => setHoveredIndex(null)}
                className="cursor-pointer focus:outline-none"
                aria-label={`${formatHour(p.time)}: Outdoor ${p.val} µg/m³, Protected ${pointsProtected[idx]?.val ?? p.val} µg/m³`}
              >
                {/* Subtle vertical indicator bar */}
                <rect
                  x={p.x - barW / 3}
                  y={p.y}
                  width={barW * 0.66}
                  height={CHART_HEIGHT - PADDING_Y - p.y}
                  fill="#141715"
                  fillOpacity={isHovered ? 0.25 : 0.08}
                  rx="3"
                />
              </g>
            );
          })}

          {/* Curve 1: Outdoor Ambient (Solid Dark) */}
          <path
            d={outdoorPath}
            fill="none"
            stroke="#141715"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Curve 2: Protected Level (Thick Deep Forest Green) */}
          <path
            d={protectedPath}
            fill="none"
            stroke="#255C31"
            strokeWidth="3"
            strokeDasharray={exposureReductionPct > 0 ? '6 4' : undefined}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Hover highlight circle */}
          {activePoint && (
            <>
              <circle cx={activePoint.x} cy={activePoint.y} r="5" fill="#141715" stroke="#FFFFFF" strokeWidth="2" />
              {activeProtected && (
                <circle cx={activeProtected.x} cy={activeProtected.y} r="5" fill="#255C31" stroke="#FFFFFF" strokeWidth="2" />
              )}
            </>
          )}
        </svg>

        {/* Hover Tooltip Pill */}
        {activePoint && activeProtected && (
          <div
            className="absolute top-2 left-1/2 -translate-x-1/2 bg-[#111312] text-white px-4 py-2 rounded-full text-xs font-bold shadow-xl border border-white/20 flex items-center gap-3 pointer-events-none"
          >
            <span>{formatHour(activePoint.time)}</span>
            <span className="text-[#9FA6A1]">Outdoor: <strong className="text-white">{activePoint.val}</strong> µg</span>
            <span className="text-[#99D977]">Protected: <strong>{activeProtected.val}</strong> µg (-{exposureReductionPct}%)</span>
          </div>
        )}
      </div>

      {/* Axis footer labels */}
      <div className="flex justify-between items-center text-[10px] font-mono font-bold text-[#141715]/75 pt-1">
        <span>{formatHour(hourly[0]?.time || '')} (Now)</span>
        <span>+6 Hours</span>
        <span>+12 Hours (Nocturnal Peak)</span>
        <span>+18 Hours</span>
        <span>+24 Hours</span>
      </div>

      <div className="flex items-center gap-2 text-xs font-medium text-[#141715]/80 pt-1">
        <Info className="w-3.5 h-3.5 text-[#141715]" aria-hidden="true" />
        <span>
          Toggle actions in the mitigation plan below to simulate how personal protection flattens your exposure curve.
        </span>
      </div>
    </section>
  );
};
