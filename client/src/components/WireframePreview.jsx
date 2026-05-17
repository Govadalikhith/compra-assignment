/**
 * src/components/WireframePreview.jsx
 * Renders the layout JSON as a scaled wireframe using absolutely-positioned divs.
 * All node positions are computed from their absolute (x, y, width, height) values,
 * scaled to fit inside the preview container.
 */

import React, { useRef, useState, useEffect } from 'react';
import { detectRole } from '../utils/layoutHelpers.js';

// Role → colour mapping for the wireframe nodes
const ROLE_STYLES = {
  background:  { bg: '#1e1b4b', border: '#312e81', label: '🖼 Background' },
  headline:    { bg: '#1e3a5f', border: '#1d4ed8', label: '📝 Headline'   },
  subheadline: { bg: '#1c2f4a', border: '#0369a1', label: '📝 Sub-headline' },
  product:     { bg: '#1a2e1a', border: '#15803d', label: '📦 Product'    },
  badge:       { bg: '#3d2a00', border: '#d97706', label: '🏷 Badge'      },
  cta:         { bg: '#2d1d5e', border: '#7c3aed', label: '🔘 CTA'        },
  other:       { bg: '#1e2332', border: '#475569', label: '◻ Node'       },
};

export default function WireframePreview({ layout }) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(1);

  const { artboard, nodes = {}, rootNodes = [] } = layout;
  const aw = artboard?.width ?? 1080;
  const ah = artboard?.height ?? 1080;

  // Recalculate scale whenever the artboard dims or container size changes
  useEffect(() => {
    function updateScale() {
      if (!containerRef.current) return;
      const { width, height } = containerRef.current.getBoundingClientRect();
      const padding = 32; // 16px each side
      const availW = width - padding;
      const availH = height - padding;
      const s = Math.min(availW / aw, availH / ah, 1);
      setScale(s);
    }

    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [aw, ah]);

  if (!artboard) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500 text-sm">
        No artboard data
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="glass-card flex flex-col h-full overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.05] flex-shrink-0">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Wireframe Preview</h2>
          <p className="text-[11px] text-slate-500">
            {aw} × {ah}px · scale {(scale * 100).toFixed(0)}%
          </p>
        </div>
        {/* Aspect ratio badge */}
        <span className="badge bg-brand-900/50 border border-brand-700/40 text-brand-300">
          {aw === ah ? '1:1' : aw > ah ? '16:9' : aw === 1080 && ah === 1350 ? '4:5' : '9:16'}
        </span>
      </div>

      {/* Canvas */}
      <div className="flex-1 flex items-center justify-center overflow-hidden p-4">
        {/* Artboard */}
        <div
          style={{
            width: aw * scale,
            height: ah * scale,
            position: 'relative',
            flexShrink: 0,
            borderRadius: 8,
            overflow: 'hidden',
            boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
          }}
        >
          {/* Render nodes in rootNodes order (bottom → top) */}
          {rootNodes.map((id) => {
            const node = nodes[id];
            if (!node) return null;
            const role = detectRole(node);
            const style = ROLE_STYLES[role] ?? ROLE_STYLES.other;

            return (
              <WireframeNode
                key={id}
                node={node}
                scale={scale}
                style={style}
                role={role}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Single Node ──────────────────────────────────────────────────────────────

function WireframeNode({ node, scale, style, role }) {
  const [hovered, setHovered] = useState(false);
  const isText = node.type === 'text';
  const isBackground = role === 'background';

  const nodeStyle = {
    position: 'absolute',
    left: node.x * scale,
    top: node.y * scale,
    width: node.width * scale,
    height: node.height * scale,
    backgroundColor: style.bg,
    border: `${isBackground ? 0 : Math.max(1, scale * 2)}px solid ${style.border}`,
    borderRadius: node.borderRadius ? node.borderRadius * scale : 4,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    transition: 'box-shadow 0.2s, transform 0.2s',
    boxShadow: hovered && !isBackground ? `0 0 0 2px ${style.border}60, 0 4px 20px rgba(0,0,0,0.4)` : 'none',
    transform: hovered && !isBackground ? 'scale(1.01)' : 'scale(1)',
    cursor: 'default',
    // Use background gradient if provided
    ...(node.fill && node.fill.startsWith('linear-gradient')
      ? { backgroundImage: node.fill }
      : node.fill && node.fill.startsWith('#')
      ? { backgroundColor: node.fill }
      : {}),
  };

  const scaledFontSize = Math.max(
    8,
    ((node.fontSize ?? (isText ? 16 : 12)) * scale)
  );

  return (
    <div
      style={nodeStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={`${node.name} (${node.type})\n${node.width}×${node.height} @ (${node.x},${node.y})`}
    >
      {/* Text nodes render their text content */}
      {isText && (
        <span
          style={{
            fontSize: scaledFontSize,
            fontWeight: node.fontWeight ?? '400',
            color: node.color ?? '#fff',
            textAlign: node.textAlign ?? 'center',
            width: '100%',
            padding: '0 4px',
            lineHeight: 1.3,
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
          }}
        >
          {node.text}
        </span>
      )}

      {/* Shape nodes render their label */}
      {node.type === 'shape' && node.label && (
        <span
          style={{
            fontSize: Math.max(8, (node.labelFontSize ?? 14) * scale),
            fontWeight: node.labelFontWeight ?? '600',
            color: node.labelColor ?? '#fff',
          }}
        >
          {node.label}
        </span>
      )}

      {/* Image placeholders show a dashed border + icon */}
      {node.type === 'image' && !isBackground && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            opacity: 0.5,
          }}
        >
          <svg
            width={Math.min(36, node.width * scale * 0.4)}
            height={Math.min(36, node.height * scale * 0.4)}
            viewBox="0 0 24 24"
            fill="none"
            stroke={style.border}
            strokeWidth="1.5"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          {node.width * scale > 60 && (
            <span style={{ fontSize: Math.max(8, 10 * scale), color: style.border }}>
              {node.alt ?? 'Image'}
            </span>
          )}
        </div>
      )}

      {/* Tooltip on hover */}
      {hovered && !isBackground && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            marginBottom: 4,
            backgroundColor: 'rgba(0,0,0,0.85)',
            color: '#e2e8f0',
            fontSize: 10,
            padding: '3px 7px',
            borderRadius: 4,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 999,
          }}
        >
          {style.label} · {node.width}×{node.height}
        </div>
      )}
    </div>
  );
}
