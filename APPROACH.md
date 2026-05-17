# APPROACH.md – Technical Design & Decision Notes

## Overview

This document explains the key architectural and design decisions made while building the Chat-Based Layout Agent.

---

## 1. Architecture

```
Browser (React/Vite)
   │  sends { message, layout, history }
   ▼
Express Server (Node.js)
   │  validates input
   │  builds OpenAI messages array
   ▼
OpenAI GPT-4o
   │  returns { explanation, updatedLayout }
   ▼
Express Server
   │  validates AI output
   ▼
Browser
   │  updates React state
   ├─ WireframePreview re-renders
   └─ JsonViewer re-renders
```

---

## 2. Why GPT-4o with `response_format: json_object`?

- GPT-4o has excellent spatial/coordinate reasoning, making it reliable for modifying numeric layout values.
- `response_format: { type: "json_object" }` eliminates markdown wrapping, so we can `JSON.parse()` the response directly with no regex stripping.
- Temperature 0.3 gives deterministic, consistent edits while still allowing creative re-layouts.

---

## 3. Normalised Coordinates (`nx`, `ny`, `nw`, `nh`)

**The Problem:** When you resize an artboard from 1080×1080 to 1080×1920, every absolute position becomes wrong.

**The Solution:** Store each coordinate as a fraction of the artboard dimension.

```
nx = x / artboard.width    (0.0 → 1.0)
ny = y / artboard.height
nw = width / artboard.width
nh = height / artboard.height
```

On resize:
```
x      = nx * newWidth
y      = ny * newHeight
width  = nw * newWidth
height = nh * newHeight
```

The system prompt explicitly tells the AI to:
1. Never change `nx/ny/nw/nh` during a resize.
2. Always update both absolute AND normalised when moving/resizing a node.

---

## 4. Follow-Up Context

The full conversation `history` array is included in every API call. The system prompt instructs the AI to resolve pronouns ("it", "that") from context. No special NLP is needed – GPT-4o handles this natively through its context window.

---

## 5. Semantic Role Detection

Roles are detected from:
- `node.name` (e.g., `"offer_badge"`, `"headline"`, `"cta_button"`)
- `node.text` / `node.label` (e.g., text containing "%" → badge)

This happens both client-side (for wireframe colour coding) and server-side via the system prompt (for AI reasoning about which nodes to modify).

---

## 6. Layout Validation

A shared `validateLayout()` function checks:
- `artboard` object with numeric `width` / `height`
- `rootNodes` array
- `nodes` object with all `rootNode` IDs present

This runs on:
1. **Server ingress** – rejects bad input before calling OpenAI.
2. **Server egress** – warns if the AI returned an invalid layout (but still returns it; the frontend can decide).

---

## 7. Wireframe Rendering

Each node is rendered as an absolutely-positioned `<div>` scaled by a `ResizeObserver`-computed factor so it always fits the preview container.

Scale calculation:
```
scale = min(containerWidth / artboardWidth, containerHeight / artboardHeight, 1)
```

Node types handled:
- `text` → renders `node.text` scaled to `node.fontSize * scale`
- `image` → renders an SVG placeholder icon
- `shape` → renders `node.label` if present (e.g., badge text)

---

## 8. Frontend State Flow

```
App.jsx  ─── layout (useState) ─────────────────────────────┐
   │                                                         │
   ├── Header       (reads layout, calls resizeArtboard)    │
   ├── ChatPanel                                            │
   │     └── useChat hook ──── onLayoutUpdate ─────────────►│
   ├── WireframePreview (reads layout, scales nodes)        │
   └── JsonViewer   (reads layout, highlights JSON)         │
```

All state lives in `App.jsx` – components are pure display with callbacks. No external state library is needed.

---

## 9. Security

- **API key isolation:** The key lives in `server/.env`, loaded by `dotenv`. The browser never sees it.
- **CORS:** Restricted to `CLIENT_ORIGIN` (default: `http://localhost:5173`).
- **Request body limit:** 5 MB to handle large layouts without allowing DoS.
- **No eval():** JSON parsing uses `JSON.parse()` inside try/catch.

---

## 10. Future Improvements

| Improvement | Notes |
|---|---|
| Undo / redo stack | Store layout snapshots in an array |
| Drag-and-drop on wireframe | Add pointer event handlers to `WireframeNode` |
| Export to Figma JSON | Map layout schema to Figma REST API format |
| Multi-layer support | Extend `rootNodes` to support nested groups |
| Auth & persistence | Save layout history to a DB per user session |
| Streaming responses | Use SSE to stream the AI explanation character-by-character |
