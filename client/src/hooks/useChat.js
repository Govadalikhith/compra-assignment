/**
 * src/hooks/useChat.js
 * Custom hook that manages:
 *   - Chat history (messages array)
 *   - Loading state
 *   - Error state
 *   - Sending a message to the backend
 *   - Receiving & propagating the updated layout
 */

import { useState, useCallback } from 'react';
import { sendChatMessage } from '../utils/api.js';

/**
 * @param {object}   initialLayout  - The starting layout JSON.
 * @param {function} onLayoutUpdate - Callback invoked with the new layout.
 * @returns {{ messages, isLoading, error, sendMessage, clearError }}
 */
export function useChat(initialLayout, onLayoutUpdate) {
  // Array of { id, role: 'user'|'assistant', content: string, timestamp: Date }
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        "👋 Hi! I'm your Layout Agent. Tell me how to modify the design – for example:\n" +
        '• "Convert this design to 9:16"\n' +
        '• "Make the headline smaller"\n' +
        '• "Move the offer badge higher"\n' +
        '• "Keep the product large and move it to the bottom"',
      timestamp: new Date(),
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // currentLayout is tracked inside the hook via a ref-like approach:
  // we pass it as a parameter to sendMessage so it is always fresh.
  const sendMessage = useCallback(
    async (text, currentLayout) => {
      if (!text.trim() || isLoading) return;

      const userMsg = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: text.trim(),
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);
      setError(null);

      try {
        // Build history in the format the backend expects
        const history = messages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const data = await sendChatMessage(text.trim(), currentLayout, history);

        const assistantMsg = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: data.explanation,
          timestamp: new Date(),
          warning: data.warning ?? null,
        };

        setMessages((prev) => [...prev, assistantMsg]);

        // Propagate updated layout to parent
        if (data.updatedLayout) {
          onLayoutUpdate(data.updatedLayout);
        }
      } catch (err) {
        const detail =
          err?.response?.data?.detail ||
          err?.response?.data?.error ||
          err?.message ||
          'Unknown error';

        setError(detail);

        const errorMsg = {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: `⚠️ Error: ${detail}`,
          timestamp: new Date(),
          isError: true,
        };

        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, messages, onLayoutUpdate]
  );

  const clearError = useCallback(() => setError(null), []);

  return { messages, isLoading, error, sendMessage, clearError };
}
