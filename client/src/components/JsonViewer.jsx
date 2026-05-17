/**
 * src/components/JsonViewer.jsx
 * Displays the layout JSON with syntax highlighting.
 * Updates instantly whenever the layout changes.
 */

import React, { useMemo, useState } from 'react';
import { syntaxHighlightJSON } from '../utils/layoutHelpers.js';

export default function JsonViewer({ layout }) {
  const [copied, setCopied] = useState(false);

  // Only recompute HTML when layout actually changes
  const highlighted = useMemo(
    () => syntaxHighlightJSON(layout),
    [layout]
  );

  function copyToClipboard() {
    navigator.clipboard.writeText(JSON.stringify(layout, null, 2)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="glass-card flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.05] flex-shrink-0">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Layout JSON</h2>
          <p className="text-[11px] text-slate-500">
            {Object.keys(layout?.nodes ?? {}).length} nodes · live update
          </p>
        </div>
        <button
          id="copy-json-btn"
          onClick={copyToClipboard}
          className="text-[11px] flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg
                     bg-surface-600/60 border border-white/[0.07] text-slate-400
                     hover:text-slate-200 hover:border-brand-500/40 transition-all duration-200"
        >
          {copied ? (
            <>
              <svg className="w-3 h-3 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy JSON
            </>
          )}
        </button>
      </div>

      {/* JSON content */}
      <div className="flex-1 overflow-y-auto p-4">
        <pre
          className="json-viewer text-[11px] leading-relaxed font-mono"
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
      </div>
    </div>
  );
}
