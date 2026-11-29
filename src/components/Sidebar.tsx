import React from 'react';
import {
  Activity,
  BarChart3,
  Calculator,
  Clock,
  Code2,
  Home,
  Leaf,
  RefreshCw,
  Sliders,
  Wind,
} from 'lucide-react';
import type { LiveAirQualityData } from '../types/smog';

interface SidebarProps {
  liveAqi: LiveAirQualityData | null;
  onReset: () => void;
  activeSection?: string;
}

/**
 * Minimalist dark Nixtio-inspired navigation sidebar.
 * Displays brand identity, quick status telemetry card, and navigation links.
 */
export const Sidebar: React.FC<SidebarProps> = ({ liveAqi, onReset }) => {
  return (
    <aside
      aria-label="Navigation sidebar"
      className="w-full lg:w-[232px] bg-[#141715] light:bg-white border-r border-[#2A2E2B] light:border-[#DDE3E0] p-4 flex flex-col justify-between shrink-0"
    >
      <div className="space-y-6">
        {/* Brand header */}
        <div className="flex items-center gap-2.5 px-2 py-1">
          <div className="w-9 h-9 rounded-xl bg-[#99D977] text-[#0B0D0C] flex items-center justify-center font-bold shadow-md shadow-[#99D977]/10">
            <Wind className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
          </div>
          <div>
            <span className="text-base font-extrabold tracking-tight text-white light:text-[#121614] block leading-none">
              SmogShield
            </span>
            <span className="text-[10px] font-mono tracking-wider uppercase text-[#9FA6A1] light:text-[#58615C]">
              AI Air Intelligence
            </span>
          </div>
        </div>

        {/* Primary View Pill */}
        <div className="px-1">
          <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-[#99D977] text-[#0B0D0C] text-xs font-bold shadow-sm">
            <Activity className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
            <span>Air Dashboard</span>
          </div>
        </div>

        {/* Navigation Sections */}
        <nav aria-label="Dashboard sections" className="space-y-4 px-1 text-xs">
          {/* Assessment Group */}
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-[#58615C] px-2 block">
              Assessment
            </span>
            <a
              href="#section-profile"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#9FA6A1] hover:text-white light:text-[#58615C] light:hover:text-[#121614] hover:bg-[#1A1D1B] light:hover:bg-[#F3F5F4] transition font-medium"
            >
              <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Profile Setup</span>
            </a>
            <a
              href="#section-telemetry"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#9FA6A1] hover:text-white light:text-[#58615C] light:hover:text-[#121614] hover:bg-[#1A1D1B] light:hover:bg-[#F3F5F4] transition font-medium"
            >
              <Activity className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Live Telemetry</span>
            </a>
            <a
              href="#section-forecast"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#9FA6A1] hover:text-white light:text-[#58615C] light:hover:text-[#121614] hover:bg-[#1A1D1B] light:hover:bg-[#F3F5F4] transition font-medium"
            >
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>24h Forecast</span>
            </a>
          </div>

          {/* Mitigation Group */}
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-[#58615C] px-2 block">
              Mitigation
            </span>
            <a
              href="#section-actions"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#9FA6A1] hover:text-white light:text-[#58615C] light:hover:text-[#121614] hover:bg-[#1A1D1B] light:hover:bg-[#F3F5F4] transition font-medium"
            >
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Daily Routines</span>
            </a>
            <a
              href="#section-actions"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#9FA6A1] hover:text-white light:text-[#58615C] light:hover:text-[#121614] hover:bg-[#1A1D1B] light:hover:bg-[#F3F5F4] transition font-medium"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Indoor Hacks</span>
            </a>
            <a
              href="#section-actions"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#9FA6A1] hover:text-white light:text-[#58615C] light:hover:text-[#121614] hover:bg-[#1A1D1B] light:hover:bg-[#F3F5F4] transition font-medium"
            >
              <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sustainable Swaps</span>
            </a>
          </div>

          {/* Transparency Group */}
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-[#58615C] px-2 block">
              Transparency
            </span>
            <a
              href="#section-simulator"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#9FA6A1] hover:text-white light:text-[#58615C] light:hover:text-[#121614] hover:bg-[#1A1D1B] light:hover:bg-[#F3F5F4] transition font-medium"
            >
              <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Impact Simulator</span>
            </a>
            <a
              href="#section-inspector"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#9FA6A1] hover:text-white light:text-[#58615C] light:hover:text-[#121614] hover:bg-[#1A1D1B] light:hover:bg-[#F3F5F4] transition font-medium"
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>GenAI Inspector</span>
            </a>
          </div>
        </nav>
      </div>

      {/* Bottom status card */}
      <div className="pt-4 mt-4 border-t border-[#2A2E2B] light:border-[#DDE3E0]">
        {liveAqi ? (
          <div className="p-3 rounded-2xl bg-[#1A1D1B] light:bg-[#F3F5F4] border border-[#2A2E2B] light:border-[#DDE3E0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-white light:text-[#121614] truncate">
                {liveAqi.city}
              </span>
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#99D977] text-[#0B0D0C]">
                AQI {liveAqi.currentAqi}
              </span>
            </div>
            <div className="text-[10px] text-[#9FA6A1] light:text-[#58615C] flex items-center justify-between">
              <span>Safe 3h avg:</span>
              <strong className="text-white light:text-[#121614]">{liveAqi.safestWindow.avgPm25} µg</strong>
            </div>
            <button
              type="button"
              onClick={onReset}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-[11px] font-bold bg-[#2A2E2B] hover:bg-[#343935] light:bg-white light:hover:bg-slate-100 text-white light:text-[#121614] border border-[#343935] light:border-[#DDE3E0] transition cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span>New Assessment</span>
            </button>
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-[#1A1D1B] light:bg-[#F3F5F4] text-center text-[11px] text-[#9FA6A1] light:text-[#58615C]">
            Ready for assessment input
          </div>
        )}
      </div>
    </aside>
  );
};
