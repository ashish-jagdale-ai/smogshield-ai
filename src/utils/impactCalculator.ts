import type { ActionRecommendation } from '../types/smog';

export interface CalculatedImpact {
  dailyCo2SavedKg: number;
  monthlyCo2SavedKg: number;
  combinedPm25ExposureReductionPct: number;
  equivalentTreesPerYear: number;
}

/**
 * Standard CO2 absorption for an average mature urban tree:
 * ~21.77 kg CO2 / year (~48 lbs / year, EPA standard).
 */
const KG_CO2_PER_TREE_PER_YEAR = 21.77;

/**
 * Calculates aggregate environmental and health benefits from a chosen set
 * of action recommendations.
 *
 * Employs a scientifically grounded multiplicative diminishing-returns formula
 * for particulate exposure reduction:
 * Total Reduction = 1 - ∏(1 - r_i)
 * Capped strictly at 85% to reflect realistic indoor/outdoor boundary infiltration limits.
 */
export function calculateSelectedImpact(
  recommendations: ActionRecommendation[],
  selectedIds: Set<string>
): CalculatedImpact {
  if (recommendations.length === 0 || selectedIds.size === 0) {
    return {
      dailyCo2SavedKg: 0,
      monthlyCo2SavedKg: 0,
      combinedPm25ExposureReductionPct: 0,
      equivalentTreesPerYear: 0,
    };
  }

  let totalDailyCo2 = 0;
  let remainingExposureMultiplier = 1.0;

  for (const rec of recommendations) {
    if (selectedIds.has(rec.id)) {
      totalDailyCo2 += rec.estimatedCo2SavedKgPerDay;

      // Ensure pct is bounded between 0 and 60
      const validPct = Math.max(0, Math.min(60, rec.estimatedPm25ReductionPct));
      const fractionalReduction = validPct / 100;
      remainingExposureMultiplier *= 1 - fractionalReduction;
    }
  }

  const rawCombinedReductionPct = (1 - remainingExposureMultiplier) * 100;
  // Scientifically defensible ceiling: real-world actions do not eliminate 100% of air pollutants
  const cappedReductionPct = Math.min(85, rawCombinedReductionPct);

  const dailyCo2 = Math.round(totalDailyCo2 * 100) / 100;
  const monthlyCo2 = Math.round(dailyCo2 * 30 * 10) / 10;
  const annualCo2 = dailyCo2 * 365;
  const trees = Math.round((annualCo2 / KG_CO2_PER_TREE_PER_YEAR) * 10) / 10;

  return {
    dailyCo2SavedKg: dailyCo2,
    monthlyCo2SavedKg: monthlyCo2,
    combinedPm25ExposureReductionPct: Math.round(cappedReductionPct * 10) / 10,
    equivalentTreesPerYear: trees,
  };
}
