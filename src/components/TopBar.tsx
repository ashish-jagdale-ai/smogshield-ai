import React from 'react';
import { Moon, Sparkles, Sun } from 'lucide-react';

interface TopBarProps {
  city: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

/**
 * Top contextual breadcrumbs bar and interactive theme switch (Dark default / Light persisted).
 */
export const TopBar: React.FC<TopBarProps> = ({ city, theme, onToggleTheme }) => {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <header className="border-b border-[#2A2E2B] light:border-[#DDE3E0] bg-[#141715]/80 light:bg-white/80 backdrop-blur-md sticky top-0 z-20 px-4 sm:px-6 py-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumbs" className="text-xs font-medium text-[#9FA6A1] light:text-[#58615C]">
            <ol className="flex items-center gap-1.5 flex-wrap">
              <li>
                <span className="hover:text-white light:hover:text-[#121614]">Overview</span>
              </li>
              <li aria-hidden="true" className="text-[#58615C]">/</li>
              <li>
                <span className="hover:text-white light:hover:text-[#121614]">Urban Air Quality</span>
              </li>
              <li aria-hidden="true" className="text-[#58615C]">/</li>
              <li aria-current="page" className="font-bold text-white light:text-[#121614]">
                {city ? city : 'Setup Assessment'}
              </li>
            </ol>
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-3 self-end sm:self-auto">
            {/* Live Model Badge */}
            <div
              className="flex items-center gap-2 text-xs font-semibold text-white light:text-[#121614] bg-[#1A1D1B] light:bg-[#F3F5F4] border border-[#2A2E2B] light:border-[#DDE3E0] px-3 py-1.5 rounded-full"
              aria-label="Engine status"
            >
              <span className="w-2 h-2 rounded-full bg-[#99D977] animate-pulse" aria-hidden="true"></span>
              <Sparkles className="w-3.5 h-3.5 text-[#99D977]" aria-hidden="true" />
              <span>Gemini 3.8 Flash • Active</span>
            </div>

            {/* Light / Dark Mode Pill Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-pressed={theme === 'light'}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#1A1D1B] hover:bg-[#2A2E2B] light:bg-[#F3F5F4] light:hover:bg-[#E4ECE7] text-white light:text-[#121614] border border-[#2A2E2B] light:border-[#DDE3E0] transition cursor-pointer"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#99D977]" aria-hidden="true" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>
    </>
  );
};
