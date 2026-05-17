/**
 * src/App.jsx
 * Root component – assembles the full Layout Agent UI:
 *   Left panel  → Chat interface
 *   Right panel → Wireframe preview (top) + JSON viewer (bottom)
 */

import React, { useState, useCallback } from 'react';
import Header from './components/Header.jsx';
import ChatPanel from './components/ChatPanel.jsx';
import WireframePreview from './components/WireframePreview.jsx';
import JsonViewer from './components/JsonViewer.jsx';
import { useChat } from './hooks/useChat.js';
import sampleLayout from './data/sampleLayout.js';

export default function App() {
  // The layout JSON is the single source of truth; it flows downward.
  const [layout, setLayout] = useState(sampleLayout);

  // Handle layout updates coming from the AI or from the header controls.
  const handleLayoutUpdate = useCallback((newLayout) => {
    setLayout(newLayout);
  }, []);

  // Reset to the original sample
  const handleReset = useCallback(() => {
    setLayout(sampleLayout);
  }, []);

  // Initialise the chat hook; it will call handleLayoutUpdate when AI responds.
  const { messages, isLoading, sendMessage } = useChat(
    sampleLayout,
    handleLayoutUpdate
  );

  // Wrap sendMessage so the hook always gets the latest layout
  const handleSend = useCallback(
    (text) => {
      sendMessage(text, layout);
    },
    [sendMessage, layout]
  );

  return (
    <div className="flex flex-col h-screen bg-surface-900 overflow-hidden">
      {/* Top navigation bar */}
      <Header
        layout={layout}
        onLayoutChange={handleLayoutUpdate}
        onReset={handleReset}
      />

      {/* Main content area */}
      <main className="flex-1 flex overflow-hidden p-3 gap-3">
        {/* ── Left: Chat ─────────────────────────────────────────────── */}
        <div className="w-[380px] flex-shrink-0 flex flex-col overflow-hidden">
          <ChatPanel
            messages={messages}
            isLoading={isLoading}
            onSend={handleSend}
          />
        </div>

        {/* ── Right: Preview + JSON Viewer ───────────────────────────── */}
        <div className="flex-1 flex flex-col gap-3 overflow-hidden min-w-0">
          {/* Wireframe preview – takes 55% of vertical space */}
          <div className="flex-[55] overflow-hidden min-h-0">
            <WireframePreview layout={layout} />
          </div>

          {/* JSON viewer – takes remaining 45% */}
          <div className="flex-[45] overflow-hidden min-h-0">
            <JsonViewer layout={layout} />
          </div>
        </div>
      </main>
    </div>
  );
}
