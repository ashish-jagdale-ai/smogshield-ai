import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import App from '../App';
import * as aqiService from '../services/aqiService';
import * as planService from '../services/planService';
import type { LiveAirQualityData, SmogActionPlanResponse } from '../types/smog';

const mockAqiData: LiveAirQualityData = {
  city: 'Delhi',
  country: 'India',
  latitude: 28.61,
  longitude: 77.23,
  currentPm25: 185.5,
  currentPm10: 290.0,
  currentAqi: 235,
  currentNo2: 48.2,
  severityBand: 'Very Unhealthy',
  hourly: Array.from({ length: 24 }, (_, i) => ({
    time: `2026-11-29T${String(i).padStart(2, '0')}:00:00Z`,
    pm25: 150 + (i % 5) * 10,
    aqi: 200 + (i % 5) * 10,
  })),
  safestWindow: {
    startHour: '2026-11-29T13:00:00Z',
    endHour: '2026-11-29T16:00:00Z',
    avgPm25: 65.2,
  },
  peakWindow: {
    startHour: '2026-11-29T06:00:00Z',
    endHour: '2026-11-29T09:00:00Z',
    avgPm25: 220.0,
  },
  fetchedAt: '2026-11-29T10:00:00.000Z',
};

const mockPlanData: SmogActionPlanResponse = {
  summary: 'Severe nocturnal thermal inversion is trapping vehicular emissions and biomass smoke.',
  smogRiskReason: 'Winter meteorological stagnation combined with surface cooling restricts atmospheric mixing.',
  recommendations: [
    {
      id: 'rec-1',
      category: 'daily_routine',
      title: 'Shift Morning Outdoor Exercise',
      actionStep: 'Reschedule runs to the safest 1pm-4pm window.',
      directImpactExplanation: 'Cuts respiratory volume intake during dense particulate stagnation.',
      estimatedCo2SavedKgPerDay: 0.5,
      estimatedPm25ReductionPct: 35,
      costTier: 'free',
      timeOfDay: 'morning',
    },
    {
      id: 'rec-2',
      category: 'daily_routine',
      title: 'Equip FFP2/N95 Mask on Transit',
      actionStep: 'Wear tightly fitted particulate respirator on public platforms.',
      directImpactExplanation: 'Filters up to 95% of fine inhalable aerosols.',
      estimatedCo2SavedKgPerDay: 0.0,
      estimatedPm25ReductionPct: 50,
      costTier: 'low',
      timeOfDay: 'all_day',
    },
    {
      id: 'rec-3',
      category: 'daily_routine',
      title: 'Stagger School & Office Commutes',
      actionStep: 'Depart 30 minutes after peak congestion wave.',
      directImpactExplanation: 'Lowers direct tailpipe inhalation during stop-and-go jams.',
      estimatedCo2SavedKgPerDay: 1.2,
      estimatedPm25ReductionPct: 20,
      costTier: 'free',
      timeOfDay: 'morning',
    },
    {
      id: 'rec-4',
      category: 'indoor_hack',
      title: 'Operate HEPA Filter on Dynamic Mode',
      actionStep: 'Increase CADR fan speed from 5pm onwards.',
      directImpactExplanation: 'Removes indoor particulate accumulation before bedtime.',
      estimatedCo2SavedKgPerDay: 0.2,
      estimatedPm25ReductionPct: 45,
      costTier: 'low',
      timeOfDay: 'evening',
    },
    {
      id: 'rec-5',
      category: 'indoor_hack',
      title: 'Install Micro-Foam Window Weather Stripping',
      actionStep: 'Seal drafts along aging bedroom window jambs.',
      directImpactExplanation: 'Halts nocturnal infiltration of exterior smog plumes.',
      estimatedCo2SavedKgPerDay: 0.8,
      estimatedPm25ReductionPct: 30,
      costTier: 'low',
      timeOfDay: 'all_day',
    },
    {
      id: 'rec-6',
      category: 'indoor_hack',
      title: 'Deploy Wet-Mopping Over Dry Sweeping',
      actionStep: 'Damp-wipe floors twice daily to bind particulates.',
      directImpactExplanation: 'Prevents settled coarse and fine aerosols from resuspending into breathing zones.',
      estimatedCo2SavedKgPerDay: 0.0,
      estimatedPm25ReductionPct: 15,
      costTier: 'free',
      timeOfDay: 'midday',
    },
    {
      id: 'rec-7',
      category: 'sustainable_swap',
      title: 'Transition from Two-Wheeler to Electric Metro',
      actionStep: 'Use rapid electric rail corridors for work transit.',
      directImpactExplanation: 'Directly removes tailpipe hydrocarbon and nitrogen oxide emissions.',
      estimatedCo2SavedKgPerDay: 3.5,
      estimatedPm25ReductionPct: 25,
      costTier: 'low',
      timeOfDay: 'morning',
    },
    {
      id: 'rec-8',
      category: 'sustainable_swap',
      title: 'Form Local Zero-Idling School Carpool',
      actionStep: 'Organize neighborhood shared pickup with strict no-idle rule.',
      directImpactExplanation: 'Cuts localized micro-hotspots around school gates.',
      estimatedCo2SavedKgPerDay: 2.4,
      estimatedPm25ReductionPct: 18,
      costTier: 'free',
      timeOfDay: 'morning',
    },
    {
      id: 'rec-9',
      category: 'sustainable_swap',
      title: 'Replace Kerosene / Solid Fuel Room Heating',
      actionStep: 'Switch to sealed electric thermal radiant panels.',
      directImpactExplanation: 'Eliminates acute carbon monoxide and primary soot generation.',
      estimatedCo2SavedKgPerDay: 4.1,
      estimatedPm25ReductionPct: 40,
      costTier: 'moderate',
      timeOfDay: 'evening',
    },
  ],
  communityTip: 'Coordinate neighborhood residential society leaf-composting to eliminate trash fires.',
  promptPreview: 'Target City: Delhi | Current PM2.5: 185.5 µg/m³',
  modelUsed: 'gemini-3.8-flash',
  generatedAt: '2026-11-29T10:01:00.000Z',
};

