import React, { useMemo } from 'react';
import {
  Calculator,
  CheckSquare,
  Flame,
  Info,
  Leaf,
  ShieldCheck,
  Square,
  TreePine,
} from 'lucide-react';
import type { ActionRecommendation } from '../types/smog';
import { calculateSelectedImpact } from '../utils/impactCalculator';

interface ImpactSimulatorProps {
  recommendations: ActionRecommendation[];
  selectedActionIds: Set<string>;
  onSelectAll: () => void;
  onClearSelection: () => void;
}

export const ImpactSimulator: React.FC<ImpactSimulatorProps> = ({
  recommendations,
  selectedActionIds,
  onSelectAll,
  onClearSelection,
}) => {
  const impact = useMemo(() => {
    return calculateSelectedImpact(recommendations, selectedActionIds);
  }, [recommendations, selectedActionIds]);

  const selectedCount = selectedActionIds.size;
  const totalCount = recommendations.length;

  return (
    <section
      aria-labelledby="simulator-heading"
      className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-6"
    >
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
            <Calculator className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="simulator-heading" className="text-xl font-bold text-slate-900">
              Interactive Direct Impact Simulator
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Live scientific calculation of aggregate air emissions and particulate exposure reduction
            </p>
          </div>
        </div>

        {/* Selection toggles */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSelectAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
            aria-label="Select all 9 recommendations"
          >
            <CheckSquare className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Select All ({totalCount})</span>
          </button>
          <button
            type="button"
            onClick={onClearSelection}
            disabled={selectedCount === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 disabled:text-slate-400 bg-slate-100 hover:bg-slate-200 disabled:bg-slate-50 rounded-lg transition cursor-pointer"
            aria-label="Clear all selected recommendations"
          >
            <Square className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Clear ({selectedCount})</span>
          </button>
        </div>
      </div>

      {/* Screen Reader Live Region */}
      <div className="sr-only" aria-live="polite">
        {selectedCount === 0
          ? 'No actions currently selected in impact simulator.'
          : `${selectedCount} actions selected. Estimated daily carbon dioxide avoided: ${impact.dailyCo2SavedKg} kilograms. Personal fine particulate exposure cut: ${impact.combinedPm25ExposureReductionPct} percent. Annual tree equivalent: ${impact.equivalentTreesPerYear} trees.`}
      </div>

      {/* 4 Primary Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Daily CO2 Avoided */}
        <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-emerald-800">
            <span>Daily CO₂ Avoided</span>
            <Leaf className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          </div>
          <div>
            <span className="text-3xl font-extrabold text-emerald-950">
              {impact.dailyCo2SavedKg}
            </span>
            <span className="text-xs font-bold text-emerald-700 ml-1.5">kg / day</span>
          </div>
          <p className="text-[11px] text-emerald-800 font-medium">
            Tailpipe & combustion emissions removed
          </p>
        </div>

        {/* Monthly CO2 Avoided */}
        <div className="bg-teal-50/60 border border-teal-200 rounded-2xl p-4 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-teal-800">
            <span>Monthly CO₂ Avoided</span>
            <Flame className="w-4 h-4 text-teal-600" aria-hidden="true" />
          </div>
          <div>
            <span className="text-3xl font-extrabold text-teal-950">
              {impact.monthlyCo2SavedKg}
            </span>
            <span className="text-xs font-bold text-teal-700 ml-1.5">kg / month</span>
          </div>
          <p className="text-[11px] text-teal-800 font-medium">
            30-day cumulative household footprint reduction
          </p>
        </div>

        {/* Personal PM2.5 Exposure Cut */}
        <div className="bg-indigo-50/60 border border-indigo-200 rounded-2xl p-4 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-indigo-900">
            <span>PM2.5 Exposure Cut</span>
            <ShieldCheck className="w-4 h-4 text-indigo-600" aria-hidden="true" />
          </div>
          <div>
            <span className="text-3xl font-extrabold text-indigo-950">
              {impact.combinedPm25ExposureReductionPct}%
            </span>
          </div>
          <p className="text-[11px] text-indigo-800 font-medium">
            Multiplicative diminishing returns (capped at 85%)
          </p>
        </div>

        {/* Tree Equivalent */}
        <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-4 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-amber-900">
            <span>Annual Tree Eq.</span>
            <TreePine className="w-4 h-4 text-amber-700" aria-hidden="true" />
          </div>
          <div>
            <span className="text-3xl font-extrabold text-amber-950">
              {impact.equivalentTreesPerYear}
            </span>
            <span className="text-xs font-bold text-amber-800 ml-1.5">trees / yr</span>
          </div>
          <p className="text-[11px] text-amber-800 font-medium">
            1 urban tree absorbs ~21.77 kg CO₂/year
          </p>
        </div>
      </div>

      {/* Transparent Scientific Methodology Note */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-3">
        <Info className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <span className="font-bold text-slate-800 block">
            Scientific Exposure Formula & Methodology:
          </span>
          <p className="leading-relaxed">
            Personal exposure does not sum linearly. SmogShield applies a multiplicative diminishing-returns
            formula: <code className="bg-slate-200 px-1 py-0.5 rounded text-slate-900 font-mono">1 - ∏(1 - r_i)</code> capped
            strictly at 85% to reflect inevitable building infiltration and outdoor ambient boundary conditions.
          </p>
        </div>
      </div>
    </section>
  );
};
