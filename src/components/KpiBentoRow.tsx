import React, { useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  ShieldCheck,
  TreePine,
} from 'lucide-react';
import type { ActionRecommendation, LiveAirQualityData } from '../types/smog';
import { classifyAqi, formatHour } from '../utils/aqiMath';
import { calculateSelectedImpact } from '../utils/impactCalculator';

interface KpiBentoRowProps {
  data: LiveAirQualityData;
  recommendations?: ActionRecommendation[];
  selectedActionIds?: Set<string>;
  onSelectAll?: () => void;
  onClearSelection?: () => void;
}

/**
 * 3-Card Integrated Bento Row in the Nixtio "Nafas" style.
 * Card 1: Live ambient telemetry, US AQI severity pill, and coarse pollutants.
 * Card 2: 3-hour sliding safest outdoor window and nocturnal inversion peak.
 * Card 3: Interactive direct impact calculator reflecting active mitigation choices.
 */
export const KpiBentoRow: React.FC<KpiBentoRowProps> = ({
  data,
  recommendations = [],
  selectedActionIds = new Set(),
  onSelectAll,
  onClearSelection,
}) => {
  const classification = classifyAqi(data.currentAqi);

  const impact = useMemo(() => {
    return calculateSelectedImpact(recommendations, selectedActionIds);
  }, [recommendations, selectedActionIds]);

  const selectedCount = selectedActionIds.size;
  const totalCount = recommendations.length;

  return (
    <section
      id="section-telemetry"
      aria-label="Air Quality KPIs and Impact Simulator"
      className="grid grid-cols-1 md:grid-cols-3 gap-5"
    >
      {/* CARD 1: Current PM2.5 & US AQI Severity Pill */}
      <div className="bg-[#1A1D1B] light:bg-white border border-[#2A2E2B] light:border-[#DDE3E0] rounded-[24px] p-6 shadow-sm flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#99D977]" aria-hidden="true" />
            <span className="text-[11px] font-mono font-bold tracking-wider uppercase text-[#9FA6A1] light:text-[#58615C]">
              Telemetry • {data.city}
            </span>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              classification.severity === 'good'
                ? 'bg-[#99D977] text-[#0B0D0C]'
                : classification.severity === 'moderate'
                ? 'bg-amber-300 text-[#0B0D0C]'
                : classification.severity === 'unhealthy_sensitive'
                ? 'bg-orange-400 text-[#0B0D0C]'
                : 'bg-[#7A3E9D] text-white'
            }`}
          >
            AQI {data.currentAqi} • {data.severityBand}
          </span>
        </div>

        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl sm:text-5xl font-black text-white light:text-[#121614] tracking-tight">
              {data.currentPm25}
            </span>
            <span className="text-sm font-bold text-[#9FA6A1] light:text-[#58615C]">
              µg/m³ PM2.5
            </span>
          </div>
          <p className="text-xs text-[#9FA6A1] light:text-[#58615C] mt-1 font-medium">
            {classification.guidance}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#2A2E2B] light:border-[#DDE3E0] text-xs">
          <div>
            <span className="text-[10px] uppercase font-mono text-[#58615C] block">PM10 Coarse</span>
            <strong className="text-white light:text-[#121614] font-bold">{data.currentPm10} µg</strong>
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono text-[#58615C] block">NO₂ Tracer</span>
            <strong className="text-white light:text-[#121614] font-bold">{data.currentNo2} µg</strong>
          </div>
        </div>
      </div>

      {/* CARD 2: Safe vs. Peak Split Pill */}
      <div className="bg-[#1A1D1B] light:bg-white border border-[#2A2E2B] light:border-[#DDE3E0] rounded-[24px] p-6 shadow-sm flex flex-col justify-between space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#99D977]" aria-hidden="true" />
          <span className="text-[11px] font-mono font-bold tracking-wider uppercase text-[#9FA6A1] light:text-[#58615C]">
            Diurnal Inversion Cycles
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Lime Green Safest Pill */}
          <div className="bg-[#99D977] text-[#0B0D0C] rounded-2xl p-4 flex flex-col justify-between space-y-2 shadow-xs">
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-extrabold uppercase">
              <CheckCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Safest 3h Window</span>
            </div>
            <div>
              <span className="text-lg font-black block leading-tight">
                {formatHour(data.safestWindow.startHour)}–{formatHour(data.safestWindow.endHour)}
              </span>
              <span className="text-xs font-bold opacity-90">
                Avg {data.safestWindow.avgPm25} µg/m³
              </span>
            </div>
            <span className="text-[10px] font-semibold opacity-80 leading-none">
              Optimal outdoor movement
            </span>
          </div>

          {/* Deep Purple Peak Pill */}
          <div className="bg-[#7A3E9D] text-white rounded-2xl p-4 flex flex-col justify-between space-y-2 shadow-xs">
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-extrabold uppercase">
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Peak Smog Inversion</span>
            </div>
            <div>
              <span className="text-lg font-black block leading-tight">
                {data.peakWindow
                  ? `${formatHour(data.peakWindow.startHour)}–${formatHour(data.peakWindow.endHour)}`
                  : 'Early Dawn'}
              </span>
              <span className="text-xs font-bold opacity-90">
                Avg {data.peakWindow?.avgPm25 ?? 'High'} µg/m³
              </span>
            </div>
            <span className="text-[10px] font-semibold opacity-80 leading-none">
              Seal doors & HEPA on high
            </span>
          </div>
        </div>

        <div className="text-[11px] text-[#9FA6A1] light:text-[#58615C] font-medium border-t border-[#2A2E2B] light:border-[#DDE3E0] pt-2">
          Calculated by sliding 3-hour minimum convolution across 24h forecast.
        </div>
      </div>

      {/* CARD 3: Direct Impact Simulator KPI */}
      <div
        id="section-simulator"
        className="bg-[#1A1D1B] light:bg-white border border-[#2A2E2B] light:border-[#DDE3E0] rounded-[24px] p-6 shadow-sm flex flex-col justify-between space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#99D977]" aria-hidden="true" />
            <span className="text-[11px] font-mono font-bold tracking-wider uppercase text-[#9FA6A1] light:text-[#58615C]">
              Direct Impact Simulator
            </span>
          </div>

          {totalCount > 0 && onSelectAll && onClearSelection && (
            <div className="flex items-center gap-1 text-[10px]">
              <button
                type="button"
                onClick={onSelectAll}
                className="px-2 py-0.5 rounded-full bg-[#0B0D0C] light:bg-[#F3F5F4] hover:bg-[#99D977] hover:text-[#0B0D0C] text-[#9FA6A1] light:text-[#58615C] transition font-bold border border-[#2A2E2B] light:border-[#DDE3E0] cursor-pointer"
              >
                All ({totalCount})
              </button>
              <button
                type="button"
                onClick={onClearSelection}
                className="px-2 py-0.5 rounded-full bg-[#0B0D0C] light:bg-[#F3F5F4] hover:bg-slate-300 hover:text-[#0B0D0C] text-[#9FA6A1] light:text-[#58615C] transition font-bold border border-[#2A2E2B] light:border-[#DDE3E0] cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Live Calculation Announcement */}
        <div className="sr-only" aria-live="polite">
          {`Personal exposure cut: ${impact.combinedPm25ExposureReductionPct} percent. Daily CO2 avoided: ${impact.dailyCo2SavedKg} kg.`}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-2xl bg-[#0B0D0C] light:bg-[#F3F5F4] border border-[#2A2E2B] light:border-[#DDE3E0]">
            <span className="text-[10px] font-mono uppercase text-[#9FA6A1] light:text-[#58615C] block">
              PM2.5 Exposure Cut
            </span>
            <div className="flex items-baseline gap-1 my-1">
              <span className="text-2xl font-black text-[#99D977] light:text-emerald-700">
                -{impact.combinedPm25ExposureReductionPct}%
              </span>
            </div>
            <span className="text-[10px] text-[#58615C] block">Diminishing model (max 85%)</span>
          </div>

          <div className="p-3 rounded-2xl bg-[#0B0D0C] light:bg-[#F3F5F4] border border-[#2A2E2B] light:border-[#DDE3E0]">
            <span className="text-[10px] font-mono uppercase text-[#9FA6A1] light:text-[#58615C] block">
              Daily CO₂ Avoided
            </span>
            <div className="flex items-baseline gap-1 my-1">
              <span className="text-2xl font-black text-white light:text-[#121614]">
                {impact.dailyCo2SavedKg}
              </span>
              <span className="text-xs font-bold text-[#9FA6A1]">kg/d</span>
            </div>
            <span className="text-[10px] text-[#58615C] block">
              {impact.monthlyCo2SavedKg} kg/month
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] font-bold text-[#9FA6A1] light:text-[#58615C] border-t border-[#2A2E2B] light:border-[#DDE3E0] pt-2">
          <span className="flex items-center gap-1">
            <TreePine className="w-3.5 h-3.5 text-[#99D977]" aria-hidden="true" />
            Tree Equivalence: <strong className="text-white light:text-[#121614]">{impact.equivalentTreesPerYear}</strong> trees/yr
          </span>
          <span className="text-[#58615C]">
            {selectedCount} of {totalCount} active
          </span>
        </div>
      </div>
    </section>
  );
};