describe('App WCAG AA Accessibility & Interaction Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('passes automated axe accessibility audit on initial empty state', async () => {
    const { container } = render(<App />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders brand header, empty city input, and quick pick helper chips', () => {
    render(<App />);
    expect(screen.getByText('SmogShield')).toBeInTheDocument();
    const cityInput = screen.getByLabelText(/Target City/i);
    expect(cityInput).toHaveValue('');

    const delhiChip = screen.getByRole('button', { name: /Select city Delhi/i });
    fireEvent.click(delhiChip);
    expect(cityInput).toHaveValue('Delhi');
  });

  it('toggles dark and light mode and sets HTML class and localStorage', () => {
    render(<App />);
    const themeBtn = screen.getByRole('button', { name: /Switch to light mode/i });
    fireEvent.click(themeBtn);

    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(localStorage.getItem('smogshield_theme')).toBe('light');

    const darkBtn = screen.getByRole('button', { name: /Switch to dark mode/i });
    fireEvent.click(darkBtn);
    expect(document.documentElement.classList.contains('light')).toBe(false);
  });

  it('shows accessible role="alert" when attempting to submit with empty city', async () => {
    render(<App />);
    const submitBtn = screen.getByRole('button', { name: /Analyze Air & Generate Plan/i });
    fireEvent.click(submitBtn);

    const alertBox = await screen.findByRole('alert');
    expect(alertBox).toBeInTheDocument();
    expect(alertBox).toHaveTextContent(/Please enter a valid city name/i);
  });

  it('executes full pipeline, displays Nixtio Bento cards, and passes axe audit on populated state', async () => {
    vi.spyOn(aqiService, 'getLiveAirQuality').mockResolvedValue(mockAqiData);
    vi.spyOn(planService, 'generateSmogActionPlan').mockResolvedValue(mockPlanData);

    const { container } = render(<App />);

    // Select city Delhi via chip
    const delhiChip = screen.getByRole('button', { name: /Select city Delhi/i });
    fireEvent.click(delhiChip);

    // Submit analysis
    const submitBtn = screen.getByRole('button', { name: /Analyze Air & Generate Plan/i });
    fireEvent.click(submitBtn);

    // Wait for telemetry and plan to render
    await waitFor(() => {
      expect(screen.getByText(/Telemetry • Delhi/i)).toBeInTheDocument();
      expect(screen.getByText(/Targeted Smog Mitigation Plan/i)).toBeInTheDocument();
    });

    // Verify Bento cards content
    expect(screen.getByText(/AQI 235 • Very Unhealthy/i)).toBeInTheDocument();
    expect(screen.getByText(/Safest 3h Window/i)).toBeInTheDocument();
    expect(screen.getByText(/Peak Smog Inversion/i)).toBeInTheDocument();

    // Verify axe audit on populated screen
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('supports keyboard ArrowLeft/ArrowRight tab navigation in ActionPlanTabs', async () => {
    vi.spyOn(aqiService, 'getLiveAirQuality').mockResolvedValue(mockAqiData);
    vi.spyOn(planService, 'generateSmogActionPlan').mockResolvedValue(mockPlanData);

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Select city Delhi/i }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze Air & Generate Plan/i }));

    await waitFor(() => {
      expect(screen.getByRole('tab', { name: /Daily Routines/i })).toBeInTheDocument();
    });

    const dailyTab = screen.getByRole('tab', { name: /Daily Routines/i });
    dailyTab.focus();

    // Press ArrowRight to move to Indoor Hacks
    fireEvent.keyDown(dailyTab, { key: 'ArrowRight' });
    const indoorTab = screen.getByRole('tab', { name: /Indoor Hacks/i });
    expect(indoorTab).toHaveAttribute('aria-selected', 'true');

    // Press ArrowRight again to move to Sustainable Swaps
    fireEvent.keyDown(indoorTab, { key: 'ArrowRight' });
    const swapsTab = screen.getByRole('tab', { name: /Sustainable Swaps/i });
    expect(swapsTab).toHaveAttribute('aria-selected', 'true');
  });

  it('recalculates direct impact metrics live when toggling checkboxes', async () => {
    vi.spyOn(aqiService, 'getLiveAirQuality').mockResolvedValue(mockAqiData);
    vi.spyOn(planService, 'generateSmogActionPlan').mockResolvedValue(mockPlanData);

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Select city Delhi/i }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze Air & Generate Plan/i }));

    await waitFor(() => {
      expect(screen.getByText(/Targeted Smog Mitigation Plan/i)).toBeInTheDocument();
    });

    // Check Clear pill
    const clearBtn = screen.getByRole('button', { name: /Clear/i });
    fireEvent.click(clearBtn);

    // After clear, PM2.5 exposure cut should be 0%
    expect(screen.getByText('-0%')).toBeInTheDocument();

    // Click Select All
    const allBtn = screen.getByRole('button', { name: /All \(9\)/i });
    fireEvent.click(allBtn);

    // Now capped exposure cut should reflect multi-action mitigation (capped at 85%)
    expect(screen.getByText('-85%')).toBeInTheDocument();
  });
});
