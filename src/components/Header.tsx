import React from 'react';
import { RefreshCw, Shield, Sparkles } from 'lucide-react';

interface HeaderProps {
  onReset: () => void;
  hasAssessment: boolean;
}

/**
 * Top brand header and reset control bar.
 * Provides accessible skip-to-content anchor and live AI engine status.
 */
export const Header: React.FC<HeaderProps> = ({ onReset, hasAssessment }) => {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-30 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-700/20">
              <Shield className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-slate-900">
                  SmogShield AI
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Live Telemetry
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                GenAI Urban Air Quality & Winter Smog Assistant
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <div
              className="flex items-center gap-2 text-xs font-medium text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-full"
              aria-label="Engine model"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              <span>Gemini 3.8 Flash</span>
            </div>

            {hasAssessment && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg shadow-xs transition cursor-pointer"
                aria-label="Reset current assessment and start a new evaluation"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>New Assessment</span>
              </button>
            )}
          </div>
        </div>
      </header>
    </>
  );
};
