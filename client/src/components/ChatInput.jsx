/**
 * src/components/ChatInput.jsx
 * The text input + send button at the bottom of the chat panel.
 * Supports Enter to send and Shift+Enter for newlines.
 */

import React, { useState, useRef, useEffect } from 'react';

// Suggested prompts shown as chips
const SUGGESTIONS = [
  'Convert this design to 9:16',
  'Make the headline smaller',
  'Move the offer badge higher',
  'Move the headline to the top',
  'Convert to 16:9',
];

export default function ChatInput({ onSend, isLoading }) {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  // Auto-resize the textarea as text grows
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';
  }, [text]);

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  function submit() {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setText('');
  }

  function handleSuggestion(s) {
    if (isLoading) return;
    onSend(s);
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => handleSuggestion(s)}
            disabled={isLoading}
            className="text-[11px] px-2.5 py-1 rounded-full bg-surface-600/60 border border-white/[0.07]
                       text-slate-400 hover:text-slate-200 hover:border-brand-500/40 hover:bg-brand-900/30
                       transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input row */}
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          id="chat-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Describe a layout change… (Enter to send)"
          disabled={isLoading}
          className="input-base resize-none leading-relaxed min-h-[44px] max-h-[120px] overflow-y-auto"
        />
        <button
          id="chat-send-btn"
          onClick={submit}
          disabled={isLoading || !text.trim()}
          className="btn-primary flex-shrink-0 h-11 w-11 !px-0 !py-0 justify-center"
          aria-label="Send message"
        >
          {isLoading ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
