/**
 * src/components/ChatPanel.jsx
 * The full left-side chat panel containing the message history and input box.
 */

import React, { useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage.jsx';
import ChatInput from './ChatInput.jsx';

export default function ChatPanel({ messages, isLoading, onSend }) {
  const bottomRef = useRef(null);

  // Auto-scroll to newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="glass-card flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-white/[0.05]">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-base">
          🤖
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Layout Agent</h2>
          <p className="text-[11px] text-slate-500">GPT-4o powered design assistant</p>
        </div>
        {/* Status indicator */}
        <div className="ml-auto flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full ${
              isLoading ? 'bg-amber-400 animate-pulse-soft' : 'bg-emerald-400'
            }`}
          />
          <span className="text-[11px] text-slate-500">
            {isLoading ? 'Thinking…' : 'Ready'}
          </span>
        </div>
      </div>

      {/* Message list */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex gap-3 animate-fade-in">
            <div className="w-8 h-8 rounded-full bg-surface-600 flex items-center justify-center text-sm">
              🤖
            </div>
            <div className="bg-surface-600/70 border border-white/[0.05] rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1.5 items-center">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="w-2 h-2 bg-brand-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="px-4 pb-4 pt-2 border-t border-white/[0.05]">
        <ChatInput onSend={onSend} isLoading={isLoading} />
      </div>
    </div>
  );
}
