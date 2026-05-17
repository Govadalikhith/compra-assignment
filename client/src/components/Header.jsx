/**
 * src/components/Header.jsx
 * Top navigation bar with branding, aspect-ratio switcher, and reset button.
 */

import React from 'react';
import { ASPECT_RATIOS, resizeArtboard } from '../utils/layoutHelpers.js';

export default function Header({ layout, onLayoutChange, onReset }) {
  const currentRatio = getRatioLabel(layout?.artboard);

  function handleRatioChange(ratio) {
    if (!layout) return;
    const { width, height } = ASPECT_RATIOS[ratio];
    onLayoutChange(resizeArtboard(layout, width, height));
  }

  return (
    <header className="flex items-center justify-between px-6 py-3 border-b border-white/[0.05] bg-surface-900/80 backdrop-blur-md flex-shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-sm font-bold">
          ⚡
        </div>
        <div>
          <span className="text-sm font-bold text-slate-100">Layout Agent</span>
          <span className="ml-2 text-[10px] text-slate-500 hidden sm:inline">AI-Powered Design Assistant</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {/* Aspect ratio buttons */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-700/60 border border-white/[0.05]">
          {Object.keys(ASPECT_RATIOS).map((ratio) => (
            <button
              key={ratio}
              id={`ratio-${ratio.replace(':', '-')}`}
              onClick={() => handleRatioChange(ratio)}
              className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-all duration-200
                ${currentRatio === ratio
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
            >
              {ratio}
            </button>
          ))}
        </div>

        {/* Reset button */}
        <button
          id="reset-layout-btn"
          onClick={onReset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-medium
                     bg-surface-700/60 border border-white/[0.05] text-slate-400
                     hover:text-slate-200 hover:border-rose-500/30 hover:bg-rose-900/20
                     transition-all duration-200"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Reset
        </button>
      </div>
    </header>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getRatioLabel(artboard) {
  if (!artboard) return '1:1';
  const { width, height } = artboard;
  if (width === height) return '1:1';
  if (width === 1920 && height === 1080) return '16:9';
  if (width === 1080 && height === 1920) return '9:16';
  if (width === 1080 && height === 1350) return '4:5';
  return '1:1';
}
