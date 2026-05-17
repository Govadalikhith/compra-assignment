/**
 * server/services/openaiService.js
 * Encapsulates all OpenAI interactions for the layout agent.
 * Fallbacks gracefully to smart deterministic mock layout transformations
 * when no valid OpenAI API key is provided, allowing instant out-of-the-box demo mode.
 */

import OpenAI from 'openai';
import { SYSTEM_PROMPT } from '../prompts/systemPrompt.js';
import {
  resizeArtboard,
  moveNode,
  resizeNode,
  updateTextStyle,
} from '../utils/layoutHelpers.js';

// Detect if we have a valid key
const hasRealKey =
  process.env.OPENAI_API_KEY &&
  process.env.OPENAI_API_KEY.trim() !== '' &&
  !process.env.OPENAI_API_KEY.includes('your-openai-api-key-here');

let openai = null;
if (hasRealKey) {
  try {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    console.log('🤖 OpenAI Service initialized in cloud AI mode (using GPT-4o).');
  } catch (err) {
    console.error('⚠️ Failed to initialize OpenAI client:', err.message);
  }
} else {
  console.log('✨ OpenAI API key missing or placeholder. Running in premium Local Heuristic Demo Mode.');
}

/**
 * Send a user message + conversation history + current layout to OpenAI
 * (or local heuristic engine if API key is not set) and return explanation + updated layout.
 *
 * @param {string}   message       - The latest user instruction.
 * @param {object}   layout        - The current layout JSON object.
 * @param {Array}    history       - Previous { role, content } messages.
 * @returns {Promise<{ explanation: string, updatedLayout: object }>}
 */
export async function processLayoutInstruction(message, layout, history = []) {
  if (openai) {
    try {
      return await callOpenAI(message, layout, history);
    } catch (err) {
      console.warn('⚠️ OpenAI call failed. Falling back to local heuristic transformer:', err.message);
      return runHeuristicMock(message, layout);
    }
  } else {
    // Graceful offline mock demo mode
    return runHeuristicMock(message, layout);
  }
}

// ─── OpenAI Handler ──────────────────────────────────────────────────────────

async function callOpenAI(message, layout, history) {
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...sanitiseHistory(history),
    {
      role: 'user',
      content: buildUserContent(message, layout),
    },
  ];

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages,
    temperature: 0.3,
    max_tokens: 4096,
    response_format: { type: 'json_object' },
  });

  const raw = response.choices[0]?.message?.content ?? '{}';

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('OpenAI returned non-JSON content: ' + raw.slice(0, 200));
  }

  if (!parsed.updatedLayout || !parsed.explanation) {
    throw new Error('OpenAI response missing required fields (explanation / updatedLayout)');
  }

  return {
    explanation: parsed.explanation,
    updatedLayout: parsed.updatedLayout,
  };
}

// ─── Local Heuristic Mock Engine (Runs when offline/no key) ───────────────────

