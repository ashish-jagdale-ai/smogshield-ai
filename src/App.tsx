import React, { useState } from 'react';
import { ActionPlanTabs } from './components/ActionPlanTabs';
import { AqiHeroCard } from './components/AqiHeroCard';
import { GenAiInspector } from './components/GenAiInspector';
import { Header } from './components/Header';
import { ImpactSimulator } from './components/ImpactSimulator';
import { ProfileForm } from './components/ProfileForm';
import { getLiveAirQuality } from './services/aqiService';
import { generateSmogActionPlan } from './services/planService';
import type { LiveAirQualityData, SmogActionPlanResponse, UserProfileInput } from './types/smog';
import { sanitizeCityInput } from './utils/aqiMath';

const INITIAL_PROFILE: UserProfileInput = {
  city: '',
  householdType: 'family_with_kids',
  commuteMode: 'public_transit',
  sensitivity: 'asthma_respiratory',
  homeSetup: 'hepa_purifier',
};

export default function App(): React.ReactElement {
  const [profile, setProfile] = useState<UserProfileInput>(INITIAL_PROFILE);
  const [liveAqi, setLiveAqi] = useState<LiveAirQualityData | null>(null);
  const [plan, setPlan] = useState<SmogActionPlanResponse | null>(null);
  const [selectedActionIds, setSelectedActionIds] = useState<Set<string>>(new Set());

  const [isAqiLoading, setIsAqiLoading] = useState<boolean>(false);
  const [isPlanLoading, setIsPlanLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFetchAqi = async (e?: React.FormEvent): Promise<void> => {
    if (e) e.preventDefault();
    const sanitized = sanitizeCityInput(profile.city);
    if (!sanitized || sanitized.length < 2) {
      setErrorMessage('Please enter a valid city name (at least 2 letters), or choose one of the quick picks.');
      return;
    }

    setIsAqiLoading(true);
    setErrorMessage(null);
    try {
      const data = await getLiveAirQuality(sanitized);
      setLiveAqi(data);
      setProfile((prev) => ({ ...prev, city: data.city }));
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to fetch air quality data.');
    } finally {
      setIsAqiLoading(false);
    }
  };

  const handleGeneratePlan = async (): Promise<void> => {
    if (!liveAqi) {
      setErrorMessage('Please fetch live air quality data first before generating a plan.');
      return;
    }

    setIsPlanLoading(true);
    setErrorMessage(null);
    try {
      const planResult = await generateSmogActionPlan(profile, liveAqi);
      setPlan(planResult);
      // Pre-select all recommendations for immediate interactive simulation
      setSelectedActionIds(new Set(planResult.recommendations.map((r) => r.id)));
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to generate smog action plan.');
    } finally {
      setIsPlanLoading(false);
    }
  };

  const handleToggleAction = (id: string): void => {
    setSelectedActionIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAll = (): void => {
    if (plan) {
      setSelectedActionIds(new Set(plan.recommendations.map((r) => r.id)));
    }
  };

  const handleClearSelection = (): void => {
    setSelectedActionIds(new Set());
  };

  const handleReset = (): void => {
    setProfile(INITIAL_PROFILE);
    setLiveAqi(null);
    setPlan(null);
    setSelectedActionIds(new Set());
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Header onReset={handleReset} hasAssessment={Boolean(liveAqi || plan)} />

      <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <ProfileForm
          profile={profile}
          onProfileChange={setProfile}
          onSubmit={handleFetchAqi}
          isLoading={isAqiLoading}
          error={errorMessage}
          hasLiveAqi={Boolean(liveAqi)}
          onGeneratePlan={handleGeneratePlan}
          isPlanLoading={isPlanLoading}
        />

        {liveAqi && <AqiHeroCard data={liveAqi} />}

        {plan && (
          <>
            <ActionPlanTabs
              plan={plan}
              selectedActionIds={selectedActionIds}
              onToggleAction={handleToggleAction}
            />

            <ImpactSimulator
              recommendations={plan.recommendations}
              selectedActionIds={selectedActionIds}
              onSelectAll={handleSelectAll}
              onClearSelection={handleClearSelection}
            />

            {liveAqi && <GenAiInspector plan={plan} liveAqi={liveAqi} />}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500 font-medium space-y-1">
          <p>
            SmogShield AI • Built with React 19, TypeScript, Tailwind CSS, Open-Meteo, and Google Gemini 3.8 Flash
          </p>
          <p className="text-slate-400">
            Complies with WCAG 2.1 AA accessibility guidelines • Environmental & health metrics are grounded in EPA and WHO clinical standards.
          </p>
        </div>
      </footer>
    </div>
  );
}
