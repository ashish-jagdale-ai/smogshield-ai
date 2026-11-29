import React from 'react';
import { Activity, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import type { LiveAirQualityData } from '../types/smog';
import { classifyAqi } from '../utils/aqiMath';

interface AqiHeroCardProps {
  data: LiveAirQualityData;
}

export const AqiHeroCard: React.FC<AqiHeroCardProps> = ({ data }) => {
  const classification = classifyAqi(data.currentAqi);

  // Compute 24h min and max for accessible chart scaling
  const pm25Values = data.hourly.map((h) => h.pm25);
  const maxPm25 = Math.max(1, ...pm25Values);
  const minPm25 = Math.min(...pm25Values);

  // Format hour for display
  const formatHour = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoString;
    }
  };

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
            Real-time atmospheric telemetry via Open-Meteo • Updated{' '}
            <time dateTime={data.fetchedAt}>{new Date(data.fetchedAt).toLocaleTimeString()}</time>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${getBadgeStyle(
              classification.badgeTone
            )}`}
          >
            <span className="w-2 h-2 rounded-full bg-current" aria-hidden="true"></span>
            Severity: {data.severityBand}
          </span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* US AQI */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            US AQI Index
          </span>
          <div className="my-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              {data.currentAqi}
            </span>
          </div>
          <p className="text-xs text-slate-600 font-medium">{classification.guidance}</p>
        </div>

        {/* PM2.5 */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Fine PM2.5
          </span>
          <div className="my-2">
            <span className="text-3xl font-extrabold text-slate-900">{data.currentPm25}</span>
            <span className="text-xs font-semibold text-slate-500 ml-1.5">µg/m³</span>
          </div>
          <p className="text-xs text-slate-600 font-medium">WHO 24h limit: 15 µg/m³</p>
        </div>

        {/* PM10 */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Coarse PM10
          </span>
          <div className="my-2">
            <span className="text-3xl font-extrabold text-slate-900">{data.currentPm10}</span>
            <span className="text-xs font-semibold text-slate-500 ml-1.5">µg/m³</span>
          </div>
          <p className="text-xs text-slate-600 font-medium">WHO 24h limit: 45 µg/m³</p>
        </div>

        {/* NO2 */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            NO₂ Combustion
          </span>
          <div className="my-2">
            <span className="text-3xl font-extrabold text-slate-900">{data.currentNo2}</span>
            <span className="text-xs font-semibold text-slate-500 ml-1.5">µg/m³</span>
          </div>
          <p className="text-xs text-slate-600 font-medium">Vehicle & Generator Tracer</p>
        </div>
      </div>

      {/* Computed 3-Hour Safe Window & Peak Smog Risk Window Callouts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Safest Outdoor Window */}
        <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
            <CheckCircle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Safest 3-Hour Window
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-200/70 px-2 py-0.5 rounded-full">
                Optimal Ventilation
              </span>
            </div>
            <p className="text-base font-bold text-slate-900">
              {formatHour(data.safestWindow.startHour)} – {formatHour(data.safestWindow.endHour)}
            </p>
            <p className="text-xs text-emerald-900 font-medium">
              Average predicted PM2.5: <strong>{data.safestWindow.avgPm25} µg/m³</strong>. Plan essential
              outdoor activities, school commutes, and brief home airing during this time.
            </p>
          </div>
        </div>

        {/* Peak Risk Window */}
        <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-amber-100 text-amber-800">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Peak Smog Risk Window
              </span>
              <span className="text-[11px] font-semibold text-amber-800 bg-amber-200/70 px-2 py-0.5 rounded-full">
                Maximum Inversion
              </span>
            </div>
            <p className="text-base font-bold text-slate-900">
              {data.peakWindow
                ? `${formatHour(data.peakWindow.startHour)} – ${formatHour(data.peakWindow.endHour)}`
                : 'Late Night / Early Morning'}
            </p>
            <p className="text-xs text-amber-900 font-medium">
              Average predicted PM2.5: <strong>{data.peakWindow?.avgPm25 ?? 'High'} µg/m³</strong>.
              Strictly seal windows, suspend outdoor morning exercise, and engage HEPA filters.
            </p>
          </div>
        </div>
      </div>

      {/* Accessible 24-Hour PM2.5 Visual Trend Bar Chart */}
      <div className="space-y-2 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            24-Hour PM2.5 Forecast Distribution
          </span>
          <span className="text-xs font-medium text-slate-500">
            Min: {minPm25} µg/m³ • Max: {maxPm25} µg/m³
          </span>
        </div>

        <div
          role="img"
          aria-label={`24-hour PM2.5 forecast chart for ${data.city}. 24-hour minimum PM2.5 is ${minPm25} micrograms per cubic meter, and maximum is ${maxPm25} micrograms per cubic meter. Safest window is between ${formatHour(data.safestWindow.startHour)} and ${formatHour(data.safestWindow.endHour)}.`}
          className="bg-slate-50 border border-slate-200 rounded-xl p-3"
        >
          <div className="h-28 flex items-end gap-1 sm:gap-1.5 w-full">
            {data.hourly.map((point, index) => {
              const heightPct = Math.max(8, Math.round((point.pm25 / maxPm25) * 100));
              const isSafest =
                point.time >= data.safestWindow.startHour && point.time <= data.safestWindow.endHour;
              const isPeak =
                data.peakWindow &&
                point.time >= data.peakWindow.startHour &&
                point.time <= data.peakWindow.endHour;

              let barColor = 'bg-slate-300 hover:bg-slate-400';
              if (isSafest) {
                barColor = 'bg-emerald-500 hover:bg-emerald-600';
              } else if (isPeak) {
                barColor = 'bg-rose-500 hover:bg-rose-600';
              }

              return (
                <div
                  key={point.time || index}
                  className="flex-1 flex flex-col items-center h-full justify-end group relative"
                >
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-sm transition-all duration-200 ${barColor}`}
                  />
                  {/* Accessible tooltip */}
                  <div className="absolute bottom-full mb-1 hidden group-hover:flex flex-col items-center z-10 pointer-events-none">
                    <div className="bg-slate-900 text-white text-[10px] font-semibold px-2 py-1 rounded shadow-md whitespace-nowrap">
                      {formatHour(point.time)}: {point.pm25} µg/m³
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between items-center text-[10px] text-slate-500 font-semibold mt-2 px-1">
            <span>Now</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-emerald-500" aria-hidden="true"></span>
                Safe Window
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-rose-500" aria-hidden="true"></span>
                Peak Risk
              </span>
            </div>
            <span>+24h</span>
          </div>
        </div>
      </div>
    </section>
  );
};
