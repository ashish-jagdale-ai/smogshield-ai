import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Cpu,
  Sparkles,
  Users,
} from 'lucide-react';
import type { LiveAirQualityData, SmogActionPlanResponse } from '../types/smog';

interface GenAiInspectorProps {
  plan: SmogActionPlanResponse;
  liveAqi: LiveAirQualityData;
}

export const GenAiInspector: React.FC<GenAiInspectorProps> = ({ plan, liveAqi }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(plan, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="section-inspector" aria-labelledby="inspector-heading" className="space-y-6">
      {/* Community Action Multiplier Card */}
      {plan.communityTip && (
        <div className="p-5 rounded-[24px] bg-[#1A1D1B] light:bg-white border border-[#2A2E2B] light:border-[#DDE3E0] shadow-xs flex items-start gap-4">
          <div className="p-2.5 rounded-2xl bg-[#99D977] text-[#0B0D0C] shrink-0 mt-0.5">
            <Users className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#99D977] light:text-emerald-800">
                Community Action Multiplier
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#0B0D0C] light:bg-[#F3F5F4] text-[#9FA6A1] light:text-[#58615C]">
                Neighborhood Scale
              </span>
            </div>
            <p className="text-sm font-bold text-white light:text-[#121614] leading-relaxed">
              {plan.communityTip}
            </p>
            <p className="text-xs text-[#9FA6A1] light:text-[#58615C]">
              Coordinated neighborhood shift schedules mitigate severe street-level aerosol peaks.
            </p>
          </div>
        </div>
      )}

      {/* Accessible Collapsible GenAI Inspector Drawer */}
      <div className="bg-[#1A1D1B] light:bg-white border border-[#2A2E2B] light:border-[#DDE3E0] rounded-[24px] shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls="genai-inspector-panel"
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#202522] light:hover:bg-[#F3F5F4] transition cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#0B0D0C] light:bg-[#F3F5F4] text-[#99D977] light:text-emerald-800">
              <Code2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 id="inspector-heading" className="text-sm font-bold text-white light:text-[#121614]">
                Inspect GenAI Prompt Context & Live JSON
              </h3>
              <p className="text-xs text-[#9FA6A1] light:text-[#58615C]">
                Review strict Zod-grounded payload sent to {plan.modelUsed} and runtime response
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-[#9FA6A1] light:text-[#58615C]">
            <span className="hidden sm:inline font-mono">Engine: {plan.modelUsed}</span>
            {isOpen ? (
              <ChevronUp className="w-4 h-4 text-[#9FA6A1]" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#9FA6A1]" aria-hidden="true" />
            )}
          </div>
        </button>

        {isOpen && (
          <div
            id="genai-inspector-panel"
            className="p-6 border-t border-[#2A2E2B] light:border-[#DDE3E0] bg-[#0B0D0C] light:bg-[#F3F5F4] space-y-5"
          >
            {/* Meta Tags & Copy Button */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
              <span className="flex items-center gap-1.5 bg-[#1A1D1B] light:bg-white border border-[#2A2E2B] light:border-[#DDE3E0] px-3 py-1.5 rounded-full text-[#9FA6A1] light:text-[#58615C]">
                <Cpu className="w-3.5 h-3.5 text-[#99D977]" aria-hidden="true" />
                Model: <strong className="text-white light:text-[#121614] font-mono">{plan.modelUsed}</strong>
              </span>
              <span className="flex items-center gap-1.5 bg-[#1A1D1B] light:bg-white border border-[#2A2E2B] light:border-[#DDE3E0] px-3 py-1.5 rounded-full text-[#9FA6A1] light:text-[#58615C]">
                <Sparkles className="w-3.5 h-3.5 text-[#99D977]" aria-hidden="true" />
                Generated:{' '}
                <time dateTime={plan.generatedAt}>
                  {new Date(plan.generatedAt).toLocaleTimeString()}
                </time>
              </span>
              <button
                type="button"
                onClick={handleCopyJson}
                className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 bg-[#1A1D1B] hover:bg-[#2A2E2B] light:bg-white light:hover:bg-slate-100 border border-[#2A2E2B] light:border-[#DDE3E0] rounded-full text-white light:text-[#121614] transition cursor-pointer"
                aria-label="Copy JSON to clipboard"
              >
                <Copy className="w-3.5 h-3.5 text-[#9FA6A1]" aria-hidden="true" />
                <span>{copied ? 'Copied JSON!' : 'Copy Plan JSON'}</span>
              </button>
            </div>

            {/* Structured Grounding Context */}
            <div className="space-y-1.5">
              <label
                htmlFor="prompt-preview-block"
                className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#9FA6A1] light:text-[#58615C] block"
              >
                Structured Grounding Context Transmitted to Gemini
              </label>
              <textarea
                id="prompt-preview-block"
                readOnly
                rows={2}
                value={plan.promptPreview}
                className="w-full bg-[#1A1D1B] light:bg-white border border-[#2A2E2B] light:border-[#DDE3E0] rounded-xl p-3 text-xs font-mono text-white light:text-[#121614] resize-none focus:outline-none"
              />
            </div>

            {/* Side-by-side telemetry snapshot and plan response */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#9FA6A1] light:text-[#58615C] block">
                  Grounding Telemetry ({liveAqi.city})
                </span>
                <pre
                  tabIndex={0}
                  className="bg-[#141715] text-[#9FA6A1] p-4 rounded-2xl text-[11px] font-mono overflow-auto max-h-72 border border-[#2A2E2B]"
                  aria-label="Telemetry Snapshot JSON"
                >
                  {JSON.stringify(liveAqi, null, 2)}
                </pre>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#9FA6A1] light:text-[#58615C] block">
                  Action Plan Response (Zod-Validated)
                </span>
                <pre
                  tabIndex={0}
                  className="bg-[#141715] text-[#9FA6A1] p-4 rounded-2xl text-[11px] font-mono overflow-auto max-h-72 border border-[#2A2E2B]"
                  aria-label="Plan Response JSON"
                >
                  {JSON.stringify(plan, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
