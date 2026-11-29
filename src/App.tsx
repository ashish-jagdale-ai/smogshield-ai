import React, { useEffect, useMemo, useState } from 'react';
import { ActionPlanTabs } from './components/ActionPlanTabs';
import { GenAiInspector } from './components/GenAiInspector';
import { KpiBentoRow } from './components/KpiBentoRow';
import { ProfileForm } from './components/ProfileForm';
import { Sidebar } from './components/Sidebar';
import { SmogForecastChart } from './components/SmogForecastChart';
import { TopBar } from './components/TopBar';
import { getLiveAirQuality } from './services/aqiService';
import { generateSmogActionPlan } from './services/planService';
import type { LiveAirQualityData, SmogActionPlanResponse, UserProfileInput } from './types/smog';
import { sanitizeCityInput } from './utils/aqiMath';
import { calculateSelectedImpact } from './utils/impactCalculator';

export const INITIAL_PROFILE: UserProfileInput = {
  city: '',
  householdType: 'family_with_kids',
  commuteMode: 'public_transit',
  sensitivity: 'asthma_respiratory',
  homeSetup: 'hepa_purifier',
};

/**
 * Root Application Component for SmogShield AI.
 * Orchestrates the 2-step automated pipeline:
 * Step 1: Fetches live air quality and 24h inversion forecast from Open-Meteo.
 * Step 2: Generates a personalized 9-point mitigation plan via serverless Gemini 3.8 Flash.
 */
export default function App(): React.ReactElement {
  const [profile, setProfile] = useState<UserProfileInput>(INITIAL_PROFILE);
  const [liveAqi, setLiveAqi] = useState<LiveAirQualityData | null>(null);
  const [plan, setPlan] = useState<SmogActionPlanResponse | null>(null);
  const [selectedActionIds, setSelectedActionIds] = useState<Set<string>>(new Set());

  const [pipelineStep, setPipelineStep] = useState<'idle' | 'aqi' | 'plan'>('idle');
  const [aqiError, setAqiError] = useState<string | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);

  // Dark mode by default, persisted in localStorage
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('smogshield_theme') as 'dark' | 'light') || 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
    localStorage.setItem('smogshield_theme', theme);
  }, [theme]);

  const toggleTheme = (): void => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  };

  // Automated 2-step pipeline: Fetch AQI -> Generate Gemini Plan
  const handleAnalyzeAll = async (e?: React.FormEvent): Promise<void> => {
    if (e) e.preventDefault();
    const sanitized = sanitizeCityInput(profile.city);
    if (!sanitized || sanitized.length < 2) {
      setAqiError('Please enter a valid city name (at least 2 letters), or click one of the quick picks.');
      return;
    }

    setAqiError(null);
    setPlanError(null);
    setPipelineStep('aqi');

    let aqiData: LiveAirQualityData;
    try {
      aqiData = await getLiveAirQuality(sanitized);
      setLiveAqi(aqiData);
      setProfile((prev) => ({ ...prev, city: aqiData.city }));
    } catch (err: unknown) {
      setAqiError(err instanceof Error ? err.message : 'Location error occurred.');
      setPipelineStep('idle');
      return;
    }

    // Step 2: Auto-generate Gemini Action Plan
    setPipelineStep('plan');
    try {
      const planResult = await generateSmogActionPlan(profile, aqiData);
      setPlan(planResult);
      setSelectedActionIds(new Set(planResult.recommendations.map((r) => r.id)));
    } catch (err: unknown) {
      setPlanError(err instanceof Error ? err.message : 'AI Plan Generation Error.');
    } finally {
      setPipelineStep('idle');
    }
  };

  // Secondary option: refresh only telemetry
  const handleRefreshAqiOnly = async (): Promise<void> => {
    const sanitized = sanitizeCityInput(profile.city);
    if (!sanitized) return;
    setPipelineStep('aqi');
    setAqiError(null);
    try {
      const freshAqi = await getLiveAirQuality(sanitized);
      setLiveAqi(freshAqi);
    } catch (err: unknown) {
      setAqiError(err instanceof Error ? err.message : 'Telemetry refresh failed.');
    } finally {
      setPipelineStep('idle');
    }
  };

  const handleToggleAction = (id: string): void => {
    setSelectedActionIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = (): void => {
    if (plan) setSelectedActionIds(new Set(plan.recommendations.map((r) => r.id)));
  };

  const handleClearSelection = (): void => setSelectedActionIds(new Set());

  const handleReset = (): void => {
    setProfile(INITIAL_PROFILE);
    setLiveAqi(null);
    setPlan(null);
    setSelectedActionIds(new Set());
    setAqiError(null);
    setPlanError(null);
  };

  const impact = useMemo(() => {
    return calculateSelectedImpact(plan?.recommendations ?? [], selectedActionIds);
  }, [plan, selectedActionIds]);

  return (
    <div className="min-h-screen bg-[#0B0D0C] light:bg-[#F3F5F4] text-white light:text-[#121614] flex flex-col lg:flex-row">
      <Sidebar liveAqi={liveAqi} onReset={handleReset} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar city={liveAqi?.city || profile.city} theme={theme} onToggleTheme={toggleTheme} />

        <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <ProfileForm
            profile={profile}
            onProfileChange={setProfile}
            onAnalyzeAll={handleAnalyzeAll}
            onRefreshAqiOnly={handleRefreshAqiOnly}
            pipelineStep={pipelineStep}
            aqiError={aqiError}
            planError={planError}
            hasLiveAqi={Boolean(liveAqi)}
          />

          {liveAqi && (
            <>
              <KpiBentoRow
                data={liveAqi}
                recommendations={plan?.recommendations}
                selectedActionIds={selectedActionIds}
                onSelectAll={handleSelectAll}
                onClearSelection={handleClearSelection}
              />

              <SmogForecastChart
                data={liveAqi}
                exposureReductionPct={impact.combinedPm25ExposureReductionPct}
              />
            </>
          )}

          {plan && liveAqi && (
            <>
              <ActionPlanTabs
                plan={plan}
                selectedActionIds={selectedActionIds}
                onToggleAction={handleToggleAction}
              />

              <GenAiInspector plan={plan} liveAqi={liveAqi} />
            </>
          )}
        </main>

        <footer className="border-t border-[#2A2E2B] light:border-[#DDE3E0] bg-[#141715] light:bg-white py-6 mt-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-[#9FA6A1] light:text-[#58615C] font-medium space-y-1">
            <p>SmogShield AI • Powered by Google Gemini 3.8 Flash & Open-Meteo • Nixtio "Nafas" Bento Architecture</p>
            <p className="text-[#58615C]">
              WCAG 2.1 AAA contrast compliance • Scientifically bounded diminishing particulate filtration formula
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