function runHeuristicMock(message, layout) {
  const msg = message.toLowerCase();
  let updated = JSON.parse(JSON.stringify(layout)); // Deep copy
  let explanation = "I've analyzed your instruction and modified the layout.";

  // 1. Resizing presets
  if (msg.includes('9:16') || msg.includes('vertical') || msg.includes('tall')) {
    updated = resizeArtboard(updated, 1080, 1920);
    explanation = '✨ [Demo Mode] Converted design artboard to 9:16 (1080x1920) and recomputed all layout node absolute bounds based on normalized coordinates.';
  } else if (msg.includes('16:9') || msg.includes('landscape') || msg.includes('wide')) {
    updated = resizeArtboard(updated, 1920, 1080);
    explanation = '✨ [Demo Mode] Converted design artboard to 16:9 (1920x1080) and recomputed all layout node absolute bounds based on normalized coordinates.';
  } else if (msg.includes('1:1') || msg.includes('square')) {
    updated = resizeArtboard(updated, 1080, 1080);
    explanation = '✨ [Demo Mode] Converted design artboard to 1:1 (1080x1080) and recomputed all layout node absolute bounds based on normalized coordinates.';
  } else if (msg.includes('4:5') || msg.includes('portrait')) {
    updated = resizeArtboard(updated, 1080, 1350);
    explanation = '✨ [Demo Mode] Converted design artboard to 4:5 (1080x1350) and recomputed all layout node absolute bounds based on normalized coordinates.';
  }

  // 2. Modifying nodes
  else if (msg.includes('headline') || msg.includes('title') || msg.includes('it')) {
    const nodeId = updated.nodes.headline ? 'headline' : Object.keys(updated.nodes).find(k => k.includes('title') || k.includes('head'));

    if (nodeId) {
      if (msg.includes('smaller') || msg.includes('shrink') || msg.includes('decrease')) {
        const font = updated.nodes[nodeId].fontSize ?? 96;
        const newFont = Math.max(24, Math.round(font * 0.75));
        updated = resizeNode(updated, nodeId, 0.75);
        updated = updateTextStyle(updated, nodeId, { fontSize: newFont });
        explanation = `✨ [Demo Mode] Scaled down the headline dimensions and adjusted font size to ${newFont}px.`;
      } else if (msg.includes('bigger') || msg.includes('larger') || msg.includes('increase')) {
        const font = updated.nodes[nodeId].fontSize ?? 96;
        const newFont = Math.min(144, Math.round(font * 1.25));
        updated = resizeNode(updated, nodeId, 1.25);
        updated = updateTextStyle(updated, nodeId, { fontSize: newFont });
        explanation = `✨ [Demo Mode] Increased the headline scale and bumped the font size to ${newFont}px.`;
      } else if (msg.includes('top') || msg.includes('higher') || msg.includes('up')) {
        updated = moveNode(updated, nodeId, { position: 'top' });
        explanation = "✨ [Demo Mode] Repositioned the headline node to the top center of the artboard.";
      } else if (msg.includes('bottom') || msg.includes('lower') || msg.includes('down')) {
        updated = moveNode(updated, nodeId, { position: 'bottom' });
        explanation = "✨ [Demo Mode] Relocated the headline node to the lower part of the design.";
      }
    }
  }

  // 3. Offer Badge mods
  else if (msg.includes('badge') || msg.includes('offer') || msg.includes('deal')) {
    const nodeId = 'badge';
    if (updated.nodes[nodeId]) {
      if (msg.includes('higher') || msg.includes('up') || msg.includes('top')) {
        updated = moveNode(updated, nodeId, { y: Math.round(updated.artboard.height * 0.08) });
        explanation = "✨ [Demo Mode] Elevated the offer badge higher up near the header area.";
      } else if (msg.includes('smaller') || msg.includes('shrink')) {
        updated = resizeNode(updated, nodeId, 0.8);
        explanation = "✨ [Demo Mode] Scaled down the offer badge size by 20%.";
      }
    }
  }

  // 4. Product size mods
  else if (msg.includes('product') || msg.includes('image')) {
    const nodeId = 'product';
    if (updated.nodes[nodeId]) {
      if (msg.includes('large') || msg.includes('big') || msg.includes('grow')) {
        updated = resizeNode(updated, nodeId, 1.25);
        explanation = "✨ [Demo Mode] Expanded the primary product showcase image by 25%.";
      } else if (msg.includes('bottom') || msg.includes('down')) {
        updated = moveNode(updated, nodeId, { position: 'bottom' });
        explanation = "✨ [Demo Mode] Moved the product showcase image down.";
      }
    }
  }

  return {
    explanation,
    updatedLayout: updated,
  };
}

// ─── Private Helpers ─────────────────────────────────────────────────────────

function sanitiseHistory(history) {
  return history.map((msg) => ({
    role: msg.role,
    content:
      msg.role === 'assistant' && msg.content?.length > 2000
        ? msg.content.slice(0, 2000) + '... [truncated]'
        : msg.content,
  }));
}

function buildUserContent(message, layout) {
  return [
    `USER INSTRUCTION: ${message}`,
    '',
    'CURRENT LAYOUT JSON:',
    JSON.stringify(layout, null, 2),
  ].join('\n');
}

