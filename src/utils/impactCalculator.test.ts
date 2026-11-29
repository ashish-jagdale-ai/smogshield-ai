import { describe, expect, it } from 'vitest';
import type { ActionRecommendation } from '../types/smog';
import { calculateSelectedImpact } from './impactCalculator';

describe('calculateSelectedImpact', () => {
  const mockRecommendations: ActionRecommendation[] = [
    {
      id: 'rec-1',
      category: 'daily_routine',
      title: 'Shift commute to safe window',
      actionStep: 'Commute at 11am during lowest PM2.5 period.',
      directImpactExplanation: 'Cuts direct exposure to morning combustion smog peaks.',
      estimatedCo2SavedKgPerDay: 1.5,
      estimatedPm25ReductionPct: 30,
      costTier: 'free',
      timeOfDay: 'morning',
    },
    {
      id: 'rec-2',
      category: 'indoor_hack',
      title: 'Seal window gaps with foam tape',
      actionStep: 'Apply weather stripping around drafty bedroom windows.',
      directImpactExplanation: 'Prevents nocturnal PM2.5 infiltration into sleeping areas.',
      estimatedCo2SavedKgPerDay: 0.5,
      estimatedPm25ReductionPct: 25,
      costTier: 'low',
      timeOfDay: 'all_day',
    },
    {
      id: 'rec-3',
      category: 'sustainable_swap',
      title: 'Switch to electric metro commute',
      actionStep: 'Take rapid electric metro line instead of private car.',
      directImpactExplanation: 'Cuts tailpipe emissions directly contributing to urban haze.',
      estimatedCo2SavedKgPerDay: 3.2,
      estimatedPm25ReductionPct: 20,
      costTier: 'low',
      timeOfDay: 'morning',
    },
  ];

  it('returns 0 impact when nothing is selected', () => {
    const impact = calculateSelectedImpact(mockRecommendations, new Set());
    expect(impact.dailyCo2SavedKg).toBe(0);
    expect(impact.monthlyCo2SavedKg).toBe(0);
    expect(impact.combinedPm25ExposureReductionPct).toBe(0);
    expect(impact.equivalentTreesPerYear).toBe(0);
  });

  it('calculates single item impact accurately', () => {
    const impact = calculateSelectedImpact(mockRecommendations, new Set(['rec-1']));
    expect(impact.dailyCo2SavedKg).toBe(1.5);
    expect(impact.monthlyCo2SavedKg).toBe(45);
    expect(impact.combinedPm25ExposureReductionPct).toBe(30);
    expect(impact.equivalentTreesPerYear).toBe(25.1);
  });

  it('applies multiplicative diminishing-returns formula on combined actions', () => {
    // rec-1 (30%) + rec-2 (25%):
    // Multiplicative remaining: (1 - 0.3) * (1 - 0.25) = 0.7 * 0.75 = 0.525
    // Reduction: 1 - 0.525 = 0.475 => 47.5%
    const impact = calculateSelectedImpact(mockRecommendations, new Set(['rec-1', 'rec-2']));
    expect(impact.dailyCo2SavedKg).toBe(2.0);
    expect(impact.combinedPm25ExposureReductionPct).toBe(47.5);
  });

  it('caps particulate reduction strictly at 85% ceiling', () => {
    const extremeRecs: ActionRecommendation[] = [
      { ...mockRecommendations[0]!, id: 'e1', estimatedPm25ReductionPct: 60 },
      { ...mockRecommendations[1]!, id: 'e2', estimatedPm25ReductionPct: 60 },
      { ...mockRecommendations[2]!, id: 'e3', estimatedPm25ReductionPct: 60 },
    ];

    // (1 - 0.6)^3 = 0.4^3 = 0.064 => 93.6% raw reduction
    // Must be capped at 85%
    const impact = calculateSelectedImpact(extremeRecs, new Set(['e1', 'e2', 'e3']));
    expect(impact.combinedPm25ExposureReductionPct).toBe(85);
  });
});
