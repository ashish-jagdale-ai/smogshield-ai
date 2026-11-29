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
export const KG_CO2_PER_TREE_PER_YEAR = 21.77;

/** Maximum credible personal exposure reduction percentage per individual recommendation */
export const MAX_INDIVIDUAL_PM25_REDUCTION_PCT = 60;

/** Scientifically defensible ceiling: real-world actions do not eliminate 100% of air pollutants */
export const MAX_AGGREGATE_PM25_REDUCTION_PCT = 85;

export const DAYS_PER_MONTH = 30;
export const DAYS_PER_YEAR = 365;

/**
 * Calculates aggregate environmental and health benefits from a chosen set
 * of action recommendations.
 *
 * Employs a scientifically grounded multiplicative diminishing-returns formula
 * for particulate exposure reduction:
 * Total Reduction = 1 - ∏(1 - r_i)
 * Capped strictly at 85% to reflect realistic indoor/outdoor boundary infiltration limits.
 *
 * @param recommendations - All generated action recommendations
 * @param selectedIds - Set of recommendation IDs selected by the user
 * @returns CalculatedImpact object containing daily/monthly CO2, PM2.5 reduction, and tree equivalents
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

      // Ensure pct is bounded between 0 and MAX_INDIVIDUAL_PM25_REDUCTION_PCT
      const validPct = Math.max(0, Math.min(MAX_INDIVIDUAL_PM25_REDUCTION_PCT, rec.estimatedPm25ReductionPct));
      const fractionalReduction = validPct / 100;
      remainingExposureMultiplier *= 1 - fractionalReduction;
    }
  }

  const rawCombinedReductionPct = (1 - remainingExposureMultiplier) * 100;
  const cappedReductionPct = Math.min(MAX_AGGREGATE_PM25_REDUCTION_PCT, rawCombinedReductionPct);

  const dailyCo2 = Math.round(totalDailyCo2 * 100) / 100;
  const monthlyCo2 = Math.round(dailyCo2 * DAYS_PER_MONTH * 10) / 10;
  const annualCo2 = dailyCo2 * DAYS_PER_YEAR;
  const trees = Math.round((annualCo2 / KG_CO2_PER_TREE_PER_YEAR) * 10) / 10;

  return {
    dailyCo2SavedKg: dailyCo2,
    monthlyCo2SavedKg: monthlyCo2,
    combinedPm25ExposureReductionPct: Math.round(cappedReductionPct * 10) / 10,
    equivalentTreesPerYear: trees,
  };
}
