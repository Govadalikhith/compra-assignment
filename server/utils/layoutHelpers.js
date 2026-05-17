/**
 * server/utils/layoutHelpers.js
 * Pure utility functions for validating and transforming layout JSON.
 * These are used server-side before/after calling OpenAI.
 */

// ─── Validation ──────────────────────────────────────────────────────────────

/**
 * Validate the basic shape of a layout object.
 * Returns { valid: true } or { valid: false, errors: string[] }.
 */
export function validateLayout(layout) {
  const errors = [];

  if (!layout || typeof layout !== 'object') {
    return { valid: false, errors: ['Layout must be a non-null object'] };
  }

  if (!layout.artboard || typeof layout.artboard !== 'object') {
    errors.push('Missing or invalid "artboard" field');
  } else {
    if (typeof layout.artboard.width !== 'number') errors.push('artboard.width must be a number');
    if (typeof layout.artboard.height !== 'number') errors.push('artboard.height must be a number');
  }

  if (!Array.isArray(layout.rootNodes)) {
    errors.push('"rootNodes" must be an array');
  }

  if (!layout.nodes || typeof layout.nodes !== 'object') {
    errors.push('"nodes" must be an object');
  } else if (Array.isArray(layout.rootNodes)) {
    // Verify every rootNode ID exists in nodes
    for (const id of layout.rootNodes) {
      if (!layout.nodes[id]) {
        errors.push(`rootNode "${id}" is missing from "nodes"`);
      }
    }
  }

  return errors.length === 0 ? { valid: true } : { valid: false, errors };
}

// ─── Coordinate Helpers ───────────────────────────────────────────────────────

/**
 * Recompute a node's absolute coordinates from its normalised values
 * given (possibly new) artboard dimensions.
 */
export function recomputeAbsolute(node, artboardWidth, artboardHeight) {
  return {
    ...node,
    x: Math.round(node.nx * artboardWidth),
    y: Math.round(node.ny * artboardHeight),
    width: Math.round(node.nw * artboardWidth),
    height: Math.round(node.nh * artboardHeight),
  };
}

/**
 * Update a node's normalised coordinates from its absolute values.
 */
export function recomputeNormalised(node, artboardWidth, artboardHeight) {
  return {
    ...node,
    nx: node.x / artboardWidth,
    ny: node.y / artboardHeight,
    nw: node.width / artboardWidth,
    nh: node.height / artboardHeight,
  };
}

// ─── Transformations ──────────────────────────────────────────────────────────

/**
 * Resize the artboard to new dimensions and recompute all node absolute
 * coordinates from their saved normalised values.
 *
 * @param {object} layout  - The full layout JSON.
 * @param {number} width   - New artboard width in px.
 * @param {number} height  - New artboard height in px.
 * @returns {object} Updated layout (deep copy, original unchanged).
 */
export function resizeArtboard(layout, width, height) {
  const updated = deepClone(layout);
  updated.artboard = { ...updated.artboard, width, height };

  for (const id of Object.keys(updated.nodes)) {
    updated.nodes[id] = recomputeAbsolute(updated.nodes[id], width, height);
  }

  return updated;
}

/**
 * Move a node to a new position.  Accepts either absolute (x/y) or
 * named shortcuts ("top", "center", "bottom").
 *
 * @param {object} layout
 * @param {string} nodeId
 * @param {{ x?: number, y?: number, position?: string }} opts
 */
export function moveNode(layout, nodeId, opts = {}) {
  const updated = deepClone(layout);
  const node = updated.nodes[nodeId];
  if (!node) return updated;

  const { width: aw, height: ah } = updated.artboard;
  let newX = node.x;
  let newY = node.y;

  if (typeof opts.x === 'number') newX = opts.x;
  if (typeof opts.y === 'number') newY = opts.y;

  // Named vertical positions
  if (opts.position) {
    const pos = opts.position.toLowerCase();
    if (pos === 'top') newY = Math.round(ah * 0.04);
    if (pos === 'bottom') newY = Math.round(ah - node.height - ah * 0.04);
    if (pos === 'center') newY = Math.round((ah - node.height) / 2);
    // Named horizontal positions
    if (pos === 'left') newX = Math.round(aw * 0.04);
    if (pos === 'right') newX = Math.round(aw - node.width - aw * 0.04);
    if (pos === 'hcenter') newX = Math.round((aw - node.width) / 2);
  }

  // Keep within artboard bounds
  newX = Math.max(0, Math.min(newX, aw - node.width));
  newY = Math.max(0, Math.min(newY, ah - node.height));

  updated.nodes[nodeId] = recomputeNormalised(
    { ...node, x: newX, y: newY },
    aw,
    ah
  );

  return updated;
}

/**
 * Scale a node's width and height by a multiplier.
 * The node is kept centred on its current centre point.
 *
 * @param {object} layout
 * @param {string} nodeId
 * @param {number} scale  e.g. 0.8 to shrink 20 %, 1.2 to grow 20 %
 */
export function resizeNode(layout, nodeId, scale) {
  const updated = deepClone(layout);
  const node = updated.nodes[nodeId];
  if (!node) return updated;

  const { width: aw, height: ah } = updated.artboard;

  const cx = node.x + node.width / 2;
  const cy = node.y + node.height / 2;
  const newW = Math.round(node.width * scale);
  const newH = Math.round(node.height * scale);
  const newX = Math.round(cx - newW / 2);
  const newY = Math.round(cy - newH / 2);

  updated.nodes[nodeId] = recomputeNormalised(
    { ...node, x: newX, y: newY, width: newW, height: newH },
    aw,
    ah
  );

  return updated;
}

/**
 * Update text-style properties on a text node.
 *
 * @param {object} layout
 * @param {string} nodeId
 * @param {object} updates  e.g. { fontSize: 48, color: "#FF0000" }
 */
export function updateTextStyle(layout, nodeId, updates) {
  const updated = deepClone(layout);
  const node = updated.nodes[nodeId];
  if (!node) return updated;

  updated.nodes[nodeId] = { ...node, ...updates };
  return updated;
}

// ─── Internal Helpers ─────────────────────────────────────────────────────────

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}
