import React from 'react';
import { CheckCircle2, RotateCcw, ShieldCheck, Sparkles, TreePine, Zap } from 'lucide-react';
import type { ActionRecommendation } from '../types/smog';
import { calculateSelectedImpact } from '../utils/impactCalculator';

interface ImpactSimulatorProps {
  recommendations: ActionRecommendation[];
  selectedActionIds: Set<string>;
  onToggleAction: (id: string) => void;
  onSelectAll: () => void;
  onClearSelection: () => void;
}

/**
 * Interactive direct impact simulator component.
 * Allows interactive toggling of interventions with real-time recalculation of personal and communal benefits.
 */
export const ImpactSimulator: React.FC<ImpactSimulatorProps> = ({
  recommendations,
  selectedActionIds,
  onToggleAction,
  onSelectAll,
  onClearSelection,
}) => {
  const impact = calculateSelectedImpact(recommendations, selectedActionIds);
  const selectedCount = selectedActionIds.size;
  const totalCount = recommendations.length;

  return (
    <section
      aria-labelledby="impact-simulator-heading"
      className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-6"
    >
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" aria-hidden="true" />
            <h2 id="impact-simulator-heading" className="text-xl font-bold text-slate-900">
              Direct Impact Simulator
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Select personal interventions to calculate real-time cumulative PM2.5 exposure and CO₂ mitigation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSelectAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition cursor-pointer"
            aria-label="Select all recommended actions"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            <span>Select All</span>
          </button>
          <button
            type="button"
            onClick={onClearSelection}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition cursor-pointer"
            aria-label="Clear all selections"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Aggregate Scorecards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Exposure Reduction */}
        <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200/80">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-900">
            <span className="uppercase tracking-wider">PM2.5 Exposure Cut</span>
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-emerald-950">
              -{impact.combinedPm25ExposureReductionPct}%
            </span>
          </div>
          <p className="text-[11px] text-emerald-800 mt-1">
            Diminishing multiplicative model (capped at 85% physical envelope limit).
          </p>
        </div>

        {/* Daily CO2 Saved */}
        <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200/80">
          <div className="flex items-center justify-between text-xs font-semibold text-blue-900">
            <span className="uppercase tracking-wider">CO₂ Mitigated</span>
            <Zap className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-blue-950">
              {impact.dailyCo2SavedKg}
            </span>
            <span className="text-xs font-semibold text-blue-700">kg/day</span>
          </div>
          <p className="text-[11px] text-blue-800 mt-1">
            ~{impact.monthlyCo2SavedKg} kg projected per month from daily commute and heating swaps.
          </p>
        </div>

        {/* Annual Trees */}
        <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/80">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-900">
            <span className="uppercase tracking-wider">Tree Absorption Eq.</span>
            <TreePine className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-amber-950">
              {impact.equivalentTreesPerYear}
            </span>
            <span className="text-xs font-semibold text-amber-700">trees/yr</span>
          </div>
          <p className="text-[11px] text-amber-800 mt-1">
            Equivalent mature urban trees absorbing 21.77 kg CO₂ each annually.
          </p>
        </div>
      </div>

      {/* Interactive Checkbox List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 pb-1">
          <span>Active Commitments</span>
          <span className="text-slate-500 font-normal">
            {selectedCount} of {totalCount} selected
          </span>
        </div>

        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {recommendations.map((rec) => {
            const isChecked = selectedActionIds.has(rec.id);
            return (
              <div
                key={rec.id}
                className={`flex items-start gap-3 p-3 rounded-xl border transition cursor-pointer ${
                  isChecked
                    ? 'bg-emerald-50/50 border-emerald-300 shadow-2xs'
                    : 'bg-slate-50/60 border-slate-200/80 hover:bg-slate-100/70'
                }`}
                onClick={() => onToggleAction(rec.id)}
              >
                <input
                  type="checkbox"
                  id={`sim-${rec.id}`}
                  checked={isChecked}
                  onChange={() => onToggleAction(rec.id)}
                  onClick={(e) => e.stopPropagation()}
                  className="mt-1 w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
                  aria-label={`Toggle commitment for ${rec.title}`}
                />
                <label
                  htmlFor={`sim-${rec.id}`}
                  className="flex-1 text-xs cursor-pointer select-none space-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{rec.title}</span>
                    <div className="flex items-center gap-2 text-[11px] font-mono font-medium">
                      <span className="text-emerald-700">-{rec.estimatedPm25ReductionPct}% PM2.5</span>
                      {rec.estimatedCo2SavedKgPerDay > 0 && (
                        <span className="text-blue-700">+{rec.estimatedCo2SavedKgPerDay} kg CO₂</span>
                      )}
                    </div>
                  </div>
                  <p className="text-slate-600 line-clamp-1">{rec.actionStep}</p>
                </label>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
