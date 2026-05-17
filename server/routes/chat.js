/**
 * server/routes/chat.js
 * Express router for the /api/chat endpoint.
 */

import { Router } from 'express';
import { validateLayout } from '../utils/layoutHelpers.js';
import { processLayoutInstruction } from '../services/openaiService.js';

const router = Router();

/**
 * POST /api/chat
 *
 * Request body:
 *   {
 *     message:  string,           // The user's latest instruction
 *     layout:   object,           // Current layout JSON
 *     history:  Array<{role, content}>  // Prior conversation turns
 *   }
 *
 * Response:
 *   {
 *     explanation:   string,  // Human-readable summary of changes
 *     updatedLayout: object,  // The modified layout JSON
 *   }
 */
router.post('/chat', async (req, res) => {
  try {
    const { message, layout, history = [] } = req.body;

    // ── Input validation ────────────────────────────────────────────────────

    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({ error: '"message" is required and must be a non-empty string' });
    }

    if (!layout || typeof layout !== 'object') {
      return res.status(400).json({ error: '"layout" is required and must be an object' });
    }

    const layoutCheck = validateLayout(layout);
    if (!layoutCheck.valid) {
      return res.status(400).json({
        error: 'Invalid layout JSON',
        details: layoutCheck.errors,
      });
    }

    if (!Array.isArray(history)) {
      return res.status(400).json({ error: '"history" must be an array' });
    }

    // ── Call OpenAI ─────────────────────────────────────────────────────────

    console.log(`[Chat] Processing instruction: "${message.slice(0, 80)}..."`);

    const result = await processLayoutInstruction(message, layout, history);

    // ── Validate AI response layout ─────────────────────────────────────────

    const aiCheck = validateLayout(result.updatedLayout);
    if (!aiCheck.valid) {
      console.warn('[Chat] AI returned invalid layout:', aiCheck.errors);
      // Still return it – the frontend will show the validation warning,
      // but we don't block the response entirely.
      return res.json({
        explanation: result.explanation,
        updatedLayout: result.updatedLayout,
        warning: 'AI layout failed validation: ' + aiCheck.errors.join(', '),
      });
    }

    return res.json({
      explanation: result.explanation,
      updatedLayout: result.updatedLayout,
    });
  } catch (err) {
    console.error('[Chat Error]', err);

    // Provide a helpful error message without leaking internal details
    const isOpenAIError = err?.status !== undefined || err?.code !== undefined;
    if (isOpenAIError) {
      return res.status(502).json({
        error: 'OpenAI API error',
        detail: err.message,
      });
    }

    return res.status(500).json({
      error: 'Failed to process layout instruction',
      detail: err.message,
    });
  }
});

export default router;
