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
    <section aria-labelledby="inspector-heading" className="space-y-6">
      {/* Community Action Multiplier Card */}
      {plan.communityTip && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-slate-50 border border-emerald-200/80 shadow-xs flex items-start gap-3.5">
          <div className="p-2 rounded-xl bg-emerald-600 text-white flex-shrink-0 mt-0.5">
            <Users className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Community Action Multiplier
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                Neighborhood Scale
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-900 leading-relaxed">
              {plan.communityTip}
            </p>
            <p className="text-xs text-slate-500">
              Coordinated neighborhood timing drastically cuts municipal micro-hotspots.
            </p>
          </div>
        </div>
      )}

      {/* Accessible Collapsible GenAI Inspector Accordion */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls="genai-inspector-panel"
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/80 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Code2 className="w-5 h-5 text-indigo-600" aria-hidden="true" />
            <div>
              <h3 id="inspector-heading" className="text-sm font-bold text-slate-900">
                Inspect GenAI Prompt Context & Live JSON
              </h3>
              <p className="text-xs text-slate-500">
                Review verified context sent to Gemini and parsed runtime response
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="hidden sm:inline">Engine: {plan.modelUsed}</span>
            {isOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-400" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
            )}
          </div>
        </button>

        {isOpen && (
          <div
            id="genai-inspector-panel"
            className="p-6 border-t border-slate-100 bg-slate-50/50 space-y-5"
          >
            {/* Meta tags */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs">
                <Cpu className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                Model: <strong className="text-slate-900">{plan.modelUsed}</strong>
              </span>
              <span className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                Generated:{' '}
                <time dateTime={plan.generatedAt}>
                  {new Date(plan.generatedAt).toLocaleTimeString()}
                </time>
              </span>
              <button
                type="button"
                onClick={handleCopyJson}
                className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 transition cursor-pointer"
                aria-label="Copy JSON to clipboard"
              >
                <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>{copied ? 'Copied JSON!' : 'Copy Plan JSON'}</span>
              </button>
            </div>

            {/* Prompt preview string */}
            <div className="space-y-1.5">
              <label
                htmlFor="prompt-preview-block"
                className="text-xs font-bold uppercase tracking-wider text-slate-600 block"
              >
                Structured Grounding Context Transmitted to Gemini
              </label>
              <textarea
                id="prompt-preview-block"
                readOnly
                rows={2}
                value={plan.promptPreview}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-700 resize-none focus:outline-none"
              />
            </div>

            {/* Live AQI & Plan JSON Grids */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                  Grounding Snapshot ({liveAqi.city})
                </span>
                <pre
                  tabIndex={0}
                  className="bg-slate-900 text-slate-200 p-4 rounded-xl text-[11px] font-mono overflow-auto max-h-72 border border-slate-800"
                  aria-label="Telemetry Snapshot JSON"
                >
                  {JSON.stringify(liveAqi, null, 2)}
                </pre>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                  Structured Action Plan Response (Zod-Validated)
                </span>
                <pre
                  tabIndex={0}
                  className="bg-slate-900 text-slate-200 p-4 rounded-xl text-[11px] font-mono overflow-auto max-h-72 border border-slate-800"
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
