import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Coins,
  Flame,
  Home,
  Leaf,
  Sparkles,
} from 'lucide-react';
import type { ActionCategory, ActionRecommendation, SmogActionPlanResponse } from '../types/smog';

interface ActionPlanTabsProps {
  plan: SmogActionPlanResponse;
  selectedActionIds: Set<string>;
  onToggleAction: (id: string) => void;
}

type TabFilter = ActionCategory | 'all';

interface TabItem {
  id: TabFilter;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const TABS: TabItem[] = [
  { id: 'daily_routine', label: 'Daily Routines', icon: Clock },
  { id: 'indoor_hack', label: 'Indoor Hacks', icon: Home },
  { id: 'sustainable_swap', label: 'Sustainable Swaps', icon: Leaf },
  { id: 'all', label: 'All Actions', icon: Sparkles },
];

export const ActionPlanTabs: React.FC<ActionPlanTabsProps> = ({
  plan,
  selectedActionIds,
  onToggleAction,
}) => {
  const [activeTab, setActiveTab] = useState<TabFilter>('daily_routine');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex = index;
    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    } else {
      return;
    }
    e.preventDefault();
    const target = TABS[nextIndex];
    if (target) {
      setActiveTab(target.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const filteredRecommendations =
    activeTab === 'all'
      ? plan.recommendations
      : plan.recommendations.filter((item) => item.category === activeTab);

  return (
    <section
      id="section-actions"
      aria-labelledby="plan-section-heading"
      className="bg-[#1A1D1B] light:bg-white border border-[#2A2E2B] light:border-[#DDE3E0] rounded-[24px] p-6 shadow-sm space-y-6"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#2A2E2B] light:border-[#DDE3E0] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#99D977]" aria-hidden="true" />
            <h2 id="plan-section-heading" className="text-xl font-bold text-white light:text-[#121614]">
              Targeted Smog Mitigation Plan
            </h2>
          </div>
          <p className="text-xs text-[#9FA6A1] light:text-[#58615C] mt-0.5">
            Prescribed by {plan.modelUsed} • Personalized to home ventilation and commute vulnerability
          </p>
        </div>

        <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#0B0D0C] light:bg-[#F3F5F4] text-[#99D977] light:text-emerald-800 border border-[#2A2E2B] light:border-[#DDE3E0] self-start sm:self-auto">
          9 Precision Interventions
        </span>
      </div>

      {/* Narrative & Inversion Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-[#0B0D0C] light:bg-[#F3F5F4] border border-[#2A2E2B] light:border-[#DDE3E0] space-y-1">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#9FA6A1] light:text-[#58615C]">
            Clinical Assessment Summary
          </span>
          <p className="text-xs text-white light:text-[#121614] leading-relaxed font-medium">
            {plan.summary}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-[#0B0D0C] light:bg-[#F3F5F4] border border-[#2A2E2B] light:border-[#DDE3E0] space-y-1">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#7A3E9D] light:text-purple-700 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
            Atmospheric Inversion Dynamics
          </span>
          <p className="text-xs text-white light:text-[#121614] leading-relaxed font-medium">
            {plan.smogRiskReason}
          </p>
        </div>
      </div>

      {/* Accessible WAI-ARIA Tablist */}
      <div
        role="tablist"
        aria-label="Mitigation action categories"
        className="flex items-center gap-2 border-b border-[#2A2E2B] light:border-[#DDE3E0] pb-2 overflow-x-auto"
      >
        {TABS.map((tab, idx) => {
          const isSelected = activeTab === tab.id;
          const Icon = tab.icon;
          const count =
            tab.id === 'all'
              ? plan.recommendations.length
              : plan.recommendations.filter((r) => r.category === tab.id).length;

          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isSelected}
              aria-controls={`tabpanel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                isSelected
                  ? 'bg-[#99D977] text-[#0B0D0C] shadow-sm'
                  : 'bg-[#0B0D0C] light:bg-[#F3F5F4] text-[#9FA6A1] light:text-[#58615C] hover:text-white light:hover:text-[#121614] border border-[#2A2E2B] light:border-[#DDE3E0]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-black ${
                  isSelected
                    ? 'bg-[#0B0D0C] text-[#99D977]'
                    : 'bg-[#2A2E2B] light:bg-[#DDE3E0] text-white light:text-[#121614]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 2-Column Nixtio Bento Action Grid */}
      <div
        role="tabpanel"
        id={`tabpanel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        tabIndex={0}
        className="focus:outline-none"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredRecommendations.map((item: ActionRecommendation) => {
            const isChecked = selectedActionIds.has(item.id);

            // Radial progress math for PM2.5 (r=16, circ=100.53)
            const r = 16;
            const circ = 2 * Math.PI * r;
            const pmOffset = circ - (Math.min(60, item.estimatedPm25ReductionPct) / 60) * circ;
            const co2Offset =
              circ - (Math.min(15, item.estimatedCo2SavedKgPerDay) / 15) * circ;

            return (
              <div
                key={item.id}
                className={`rounded-[24px] border p-5 transition-all flex flex-col justify-between space-y-4 ${
                  isChecked
                    ? 'bg-[#1F2420] light:bg-emerald-50/40 border-[#99D977] light:border-emerald-500 shadow-md ring-1 ring-[#99D977]/30'
                    : 'bg-[#0B0D0C] light:bg-[#F3F5F4] border-[#2A2E2B] light:border-[#DDE3E0] hover:border-[#3D423E]'
                }`}
              >
                {/* Header: Title + Checkbox */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <label
                      htmlFor={`action-check-${item.id}`}
                      className="text-sm font-extrabold text-white light:text-[#121614] leading-snug cursor-pointer flex-1"
                    >
                      {item.title}
                    </label>

                    <input
                      type="checkbox"
                      id={`action-check-${item.id}`}
                      checked={isChecked}
                      onChange={() => onToggleAction(item.id)}
                      className="w-5 h-5 text-[#99D977] rounded bg-[#0B0D0C] border-[#2A2E2B] focus:ring-[#99D977] cursor-pointer mt-0.5 accent-[#99D977]"
                      aria-label={`Include "${item.title}" in direct impact simulation`}
                    />
                  </div>

                  {/* Metadata Badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#1A1D1B] light:bg-white text-[#9FA6A1] light:text-[#58615C] border border-[#2A2E2B] light:border-[#DDE3E0] flex items-center gap-1">
                      <Coins className="w-3 h-3 text-[#58615C]" aria-hidden="true" />
                      Cost: <span className="capitalize text-white light:text-[#121614]">{item.costTier}</span>
                    </span>
                    <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#1A1D1B] light:bg-white text-[#9FA6A1] light:text-[#58615C] border border-[#2A2E2B] light:border-[#DDE3E0] flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#58615C]" aria-hidden="true" />
                      <span className="capitalize text-white light:text-[#121614]">{item.timeOfDay.replace('_', ' ')}</span>
                    </span>
                  </div>

                  {/* Concrete Step */}
                  <p className="text-xs text-[#9FA6A1] light:text-[#58615C] leading-relaxed font-medium">
                    {item.actionStep}
                  </p>
                </div>

                {/* Two Radial Ring Gauges + Direct Impact Box */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-6 p-3 rounded-2xl bg-[#141715] light:bg-white border border-[#2A2E2B] light:border-[#DDE3E0]">
                    {/* Radial Ring 1: PM2.5 */}
                    <div className="flex items-center gap-2.5">
                      <svg width="42" height="42" className="-rotate-90" aria-hidden="true">
                        <circle
                          cx="21"
                          cy="21"
                          r={r}
                          fill="none"
                          stroke="#2A2E2B"
                          strokeWidth="3.5"
                        />
                        <circle
                          cx="21"
                          cy="21"
                          r={r}
                          fill="none"
                          stroke="#99D977"
                          strokeWidth="3.5"
                          strokeDasharray={circ}
                          strokeDashoffset={pmOffset}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div>
                        <span className="text-[10px] font-mono uppercase text-[#58615C] block leading-none">
                          Inhalation Cut
                        </span>
                        <strong className="text-xs font-black text-[#99D977]">
                          -{item.estimatedPm25ReductionPct}%
                        </strong>
                      </div>
                    </div>

                    {/* Radial Ring 2: CO2 */}
                    <div className="flex items-center gap-2.5">
                      <svg width="42" height="42" className="-rotate-90" aria-hidden="true">
                        <circle
                          cx="21"
                          cy="21"
                          r={r}
                          fill="none"
                          stroke="#2A2E2B"
                          strokeWidth="3.5"
                        />
                        <circle
                          cx="21"
                          cy="21"
                          r={r}
                          fill="none"
                          stroke="#7A3E9D"
                          strokeWidth="3.5"
                          strokeDasharray={circ}
                          strokeDashoffset={co2Offset}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div>
                        <span className="text-[10px] font-mono uppercase text-[#58615C] block leading-none">
                          CO₂ Mitigated
                        </span>
                        <strong className="text-xs font-black text-white light:text-[#121614]">
                          {item.estimatedCo2SavedKgPerDay} kg/d
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Direct Impact — Why This Works Box */}
                  <div className="p-3.5 rounded-2xl bg-[#141715] light:bg-white border border-[#2A2E2B] light:border-[#DDE3E0] space-y-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#99D977] light:text-emerald-800 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Direct Impact — Clinical Rationale
                    </span>
                    <p className="text-xs text-[#9FA6A1] light:text-[#58615C] leading-relaxed italic">
                      "{item.directImpactExplanation}"
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
