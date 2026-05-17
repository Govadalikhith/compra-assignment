/**
 * src/utils/layoutHelpers.js (client-side mirror)
 * Pure utility functions for working with layout JSON in the browser.
 * These are intentionally identical to the server helpers so both sides
 * apply transformations consistently.
 */

// ─── Validation ──────────────────────────────────────────────────────────────

export function validateLayout(layout) {
  const errors = [];

  if (!layout || typeof layout !== 'object') {
    return { valid: false, errors: ['Layout must be a non-null object'] };
  }

  if (!layout.artboard || typeof layout.artboard !== 'object') {
    errors.push('Missing "artboard"');
  }

  if (!Array.isArray(layout.rootNodes)) {
    errors.push('"rootNodes" must be an array');
  }

  if (!layout.nodes || typeof layout.nodes !== 'object') {
    errors.push('"nodes" must be an object');
  }

  return errors.length === 0 ? { valid: true } : { valid: false, errors };
}

// ─── Coordinate Helpers ───────────────────────────────────────────────────────

export function recomputeAbsolute(node, aw, ah) {
  return {
    ...node,
    x: Math.round(node.nx * aw),
    y: Math.round(node.ny * ah),
    width: Math.round(node.nw * aw),
    height: Math.round(node.nh * ah),
  };
}

export function recomputeNormalised(node, aw, ah) {
  return {
    ...node,
    nx: node.x / aw,
    ny: node.y / ah,
    nw: node.width / aw,
    nh: node.height / ah,
  };
}

// ─── Aspect Ratio Presets ─────────────────────────────────────────────────────

export const ASPECT_RATIOS = {
  '1:1':  { width: 1080, height: 1080 },
  '9:16': { width: 1080, height: 1920 },
  '16:9': { width: 1920, height: 1080 },
  '4:5':  { width: 1080, height: 1350 },
};

export function resizeArtboard(layout, width, height) {
  const updated = deepClone(layout);
  updated.artboard = { ...updated.artboard, width, height };

  for (const id of Object.keys(updated.nodes)) {
    updated.nodes[id] = recomputeAbsolute(updated.nodes[id], width, height);
  }

  return updated;
}

// ─── Semantic Role Detection ──────────────────────────────────────────────────

/**
 * Guess the semantic role of a node based on its name and content.
 * Returns one of: "headline" | "product" | "badge" | "cta" | "background" | "other"
 */
export function detectRole(node) {
  const name = (node.name ?? '').toLowerCase();
  const text = (node.text ?? node.label ?? '').toLowerCase();

  if (name.includes('background') || name.includes('bg')) return 'background';
  if (name.includes('headline') || name.includes('title')) return 'headline';
  if (name.includes('product') || name.includes('item')) return 'product';
  if (
    name.includes('badge') ||
    name.includes('offer') ||
    text.includes('%') ||
    text.includes('deal') ||
    text.includes('hot')
  )
    return 'badge';
  if (
    name.includes('cta') ||
    name.includes('button') ||
    text.includes('shop') ||
    text.includes('buy') ||
    text.includes('get')
  )
    return 'cta';
  if (name.includes('sub')) return 'subheadline';
  return 'other';
}

// ─── Formatting ───────────────────────────────────────────────────────────────

/**
 * Syntax-highlight a JSON string into HTML spans.
 * Works with the .json-viewer CSS classes defined in index.css.
 */
export function syntaxHighlightJSON(json) {
  const str = typeof json === 'string' ? json : JSON.stringify(json, null, 2);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
      (match) => {
        let cls = 'json-num';
        if (/^"/.test(match)) {
          cls = /:$/.test(match) ? 'json-key' : 'json-str';
        } else if (/true|false/.test(match)) {
          cls = 'json-bool';
        } else if (/null/.test(match)) {
          cls = 'json-null';
        }
        return `<span class="${cls}">${match}</span>`;
      }
    );
}

// ─── Internal ────────────────────────────────────────────────────────────────

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}
