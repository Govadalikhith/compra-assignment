/**
 * src/components/ChatMessage.jsx
 * Renders a single chat bubble (user or assistant).
 */

import React from 'react';

/** Format a Date object as HH:MM */
function formatTime(date) {
  return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  const isError = message.isError;

  return (
    <div
      className={`flex gap-3 animate-slide-up ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
          ${isUser ? 'bg-brand-600 text-white' : isError ? 'bg-rose-600 text-white' : 'bg-surface-600 text-brand-400'}`}
      >
        {isUser ? 'U' : isError ? '!' : '🤖'}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[78%] flex flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`}
      >
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap
            ${isUser
              ? 'bg-brand-600 text-white rounded-tr-sm'
              : isError
              ? 'bg-rose-900/40 border border-rose-500/30 text-rose-300 rounded-tl-sm'
              : 'bg-surface-600/70 border border-white/[0.05] text-slate-200 rounded-tl-sm'
            }`}
        >
          {message.content}
          {message.warning && (
            <p className="mt-2 text-xs text-amber-400 border-t border-amber-500/20 pt-2">
              ⚠️ {message.warning}
            </p>
          )}
        </div>
        <span className="text-[10px] text-slate-600 px-1">
          {formatTime(message.timestamp)}
        </span>
      </div>
    </div>
  );
}
