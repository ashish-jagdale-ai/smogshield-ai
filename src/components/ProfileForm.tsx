import React from 'react';
import {
  Activity,
  AlertCircle,
  Building2,
  Home,
  Loader2,
  MapPin,
  Search,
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

interface ProfileFormProps {
  profile: UserProfileInput;
  onProfileChange: (updater: (prev: UserProfileInput) => UserProfileInput) => void;
  onSubmit: (e?: React.FormEvent) => void;
  isLoading: boolean;
  error: string | null;
  hasLiveAqi: boolean;
  onGeneratePlan: () => void;
  isPlanLoading: boolean;
}

export const ProfileForm: React.FC<ProfileFormProps> = ({
  profile,
  onProfileChange,
  onSubmit,
  isLoading,
  error,
  hasLiveAqi,
  onGeneratePlan,
  isPlanLoading,
}) => {
  const quickCities = ['Delhi', 'Pune', 'Mumbai'];

  const handleChipClick = (city: string) => {
    onProfileChange((prev) => ({ ...prev, city }));
  };

  return (
    <section
      aria-labelledby="form-heading"
      className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
            <Users className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="form-heading" className="text-lg font-bold text-slate-900">
              Household Assessment & Live Context
            </h2>
            <p className="text-xs text-slate-500">
              Enter your city and living dynamics to calculate hyper-local smog vulnerability.
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 self-start sm:self-auto">
          Step 1: Input Parameters
        </span>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
          {/* 1. City Input */}
          <div className="space-y-2 lg:col-span-1">
            <label
              htmlFor="profile-city"
              className="text-xs font-semibold text-slate-800 flex items-center gap-1.5"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              Target City <span className="text-red-500" aria-hidden="true">*</span>
            </label>
            <input
              id="profile-city"
              type="text"
              required
              value={profile.city}
              onChange={(e) =>
                onProfileChange((prev) => ({ ...prev, city: e.target.value }))
              }
              placeholder="e.g., Delhi, Pune, Lahore"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition placeholder:text-slate-400 font-medium"
              aria-describedby="city-chips-desc"
            />
            {/* Helper Chips */}
            <div className="flex items-center gap-1.5 pt-0.5" id="city-chips-desc">
              <span className="text-[11px] text-slate-400 font-medium">Quick pick:</span>
              {quickCities.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleChipClick(c)}
                  className="text-[11px] font-semibold text-slate-600 hover:text-emerald-700 bg-slate-100 hover:bg-emerald-50 px-2 py-0.5 rounded border border-slate-200 transition cursor-pointer"
                  aria-label={`Select city ${c}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Household Type */}
          <div className="space-y-2">
            <label
              htmlFor="profile-household"
              className="text-xs font-semibold text-slate-800 flex items-center gap-1.5"
            >
              <Home className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
              Household Type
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
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 transition cursor-pointer font-medium"
            >
              <option value="solo">Solo Professional</option>
              <option value="family_with_kids">Family with Young Kids</option>
              <option value="elderly_care">Household with Elderly Care</option>
              <option value="community_group">Community / Shared Space</option>
            </select>
          </div>

          {/* 3. Commute Mode */}
          <div className="space-y-2">
            <label
              htmlFor="profile-commute"
              className="text-xs font-semibold text-slate-800 flex items-center gap-1.5"
            >
              <Wind className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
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
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 transition cursor-pointer font-medium"
            >
              <option value="car_petrol">Private Car (Petrol/Diesel)</option>
              <option value="two_wheeler">Two-Wheeler / Motorcycle</option>
              <option value="public_transit">Public Transit (Metro/Bus)</option>
              <option value="walk_cycle">Bicycle / Walking</option>
              <option value="work_from_home">Full Remote / Work From Home</option>
            </select>
          </div>

          {/* 4. Health Sensitivity */}
          <div className="space-y-2">
            <label
              htmlFor="profile-sensitivity"
              className="text-xs font-semibold text-slate-800 flex items-center gap-1.5"
            >
              <Activity className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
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
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 transition cursor-pointer font-medium"
            >
              <option value="standard">Standard Tolerance</option>
              <option value="asthma_respiratory">Asthma / Chronic Respiratory</option>
              <option value="cardiovascular">Cardiovascular Condition</option>
              <option value="pregnant_or_infant">Pregnancy or Infant Care</option>
            </select>
          </div>

          {/* 5. Home Air Setup */}
          <div className="space-y-2">
            <label
              htmlFor="profile-homesetup"
              className="text-xs font-semibold text-slate-800 flex items-center gap-1.5"
            >
              <Building2 className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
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
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 transition cursor-pointer font-medium"
            >
              <option value="basic_ventilation">Natural Ventilation Only</option>
              <option value="ac_no_purifier">AC / Heat Pump (No HEPA)</option>
              <option value="hepa_purifier">HEPA Air Purifier Operational</option>
              <option value="older_drafty_home">Older / High-Infiltration Building</option>
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-semibold rounded-xl transition shadow-sm cursor-pointer text-sm"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Fetching Live Air Quality...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>1. Fetch Live AQI</span>
              </>
            )}
          </button>

          {hasLiveAqi && (
            <button
              type="button"
              onClick={onGeneratePlan}
              disabled={isPlanLoading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold rounded-xl transition shadow-sm cursor-pointer text-sm"
            >
              {isPlanLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Generating via Gemini 3.8 Flash...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>2. Generate Action Plan (Gemini)</span>
                </>
              )}
            </button>
          )}
        </div>
      </form>

      {/* Visible Edge-Case Validation Alert */}
      {error && (
        <div
          role="alert"
          aria-live="assertive"
          className="p-4 bg-red-50 border-l-4 border-red-600 rounded-r-xl text-red-900 text-sm flex items-start gap-3 shadow-xs"
        >
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h3 className="font-bold text-red-950">Location or Input Error</h3>
            <p className="text-red-800 leading-relaxed">{error}</p>
          </div>
        </div>
      )}
    </section>
  );
};
