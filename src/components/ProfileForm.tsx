import React from 'react';
import {
  Activity,
  AlertCircle,
  Building2,
  Home,
  Loader2,
  MapPin,
  RefreshCw,
  Sparkles,
  Users,
  Wind,
} from 'lucide-react';
import type {
  CommuteMode,
  HealthSensitivity,
  HomeSetup,
  HouseholdType,
  UserProfileInput,
} from '../types/smog';

export const QUICK_CITIES = ['Delhi', 'Pune', 'Mumbai'] as const;

interface ProfileFormProps {
  profile: UserProfileInput;
  onProfileChange: (updater: (prev: UserProfileInput) => UserProfileInput) => void;
  onAnalyzeAll: (e?: React.FormEvent) => void;
  onRefreshAqiOnly: () => void;
  pipelineStep: 'idle' | 'aqi' | 'plan';
  aqiError: string | null;
  planError: string | null;
  hasLiveAqi: boolean;
}

/**
 * Empty-by-default household demographic, commute, and building envelope profiler.
 * Features quick-pick city chips, explicit label bindings, and accessible error banners.
 */
export const ProfileForm: React.FC<ProfileFormProps> = ({
  profile,
  onProfileChange,
  onAnalyzeAll,
  onRefreshAqiOnly,
  pipelineStep,
  aqiError,
  planError,
  hasLiveAqi,
}) => {
  const handleChipClick = (city: string) => {
    onProfileChange((prev) => ({ ...prev, city }));
  };

  const isWorking = pipelineStep !== 'idle';

  return (
    <section
      id="section-profile"
      aria-labelledby="form-heading"
      className="bg-[#1A1D1B] light:bg-white border border-[#2A2E2B] light:border-[#DDE3E0] rounded-[24px] p-6 shadow-sm space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#2A2E2B] light:border-[#DDE3E0] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#99D977]/10 text-[#99D977] light:text-emerald-800">
            <Users className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
          </div>
          <div>
            <h2 id="form-heading" className="text-lg font-bold text-white light:text-[#121614]">
              Household Profiler & Exposure Parameters
            </h2>
            <p className="text-xs text-[#9FA6A1] light:text-[#58615C]">
              Configure your micro-location and lifestyle to ground real-time aerosol modeling.
            </p>
          </div>
        </div>
        <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#0B0D0C] light:bg-[#F3F5F4] text-[#99D977] light:text-emerald-800 border border-[#2A2E2B] light:border-[#DDE3E0] self-start sm:self-auto">
          Assessment Config
        </span>
      </div>

      <form onSubmit={onAnalyzeAll} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* 1. City Input */}
          <div className="space-y-1.5 lg:col-span-1">
            <label
              htmlFor="profile-city"
              className="text-xs font-bold text-white light:text-[#121614] flex items-center gap-1.5"
            >
              <MapPin className="w-3.5 h-3.5 text-[#99D977]" aria-hidden="true" />
              Target City <span className="text-[#99D977]" aria-hidden="true">*</span>
            </label>
            <input
              id="profile-city"
              type="text"
              value={profile.city}
              onChange={(e) =>
                onProfileChange((prev) => ({ ...prev, city: e.target.value }))
              }
              placeholder="e.g., Delhi, Pune, Lahore"
              className="w-full bg-[#0B0D0C] light:bg-[#F3F5F4] border border-[#2A2E2B] light:border-[#DDE3E0] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white light:text-[#121614] focus:outline-none focus:ring-2 focus:ring-[#99D977] font-medium placeholder:text-[#58615C]"
              aria-describedby="city-chips-desc"
            />
            {/* Quick Helper Chips */}
            <div className="flex items-center gap-1.5 pt-0.5" id="city-chips-desc">
              <span className="text-[10px] text-[#58615C] font-mono uppercase">Try:</span>
              {QUICK_CITIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleChipClick(c)}
                  className="text-[10px] font-bold text-[#9FA6A1] hover:text-[#0B0D0C] hover:bg-[#99D977] light:text-[#58615C] light:hover:text-[#0B0D0C] light:hover:bg-[#99D977] bg-[#0B0D0C] light:bg-[#F3F5F4] px-2 py-0.5 rounded-full border border-[#2A2E2B] light:border-[#DDE3E0] transition cursor-pointer"
                  aria-label={`Select city ${c}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Household Type */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-household"
              className="text-xs font-bold text-white light:text-[#121614] flex items-center gap-1.5"
            >
              <Home className="w-3.5 h-3.5 text-[#9FA6A1]" aria-hidden="true" />
              Household Structure
            </label>
            <select
              id="profile-household"
              value={profile.householdType}
              onChange={(e) =>
                onProfileChange((prev) => ({
                  ...prev,
                  householdType: e.target.value as HouseholdType,
                }))
              }
              className="w-full bg-[#0B0D0C] light:bg-[#F3F5F4] border border-[#2A2E2B] light:border-[#DDE3E0] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white light:text-[#121614] focus:outline-none focus:ring-2 focus:ring-[#99D977] font-medium cursor-pointer"
            >
              <option value="solo">Solo Professional</option>
              <option value="family_with_kids">Family with Young Kids</option>
              <option value="elderly_care">Household with Elderly Care</option>
              <option value="community_group">Community / Shared Space</option>
            </select>
          </div>

          {/* 3. Commute Mode */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-commute"
              className="text-xs font-bold text-white light:text-[#121614] flex items-center gap-1.5"
            >
              <Wind className="w-3.5 h-3.5 text-[#9FA6A1]" aria-hidden="true" />
              Primary Commute
            </label>
            <select
              id="profile-commute"
              value={profile.commuteMode}
              onChange={(e) =>
                onProfileChange((prev) => ({
                  ...prev,
                  commuteMode: e.target.value as CommuteMode,
                }))
              }
              className="w-full bg-[#0B0D0C] light:bg-[#F3F5F4] border border-[#2A2E2B] light:border-[#DDE3E0] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white light:text-[#121614] focus:outline-none focus:ring-2 focus:ring-[#99D977] font-medium cursor-pointer"
            >
              <option value="car_petrol">Private Car (Petrol/Diesel)</option>
              <option value="two_wheeler">Two-Wheeler / Scooter</option>
              <option value="public_transit">Public Transit (Metro/Bus)</option>
              <option value="walk_cycle">Bicycle / Walking</option>
              <option value="work_from_home">Work From Home (Full Remote)</option>
            </select>
          </div>

          {/* 4. Health Sensitivity */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-sensitivity"
              className="text-xs font-bold text-white light:text-[#121614] flex items-center gap-1.5"
            >
              <Activity className="w-3.5 h-3.5 text-[#9FA6A1]" aria-hidden="true" />
              Health Sensitivity
            </label>
            <select
              id="profile-sensitivity"
              value={profile.sensitivity}
              onChange={(e) =>
                onProfileChange((prev) => ({
                  ...prev,
                  sensitivity: e.target.value as HealthSensitivity,
                }))
              }
              className="w-full bg-[#0B0D0C] light:bg-[#F3F5F4] border border-[#2A2E2B] light:border-[#DDE3E0] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white light:text-[#121614] focus:outline-none focus:ring-2 focus:ring-[#99D977] font-medium cursor-pointer"
            >
              <option value="standard">Standard Tolerance</option>
              <option value="asthma_respiratory">Asthma / Chronic Respiratory</option>
              <option value="cardiovascular">Cardiovascular Risk</option>
              <option value="pregnant_or_infant">Pregnancy or Infant Care</option>
            </select>
          </div>

          {/* 5. Home Air Setup */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-homesetup"
              className="text-xs font-bold text-white light:text-[#121614] flex items-center gap-1.5"
            >
              <Building2 className="w-3.5 h-3.5 text-[#9FA6A1]" aria-hidden="true" />
              Home Air Setup
            </label>
            <select
              id="profile-homesetup"
              value={profile.homeSetup}
              onChange={(e) =>
                onProfileChange((prev) => ({
                  ...prev,
                  homeSetup: e.target.value as HomeSetup,
                }))
              }
              className="w-full bg-[#0B0D0C] light:bg-[#F3F5F4] border border-[#2A2E2B] light:border-[#DDE3E0] rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white light:text-[#121614] focus:outline-none focus:ring-2 focus:ring-[#99D977] font-medium cursor-pointer"
            >
              <option value="basic_ventilation">Natural Ventilation Only</option>
              <option value="ac_no_purifier">AC Unit (No HEPA)</option>
              <option value="hepa_purifier">HEPA Air Purifier Operational</option>
              <option value="older_drafty_home">Older / High-Draft Envelope</option>
            </select>
          </div>
        </div>

        {/* Buttons Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-[#2A2E2B] light:border-[#DDE3E0]">
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isWorking}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#99D977] hover:bg-[#85c962] disabled:bg-[#2A2E2B] text-[#0B0D0C] disabled:text-[#58615C] font-extrabold rounded-full transition shadow-md shadow-[#99D977]/20 cursor-pointer text-xs sm:text-sm tracking-tight"
            >
              {pipelineStep === 'aqi' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>1/2 Fetching live AQI...</span>
                </>
              ) : pipelineStep === 'plan' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>2/2 Generating AI Plan...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                  <span>Analyze Air & Generate Plan</span>
                </>
              )}
            </button>

            {hasLiveAqi && (
              <button
                type="button"
                onClick={onRefreshAqiOnly}
                disabled={isWorking}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#0B0D0C] hover:bg-[#2A2E2B] light:bg-[#F3F5F4] light:hover:bg-[#E4ECE7] text-white light:text-[#121614] border border-[#2A2E2B] light:border-[#DDE3E0] font-bold rounded-full transition cursor-pointer text-xs"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#9FA6A1]" aria-hidden="true" />
                <span>Refresh AQI Only</span>
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Error Banners */}
      {aqiError && (
        <div
          role="alert"
          aria-live="assertive"
          className="p-4 bg-red-950/40 border border-red-800/80 rounded-2xl text-red-200 text-xs flex items-start gap-3"
        >
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5">
            <strong className="font-bold text-white block">Location Error</strong>
            <span>{aqiError}</span>
          </div>
        </div>
      )}
      {planError && (
        <div
          role="alert"
          aria-live="assertive"
          className="p-4 bg-amber-950/40 border border-amber-800/80 rounded-2xl text-amber-200 text-xs flex items-start gap-3"
        >
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5">
            <strong className="font-bold text-white block">AI Plan Generation Error</strong>
            <span>{planError}</span>
          </div>
        </div>
      )}
    </section>
  );
};
