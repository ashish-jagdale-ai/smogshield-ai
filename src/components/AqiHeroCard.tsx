import React from 'react';
import { Activity, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import type { LiveAirQualityData } from '../types/smog';
import { classifyAqi, formatHour } from '../utils/aqiMath';

interface AqiHeroCardProps {
  data: LiveAirQualityData;
}

/**
 * Air Quality Telemetry Card.
 * Displays live US AQI, particulate concentrations, and 24h diurnal forecast.
 */
export const AqiHeroCard: React.FC<AqiHeroCardProps> = ({ data }) => {
  const classification = classifyAqi(data.currentAqi);

  // Compute 24h min and max for accessible chart scaling
  const pm25Values = data.hourly.map((h) => h.pm25);
  const maxPm25 = Math.max(1, ...pm25Values);
  const minPm25 = Math.min(...pm25Values);

  // Severity badge style mapper with high WCAG contrast
  const getBadgeStyle = (tone: string) => {
    switch (tone) {
      case 'green':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
      case 'yellow':
        return 'bg-amber-100 text-amber-950 border-amber-300';
      case 'orange':
        return 'bg-orange-100 text-orange-950 border-orange-300';
      case 'red':
        return 'bg-red-100 text-red-950 border-red-300';
      case 'purple':
        return 'bg-purple-100 text-purple-950 border-purple-300';
      default:
        return 'bg-rose-200 text-rose-950 border-rose-400 font-extrabold';
    }
  };

  return (
    <section
      aria-labelledby="aqi-hero-heading"
      className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-6"
    >
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-600" aria-hidden="true" />
            <h2 id="aqi-hero-heading" className="text-xl font-bold text-slate-900">
              {data.city}
              {data.admin1 ? `, ${data.admin1}` : ''}, {data.country}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Coordinates: {data.latitude.toFixed(2)}°N, {data.longitude.toFixed(2)}°E • Telemetry from Open-Meteo
          </p>
        </div>

        {/* Severity Badge */}
        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold tracking-tight shadow-2xs ${getBadgeStyle(
            classification.badgeTone
          )}`}
          role="status"
          aria-live="polite"
        >
          <span className="w-2 h-2 rounded-full bg-current opacity-80 animate-pulse" aria-hidden="true" />
          <span>
            US AQI {data.currentAqi} — {data.severityBand}
          </span>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* US AQI */}
        <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/60">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            US Air Quality Index
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              {data.currentAqi}
            </span>
            <span className="text-xs font-semibold text-slate-500">AQI</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {classification.severity === 'good' ? 'Safe range' : 'Elevated risk'}
          </span>
        </div>

        {/* PM2.5 */}
        <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/60">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            PM2.5 (Fine Inhalable)
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              {data.currentPm25}
            </span>
            <span className="text-xs font-semibold text-slate-500">µg/m³</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Primary winter smog driver
          </span>
        </div>

        {/* PM10 */}
        <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/60">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            PM10 (Coarse Dust)
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              {data.currentPm10}
            </span>
            <span className="text-xs font-semibold text-slate-500">µg/m³</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Road dust & combustion
          </span>
        </div>

        {/* NO2 */}
        <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/60">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            NO₂ (Nitrogen Dioxide)
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              {data.currentNo2}
            </span>
            <span className="text-xs font-semibold text-slate-500">µg/m³</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Vehicular exhaust tracer
          </span>
        </div>
      </div>

      {/* Clinical Guidance Banner */}
      <div className="p-4 rounded-xl bg-slate-100/80 border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <strong className="font-semibold text-slate-900">Advisory: </strong>
        {classification.guidance}
      </div>

      {/* Diurnal Inversion Windows: Safest & Peak */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Safest Window */}
        <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-emerald-600 text-white shrink-0 mt-0.5 shadow-2xs">
            <CheckCircle className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <span className="text-xs font-bold text-emerald-900 uppercase tracking-wide">
              Safest Outdoor Window (Next 24h)
            </span>
            <p className="text-base font-extrabold text-emerald-950">
              {formatHour(data.safestWindow.startHour)} – {formatHour(data.safestWindow.endHour)}
            </p>
            <p className="text-xs text-emerald-800">
              Expected avg PM2.5 drops to <strong className="font-bold">{data.safestWindow.avgPm25} µg/m³</strong>. Plan school runs, grocery trips, or brief ventilation now.
            </p>
          </div>
        </div>

        {/* Peak Window */}
        {data.peakWindow && (
          <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 flex items-start gap-3">
            <div className="p-2 rounded-lg bg-purple-700 text-white shrink-0 mt-0.5 shadow-2xs">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-bold text-purple-950 uppercase tracking-wide">
                Peak Nocturnal Smog Window
              </span>
              <p className="text-base font-extrabold text-purple-950">
                {formatHour(data.peakWindow.startHour)} – {formatHour(data.peakWindow.endHour)}
              </p>
              <p className="text-xs text-purple-900">
                Inversion traps pollutants, pushing avg PM2.5 to <strong className="font-bold">{data.peakWindow.avgPm25} µg/m³</strong>. Seal all doors/windows and engage HEPA filters.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 24-Hour Diurnal Sparkline Bar */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
          <span className="flex items-center gap-1.5 font-semibold text-slate-700">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            24-Hour PM2.5 Diurnal Trend
          </span>
          <span>
            Range: {minPm25} – {maxPm25} µg/m³
          </span>
        </div>

        {/* Accessible Bar Chart */}
        <div
          role="region"
          aria-label="24-hour PM2.5 hourly bar chart"
          tabIndex={0}
          className="grid grid-cols-12 sm:grid-cols-24 gap-1 h-20 items-end bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {data.hourly.slice(0, 24).map((point, idx) => {
            const heightPct = Math.max(8, Math.round((point.pm25 / maxPm25) * 100));
            const isHighest = point.pm25 === maxPm25;
            const isLowest = point.pm25 === minPm25;

            return (
              <div
                key={point.time || idx}
                className="group relative flex-1 flex flex-col justify-end h-full"
              >
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full rounded-t-xs transition-all duration-200 ${
                    isHighest
                      ? 'bg-purple-600 group-hover:bg-purple-700'
                      : isLowest
                      ? 'bg-emerald-500 group-hover:bg-emerald-600'
                      : point.pm25 > 100
                      ? 'bg-rose-400 group-hover:bg-rose-500'
                      : point.pm25 > 50
                      ? 'bg-amber-400 group-hover:bg-amber-500'
                      : 'bg-emerald-300 group-hover:bg-emerald-400'
                  }`}
                  aria-label={`${formatHour(point.time)}: ${point.pm25} µg/m³ PM2.5 (AQI ${point.aqi})`}
                />
                {/* Micro Tooltip */}
                <span className="sr-only">
                  {formatHour(point.time)}: {point.pm25} µg/m³
                </span>
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <span>{formatHour(data.hourly[0]?.time ?? '')} (Current)</span>
          <span>+12h</span>
          <span>+24h</span>
        </div>
      </div>
    </section>
  );
};
