import React from 'react';
import type { JointSize } from '../types/scene';

/**
 * Shared SVG <defs> used by the main canvas and sidebar previews so all
 * equipment shares a crisp, smooth scientific-technical visual style.
 */
export const SharedSvgDefs: React.FC<{ prefix?: string }> = ({ prefix = 'lab' }) => (
  <defs>
    {/* Subtle translucent borosilicate glass cylinder fill */}
    <linearGradient id={`${prefix}-glass`} x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.42" />
      <stop offset="22%" stopColor="#ffffff" stopOpacity="0.62" />
      <stop offset="48%" stopColor="#f0f9ff" stopOpacity="0.16" />
      <stop offset="82%" stopColor="#e0f2fe" stopOpacity="0.30" />
      <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.46" />
    </linearGradient>

    {/* Spherical glass radial highlight for round-bottom flasks */}
    <radialGradient id={`${prefix}-glass-bulb`} cx="35%" cy="32%" r="65%">
      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
      <stop offset="38%" stopColor="#f0f9ff" stopOpacity="0.22" />
      <stop offset="82%" stopColor="#bae6fd" stopOpacity="0.32" />
      <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.48" />
    </radialGradient>

    {/* Cool water jacket fill */}
    <linearGradient id={`${prefix}-coolant`} x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.32" />
      <stop offset="45%" stopColor="#7dd3fc" stopOpacity="0.16" />
      <stop offset="100%" stopColor="#0284c7" stopOpacity="0.36" />
    </linearGradient>

    {/* Brushed stainless steel / aluminum */}
    <linearGradient id={`${prefix}-metal`} x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#94a3b8" />
      <stop offset="28%" stopColor="#e2e8f0" />
      <stop offset="56%" stopColor="#f8fafc" />
      <stop offset="82%" stopColor="#cbd5e1" />
      <stop offset="100%" stopColor="#64748b" />
    </linearGradient>

    {/* Vertical metal shading for horizontal vessels / pipes */}
    <linearGradient id={`${prefix}-metal-v`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#94a3b8" />
      <stop offset="30%" stopColor="#e2e8f0" />
      <stop offset="55%" stopColor="#f8fafc" />
      <stop offset="85%" stopColor="#cbd5e1" />
      <stop offset="100%" stopColor="#64748b" />
    </linearGradient>

    {/* Dark laboratory housing (hotplate, mantle, pump base) */}
    <linearGradient id={`${prefix}-housing`} x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="#475569" />
      <stop offset="40%" stopColor="#334155" />
      <stop offset="100%" stopColor="#1e293b" />
    </linearGradient>

    {/* Ceramic top / laboratory porcelain */}
    <linearGradient id={`${prefix}-ceramic`} x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#e2e8f0" />
      <stop offset="35%" stopColor="#ffffff" />
      <stop offset="100%" stopColor="#cbd5e1" />
    </linearGradient>

    {/* Thermal glow when active */}
    <radialGradient id={`${prefix}-heat-glow`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#f97316" stopOpacity="0.88" />
      <stop offset="55%" stopColor="#ef4444" stopOpacity="0.45" />
      <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
    </radialGradient>

    {/* Bunsen flame */}
    <linearGradient id={`${prefix}-flame-outer`} x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
      <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.85" />
      <stop offset="100%" stopColor="#fde047" stopOpacity="0.7" />
    </linearGradient>
    <linearGradient id={`${prefix}-flame-inner`} x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stopColor="#0284c7" stopOpacity="0.95" />
      <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.9" />
    </linearGradient>

    {/* Rubber stopper */}
    <linearGradient id={`${prefix}-rubber`} x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#3f3f46" />
      <stop offset="35%" stopColor="#52525b" />
      <stop offset="100%" stopColor="#27272a" />
    </linearGradient>

    {/* Ground glass frosted hatch pattern */}
    <pattern
      id={`${prefix}-frosted`}
      width="5"
      height="5"
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <rect width="5" height="5" fill="#e2e8f0" fillOpacity="0.68" />
      <line x1="0" y1="0" x2="0" y2="5" stroke="#94a3b8" strokeWidth="1" strokeOpacity="0.65" />
    </pattern>

    {/* Packed bed / column packing mesh */}
    <pattern id={`${prefix}-packing`} width="8" height="8" patternUnits="userSpaceOnUse">
      <path
        d="M 0 4 L 4 0 L 8 4 L 4 8 Z"
        fill="none"
        stroke="#64748b"
        strokeWidth="0.7"
        strokeOpacity="0.55"
      />
    </pattern>

    {/* Subtle soft drop shadow for floating apparatus */}
    <filter id={`${prefix}-shadow`} x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#0f172a" floodOpacity="0.09" />
    </filter>

    {/* Arrow marker for annotations */}
    <marker
      id={`${prefix}-arrow`}
      viewBox="0 0 10 10"
      refX="8.5"
      refY="5"
      markerWidth="6.5"
      markerHeight="6.5"
      orient="auto-start-reverse"
    >
      <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="context-stroke" />
    </marker>
  </defs>
);

export const GLASS_STROKE = 'var(--lab-stroke, #1e293b)';
export const METAL_STROKE = 'var(--lab-metal-stroke, #334155)';

/**
 * Renders a tapered frosted ground-glass joint (esmerilado) with subtle collar.
 */
export const GroundJoint: React.FC<{
  cx: number;
  y: number;
  topWidth: number;
  height?: number;
  direction?: 'female-up' | 'male-down' | 'male-up' | 'female-down';
  jointSize?: JointSize;
  prefix?: string;
}> = ({
  cx,
  y,
  topWidth,
  height = 14,
  direction = 'female-up',
  jointSize = '24/40',
  prefix = 'lab',
}) => {
  if (jointSize === 'liso') {
    // Plain rim without frosted taper
    return (
      <g>
        <line
          x1={cx - topWidth / 2 - 2}
          y1={y}
          x2={cx + topWidth / 2 + 2}
          y2={y}
          stroke={GLASS_STROKE}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      </g>
    );
  }

  const taper = 2.2;
  const hw = topWidth / 2;
  const isUp = direction === 'female-up' || direction === 'male-up';
  const y0 = y;
  const y1 = isUp ? y + height : y - height;
  const w0 = direction === 'female-up' || direction === 'female-down' ? hw : hw - taper;
  const w1 = direction === 'female-up' || direction === 'female-down' ? hw - taper : hw;

  const pts = `${cx - w0},${y0} ${cx + w0},${y0} ${cx + w1},${y1} ${cx - w1},${y1}`;

  return (
    <g>
      <polygon
        points={pts}
        fill={`url(#${prefix}-frosted)`}
        stroke={GLASS_STROKE}
        strokeWidth={1.35}
        strokeLinejoin="round"
      />
      {(direction === 'female-up' || direction === 'female-down') && (
        <rect
          x={cx - w0 - 2.2}
          y={y0 - 2}
          width={(w0 + 2.2) * 2}
          height={4}
          rx={2}
          fill="#f8fafc"
          stroke={GLASS_STROKE}
          strokeWidth={1.35}
        />
      )}
    </g>
  );
};

/**
 * Renders liquid clipped cleanly inside a vessel silhouette, including a curved meniscus
 * and optional second immiscible phase (for separatory funnels).
 */
export const ClippedLiquid: React.FC<{
  clipId: string;
  clipPathD: string;
  yTop: number;
  yBottom: number;
  level: number;
  color: string;
  level2?: number;
  color2?: string;
  width: number;
}> = ({
  clipId,
  clipPathD,
  yTop,
  yBottom,
  level,
  color,
  level2 = 0,
  color2 = '#fde047',
  width,
}) => {
  const clamped1 = Math.max(0, Math.min(100, level));
  const clamped2 = Math.max(0, Math.min(100 - clamped1, level2));
  if (clamped1 <= 0 && clamped2 <= 0) return null;

  const span = yBottom - yTop;
  const h1 = (span * clamped1) / 100;
  const surf1Y = yBottom - h1;

  const h2 = (span * clamped2) / 100;
  const surf2Y = surf1Y - h2;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={clipPathD} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {clamped1 > 0 && (
          <>
            <rect
              x={0}
              y={surf1Y}
              width={width}
              height={h1 + 4}
              fill={color}
              fillOpacity={0.56}
            />
            <path
              d={`M 0 ${surf1Y} Q ${width / 2} ${surf1Y + 4.5} ${width} ${surf1Y}`}
              fill="none"
              stroke={color}
              strokeWidth={1.8}
              strokeOpacity={0.92}
            />
          </>
        )}
        {clamped2 > 0 && (
          <>
            <rect
              x={0}
              y={surf2Y}
              width={width}
              height={h2 + 1}
              fill={color2}
              fillOpacity={0.62}
            />
            <path
              d={`M 0 ${surf2Y} Q ${width / 2} ${surf2Y + 4} ${width} ${surf2Y}`}
              fill="none"
              stroke={color2}
              strokeWidth={1.6}
              strokeOpacity={0.95}
            />
          </>
        )}
      </g>
    </g>
  );
};

/**
 * Renders neat scientific graduation marks along a vertical vessel.
 */
export const GraduationMarks: React.FC<{
  x: number;
  yTop: number;
  yBottom: number;
  ticks?: number;
  align?: 'left' | 'right';
}> = ({ x, yTop, yBottom, ticks = 8, align = 'left' }) => {
  const items = [];
  const step = (yBottom - yTop) / ticks;
  const dir = align === 'left' ? 1 : -1;
  for (let i = 0; i <= ticks; i++) {
    const y = yTop + i * step;
    const major = i % 2 === 0;
    const len = major ? 9 : 5;
    items.push(
      <line
        key={i}
        x1={x}
        y1={y}
        x2={x + dir * len}
        y2={y}
        stroke="#475569"
        strokeWidth={major ? 1.1 : 0.8}
        strokeOpacity={0.75}
      />,
    );
  }
  return <g>{items}</g>;
};

/**
 * Renders a crisp glass hose-barb (oliva) nipple.
 */
export const HoseBarb: React.FC<{
  x: number;
  y: number;
  angle: number;
  length?: number;
}> = ({ x, y, angle, length = 12 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${angle})`}>
    <path
      d={`M 0 -2.6 L ${length * 0.55} -2.6 L ${length * 0.72} -3.8 L ${length} -2.4 L ${length} 2.4 L ${length * 0.72} 3.8 L ${length * 0.55} 2.6 L 0 2.6 Z`}
      fill="#e0f2fe"
      fillOpacity={0.85}
      stroke={GLASS_STROKE}
      strokeWidth={1.25}
      strokeLinejoin="round"
    />
  </g>
);
