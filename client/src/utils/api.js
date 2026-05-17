/**
 * src/utils/api.js
 * Centralised API helper – all backend calls go through here.
 * Using Axios so we get interceptors, timeout handling, etc.
 */

import axios from 'axios';

// The Vite proxy forwards /api → http://localhost:3001 automatically.
// In production you would set VITE_API_BASE to your deployed backend URL.
const BASE_URL = import.meta.env.VITE_API_BASE ?? '';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 60_000, // 60 s – GPT-4o can be slow on long prompts
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Send a chat message to the backend and receive an updated layout.
 *
 * @param {string}  message       - The user's natural-language instruction.
 * @param {object}  layout        - The current layout JSON.
 * @param {Array}   history       - Conversation history array.
 * @returns {Promise<{ explanation: string, updatedLayout: object }>}
 */
export async function sendChatMessage(message, layout, history) {
  const response = await apiClient.post('/api/chat', {
    message,
    layout,
    history,
  });
  return response.data;
}
