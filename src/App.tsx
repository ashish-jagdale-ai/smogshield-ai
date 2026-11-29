import React, { useState } from 'react';
import {
  Activity,
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Code2,
  Flame,
  Home,
  Leaf,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  TreePine,
  Users,
  Wind,
} from 'lucide-react';
import { getLiveAirQuality } from './services/aqiService';
import { generateSmogActionPlan } from './services/planService';
import type {
  CommuteMode,
  HealthSensitivity,
  HomeSetup,
  HouseholdType,
  LiveAirQualityData,
  SmogActionPlanResponse,
  UserProfileInput,
} from './types/smog';
import { classifyAqi, sanitizeCityInput } from './utils/aqiMath';
import { calculateSelectedImpact } from './utils/impactCalculator';

const DEFAULT_PROFILE: UserProfileInput = {
  city: 'New Delhi',
  householdType: 'family_with_kids',
  commuteMode: 'public_transit',
  sensitivity: 'asthma_respiratory',
  homeSetup: 'hepa_purifier',
};

export default function App(): React.ReactElement {
  const [profile, setProfile] = useState<UserProfileInput>(DEFAULT_PROFILE);
  const [liveAqi, setLiveAqi] = useState<LiveAirQualityData | null>(null);
  const [plan, setPlan] = useState<SmogActionPlanResponse | null>(null);
  const [selectedActionIds, setSelectedActionIds] = useState<Set<string>>(new Set());

  const [isAqiLoading, setIsAqiLoading] = useState<boolean>(false);
  const [isPlanLoading, setIsPlanLoading] = useState<boolean>(false);
  const [aqiError, setAqiError] = useState<string | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);
  const [showRawJson, setShowRawJson] = useState<boolean>(false);

  // Handle City Fetch
  const handleFetchAqi = async (e?: React.FormEvent): Promise<void> => {
    if (e) e.preventDefault();
    const sanitized = sanitizeCityInput(profile.city);
    if (!sanitized || sanitized.length < 2) {
      setAqiError('Please enter a valid city name (at least 2 letters).');
      return;
    }

    setIsAqiLoading(true);
    setAqiError(null);
    try {
      const data = await getLiveAirQuality(sanitized);
      setLiveAqi(data);
      // Auto-update profile city to resolved name
      setProfile((prev) => ({ ...prev, city: data.city }));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch air quality data.';
      setAqiError(msg);
    } finally {
      setIsAqiLoading(false);
    }
  };

  // Handle Gemini Plan Generation
  const handleGeneratePlan = async (): Promise<void> => {
    if (!liveAqi) {
      setPlanError('Please fetch live air quality data first before generating a plan.');
      return;
    }

    setIsPlanLoading(true);
    setPlanError(null);
    try {
      const planResult = await generateSmogActionPlan(profile, liveAqi);
      setPlan(planResult);
      // Pre-select first 3 recommendations by default for instant feedback
      const initialIds = new Set(planResult.recommendations.slice(0, 3).map((r) => r.id));
      setSelectedActionIds(initialIds);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate smog action plan.';
      setPlanError(msg);
    } finally {
      setIsPlanLoading(false);
    }
  };

  const toggleAction = (id: string): void => {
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

  const calculatedImpact = plan
    ? calculateSelectedImpact(plan.recommendations, selectedActionIds)
    : null;

  const aqiInfo = liveAqi ? classifyAqi(liveAqi.currentAqi) : null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <header className="border-b border-slate-800 pb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/5">
              <Shield className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-white">SmogShield AI</h1>
                <span className="text-xs uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  Phase 1 Scaffold
                </span>
              </div>
              <p className="text-sm text-slate-400">
                GenAI-Powered Urban Air Quality & Mitigation Assistant for Winter Smog
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 bg-slate-900/60 border border-slate-800 px-3 py-2 rounded-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Gemini 2.5 Flash Verified</span>
          </div>
        </header>

        {/* Profile Input & Control Grid */}
        <section className="bg-slate-900/70 border border-slate-800/80 rounded-2xl p-6 shadow-xl backdrop-blur-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-semibold text-white">Household Profile & Context</h2>
            </div>
            <span className="text-xs text-slate-400">Step 1: Configure parameters</span>
          </div>

          <form onSubmit={handleFetchAqi} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* City */}
            <div className="space-y-1.5 lg:col-span-1">
              <label htmlFor="city-input" className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                Target City
              </label>
              <div className="relative">
                <input
                  id="city-input"
                  type="text"
                  value={profile.city}
                  onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))}
                  placeholder="e.g. Lahore, Delhi, Beijing"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent placeholder-slate-500"
                />
              </div>
            </div>

            {/* Household Type */}
            <div className="space-y-1.5">
              <label htmlFor="household-select" className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5 text-blue-400" />
                Household
              </label>
              <select
                id="household-select"
                value={profile.householdType}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, householdType: e.target.value as HouseholdType }))
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="solo">Solo Professional</option>
                <option value="family_with_kids">Family with Kids</option>
                <option value="elderly_care">Elderly Care</option>
                <option value="community_group">Community Group</option>
              </select>
            </div>

            {/* Commute Mode */}
            <div className="space-y-1.5">
              <label htmlFor="commute-select" className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5 text-cyan-400" />
                Commute
              </label>
              <select
                id="commute-select"
                value={profile.commuteMode}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, commuteMode: e.target.value as CommuteMode }))
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="car_petrol">Private Car (Petrol/Diesel)</option>
                <option value="two_wheeler">Two-Wheeler / Scooter</option>
                <option value="public_transit">Public Transit (Metro/Bus)</option>
                <option value="walk_cycle">Walk / Cycle</option>
                <option value="work_from_home">Work From Home</option>
              </select>
            </div>

            {/* Health Sensitivity */}
            <div className="space-y-1.5">
              <label htmlFor="sensitivity-select" className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-rose-400" />
                Sensitivity
              </label>
              <select
                id="sensitivity-select"
                value={profile.sensitivity}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, sensitivity: e.target.value as HealthSensitivity }))
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="standard">Standard Tolerance</option>
                <option value="asthma_respiratory">Asthma / Respiratory</option>
                <option value="cardiovascular">Cardiovascular Risk</option>
                <option value="pregnant_or_infant">Pregnant or Infant Care</option>
              </select>
            </div>

            {/* Home Setup */}
            <div className="space-y-1.5">
              <label htmlFor="homesetup-select" className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                Home Air Setup
              </label>
              <select
                id="homesetup-select"
                value={profile.homeSetup}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, homeSetup: e.target.value as HomeSetup }))
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="basic_ventilation">Natural Ventilation Only</option>
                <option value="ac_no_purifier">AC (No HEPA)</option>
                <option value="hepa_purifier">HEPA Air Purifier Active</option>
                <option value="older_drafty_home">Older / Drafty Home</option>
              </select>
            </div>
          </form>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleFetchAqi()}
              disabled={isAqiLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800/50 text-white font-medium rounded-xl transition shadow-md shadow-emerald-900/30 text-sm"
            >
              {isAqiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Fetching Live Open-Meteo Data...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  1. Fetch Live Air Quality
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleGeneratePlan}
              disabled={!liveAqi || isPlanLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-medium rounded-xl transition shadow-md shadow-indigo-900/30 text-sm"
            >
              {isPlanLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Plan via Gemini 2.5 Flash...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  2. Generate Action Plan (Gemini)
                </>
              )}
            </button>
          </div>

          {/* Errors */}
          {aqiError && (
            <div className="p-3 bg-red-950/40 border border-red-800/60 rounded-xl text-red-300 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{aqiError}</span>
            </div>
          )}
          {planError && (
            <div className="p-3 bg-red-950/40 border border-red-800/60 rounded-xl text-red-300 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{planError}</span>
            </div>
          )}
        </section>

        {/* Live AQI Snapshot Cards */}
        {liveAqi && aqiInfo && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-400" />
                <h2 className="text-lg font-semibold text-white">
                  Live Conditions: {liveAqi.city}, {liveAqi.country}
                </h2>
              </div>
              <span className="text-xs text-slate-400">
                Updated {new Date(liveAqi.fetchedAt).toLocaleTimeString()}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* US AQI Card */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                <span className="text-xs text-slate-400 uppercase font-mono">US AQI</span>
                <div className="my-2 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-white">{liveAqi.currentAqi}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      aqiInfo.badgeTone === 'green'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : aqiInfo.badgeTone === 'yellow'
                        ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                        : aqiInfo.badgeTone === 'orange'
                        ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                        : aqiInfo.badgeTone === 'red'
                        ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                        : aqiInfo.badgeTone === 'purple'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : 'bg-rose-900/40 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {liveAqi.severityBand}
                  </span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2">{aqiInfo.guidance}</p>
              </div>

              {/* PM2.5 */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                <span className="text-xs text-slate-400 uppercase font-mono">PM2.5 Concentration</span>
                <div className="my-2">
                  <span className="text-2xl font-bold text-white">{liveAqi.currentPm25}</span>
                  <span className="text-xs text-slate-400 ml-1">µg/m³</span>
                </div>
                <span className="text-xs text-slate-500">
                  WHO 24h Guideline: 15 µg/m³
                </span>
              </div>

              {/* PM10 */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                <span className="text-xs text-slate-400 uppercase font-mono">PM10 Coarse</span>
                <div className="my-2">
                  <span className="text-2xl font-bold text-white">{liveAqi.currentPm10}</span>
                  <span className="text-xs text-slate-400 ml-1">µg/m³</span>
                </div>
                <span className="text-xs text-slate-500">
                  WHO 24h Guideline: 45 µg/m³
                </span>
              </div>

              {/* NO2 */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                <span className="text-xs text-slate-400 uppercase font-mono">Nitrogen Dioxide (NO₂)</span>
                <div className="my-2">
                  <span className="text-2xl font-bold text-white">{liveAqi.currentNo2}</span>
                  <span className="text-xs text-slate-400 ml-1">µg/m³</span>
                </div>
                <span className="text-xs text-slate-500">Traffic & Combustion Tracer</span>
              </div>

              {/* Safest Window */}
              <div className="bg-emerald-950/30 border border-emerald-800/40 rounded-xl p-4 flex flex-col justify-between col-span-2 sm:col-span-1">
                <span className="text-xs text-emerald-400 uppercase font-mono flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Safest Outdoor Window
                </span>
                <div className="my-2">
                  <div className="text-sm font-bold text-white truncate">
                    {new Date(liveAqi.safestWindow.startHour).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    -{' '}
                    {new Date(liveAqi.safestWindow.endHour).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                  <span className="text-xs text-emerald-300">
                    Avg PM2.5: {liveAqi.safestWindow.avgPm25} µg/m³
                  </span>
                </div>
                <span className="text-xs text-emerald-500/80">Optimal for essential errands</span>
              </div>
            </div>
          </section>
        )}

        {/* Action Plan & Calculated Impact */}
        {plan && (
          <section className="space-y-6">
            <div className="border-t border-slate-800 pt-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    Personalized Smog Action Plan
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Generated by {plan.modelUsed} at {new Date(plan.generatedAt).toLocaleTimeString()}
                  </p>
                </div>

                {/* Impact Summary Pill */}
                {calculatedImpact && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-900 border border-indigo-500/30 rounded-xl p-3 shadow-lg">
                    <div className="text-center px-2">
                      <span className="text-[10px] text-slate-400 block uppercase font-mono">Daily CO₂ Saved</span>
                      <span className="text-base font-bold text-emerald-400">
                        {calculatedImpact.dailyCo2SavedKg} kg
                      </span>
                    </div>
                    <div className="text-center px-2 border-l border-slate-800">
                      <span className="text-[10px] text-slate-400 block uppercase font-mono">Monthly CO₂</span>
                      <span className="text-base font-bold text-emerald-400">
                        {calculatedImpact.monthlyCo2SavedKg} kg
                      </span>
                    </div>
                    <div className="text-center px-2 border-l border-slate-800">
                      <span className="text-[10px] text-slate-400 block uppercase font-mono">PM2.5 Exposure Cut</span>
                      <span className="text-base font-bold text-cyan-400">
                        -{calculatedImpact.combinedPm25ExposureReductionPct}%
                      </span>
                    </div>
                    <div className="text-center px-2 border-l border-slate-800">
                      <span className="text-[10px] text-slate-400 block uppercase font-mono">Tree Eq / Yr</span>
                      <span className="text-base font-bold text-amber-400 flex items-center justify-center gap-1">
                        <TreePine className="w-3.5 h-3.5" />
                        {calculatedImpact.equivalentTreesPerYear}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Summary & Risk Reason Banner */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                  <h3 className="text-xs uppercase font-mono text-indigo-400 mb-1 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    Clinical Summary
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{plan.summary}</p>
                </div>

                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                  <h3 className="text-xs uppercase font-mono text-amber-400 mb-1 flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5" />
                    Physical Inversion & Smog Dynamics
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{plan.smogRiskReason}</p>
                </div>
              </div>

              {/* Recommendations by Category */}
              <div className="space-y-6">
                {(['daily_routine', 'indoor_hack', 'sustainable_swap'] as const).map((category) => {
                  const items = plan.recommendations.filter((r) => r.category === category);
                  const categoryTitle =
                    category === 'daily_routine'
                      ? 'Daily Routine & Exposure Management'
                      : category === 'indoor_hack'
                      ? 'Indoor Containment & Air Hygiene'
                      : 'Sustainable Community Swaps';

                  const categoryIcon =
                    category === 'daily_routine' ? (
                      <Clock className="w-4 h-4 text-cyan-400" />
                    ) : category === 'indoor_hack' ? (
                      <Home className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Leaf className="w-4 h-4 text-amber-400" />
                    );

                  return (
                    <div key={category} className="space-y-3">
                      <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2">
                        {categoryIcon}
                        <h3 className="text-base font-semibold text-white">{categoryTitle}</h3>
                        <span className="text-xs font-mono text-slate-500 ml-auto">
                          {items.length} actions
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {items.map((item) => {
                          const isSelected = selectedActionIds.has(item.id);
                          return (
                            <div
                              key={item.id}
                              onClick={() => toggleAction(item.id)}
                              className={`cursor-pointer rounded-xl p-4 border transition-all flex flex-col justify-between ${
                                isSelected
                                  ? 'bg-slate-900 border-indigo-500/60 shadow-lg shadow-indigo-950/50'
                                  : 'bg-slate-950 border-slate-800/80 hover:border-slate-700'
                              }`}
                            >
                              <div className="space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="text-sm font-semibold text-white leading-snug">
                                    {item.title}
                                  </h4>
                                  <div
                                    className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 transition ${
                                      isSelected
                                        ? 'bg-indigo-600 text-white'
                                        : 'border border-slate-600 text-transparent'
                                    }`}
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                  </div>
                                </div>

                                <p className="text-xs text-slate-300 leading-relaxed">
                                  {item.actionStep}
                                </p>

                                <p className="text-[11px] text-slate-400 bg-slate-900/90 rounded-lg p-2 border border-slate-800/60 italic">
                                  "{item.directImpactExplanation}"
                                </p>
                              </div>

                              <div className="pt-3 mt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                                <span className="text-cyan-400 font-medium">
                                  -{item.estimatedPm25ReductionPct}% PM2.5
                                </span>
                                {item.estimatedCo2SavedKgPerDay > 0 && (
                                  <span className="text-emerald-400 font-medium">
                                    {item.estimatedCo2SavedKgPerDay} kg CO₂/d
                                  </span>
                                )}
                                <span className="capitalize px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                                  {item.costTier}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Community Tip */}
              <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-emerald-950/40 to-slate-900 border border-emerald-500/20 flex items-start gap-3">
                <Users className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs uppercase font-mono text-emerald-400 font-semibold">
                    Community Action Multiplier
                  </h4>
                  <p className="text-sm text-slate-300 mt-1">{plan.communityTip}</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Developer Diagnostics & Raw JSON Inspector */}
        <section className="border-t border-slate-800 pt-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowRawJson(!showRawJson)}
              className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition"
            >
              <Code2 className="w-4 h-4" />
              {showRawJson ? 'Hide Raw JSON Inspector' : 'Show Raw JSON Inspector (Phase 1 Smoke Test)'}
            </button>

            <button
              type="button"
              onClick={() => {
                setLiveAqi(null);
                setPlan(null);
                setSelectedActionIds(new Set());
              }}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset State
            </button>
          </div>

          {showRawJson && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
                <span className="text-xs font-mono text-slate-400 block mb-2">Live Air Quality Data</span>
                <pre className="text-[11px] font-mono text-slate-300 bg-slate-950 p-3 rounded-lg overflow-x-auto max-h-80">
                  {liveAqi ? JSON.stringify(liveAqi, null, 2) : '// No AQI data fetched yet'}
                </pre>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
                <span className="text-xs font-mono text-slate-400 block mb-2">Gemini Action Plan Response</span>
                <pre className="text-[11px] font-mono text-slate-300 bg-slate-950 p-3 rounded-lg overflow-x-auto max-h-80">
                  {plan ? JSON.stringify(plan, null, 2) : '// No Gemini plan generated yet'}
                </pre>
              </div>
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-800/80 pt-4 text-center text-xs text-slate-500">
          SmogShield AI • Built with React 19, Vite, TypeScript, Open-Meteo, and Google Gemini 2.5 Flash
        </footer>
      </div>
    </div>
  );
}
