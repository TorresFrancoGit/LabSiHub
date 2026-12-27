import type { RouteStyle } from '../types/scene';

export interface RouteEndpoint {
  x: number;
  y: number;
  angle?: number; // degrees: 0=right, 90=down, 180=left, 270=up
}

export interface ComputedRoute {
  d: string;
  midX: number;
  midY: number;
  midAngle: number;
}

function angleToVec(angleDeg: number): { vx: number; vy: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return { vx: Math.cos(rad), vy: Math.sin(rad) };
}

function buildRoundedPolylinePath(pts: { x: number; y: number }[], radius = 10): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  if (pts.length === 2) return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`;

  // Remove consecutive duplicate points
  const clean: { x: number; y: number }[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const prev = clean[clean.length - 1];
    if (Math.hypot(pts[i].x - prev.x, pts[i].y - prev.y) > 1) {
      clean.push(pts[i]);
    }
  }
  if (clean.length < 2) return `M ${pts[0].x} ${pts[0].y}`;

  let d = `M ${clean[0].x.toFixed(1)} ${clean[0].y.toFixed(1)}`;
  for (let i = 1; i < clean.length - 1; i++) {
    const p0 = clean[i - 1];
    const p1 = clean[i];
    const p2 = clean[i + 1];

    const v1x = p0.x - p1.x;
    const v1y = p0.y - p1.y;
    const v2x = p2.x - p1.x;
    const v2y = p2.y - p1.y;
    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    const r = Math.min(radius, len1 / 2, len2 / 2);

    const startX = p1.x + (v1x / len1) * r;
    const startY = p1.y + (v1y / len1) * r;
    const endX = p1.x + (v2x / len2) * r;
    const endY = p1.y + (v2y / len2) * r;

    d += ` L ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`;
  }

  const last = clean[clean.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

export function computeConnectionRoute(
  from: RouteEndpoint,
  to: RouteEndpoint,
  style: RouteStyle,
  isFlexibleHose = true,
): ComputedRoute {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);

  if (style === 'straight' || dist < 4) {
    return {
      d: `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} L ${to.x.toFixed(1)} ${to.y.toFixed(1)}`,
      midX: (from.x + to.x) / 2,
      midY: (from.y + to.y) / 2,
      midAngle: (Math.atan2(dy, dx) * 180) / Math.PI,
    };
  }

  if (style === 'orthogonal') {
    const stub = Math.min(26, Math.max(14, dist * 0.18));
    const vFrom = from.angle !== undefined ? angleToVec(from.angle) : { vx: Math.sign(dx) || 1, vy: 0 };
    const vTo = to.angle !== undefined ? angleToVec(to.angle) : { vx: -Math.sign(dx) || -1, vy: 0 };

    const p1 = { x: from.x + vFrom.vx * stub, y: from.y + vFrom.vy * stub };
    const p2 = { x: to.x + vTo.vx * stub, y: to.y + vTo.vy * stub };

    const pts: { x: number; y: number }[] = [{ x: from.x, y: from.y }, p1];
    const fromHorizontal = Math.abs(vFrom.vx) >= Math.abs(vFrom.vy);
    const toHorizontal = Math.abs(vTo.vx) >= Math.abs(vTo.vy);

    if (fromHorizontal && toHorizontal) {
      const midX = (p1.x + p2.x) / 2;
      pts.push({ x: midX, y: p1.y }, { x: midX, y: p2.y });
    } else if (!fromHorizontal && !toHorizontal) {
      const midY = (p1.y + p2.y) / 2;
      pts.push({ x: p1.x, y: midY }, { x: p2.x, y: midY });
    } else if (fromHorizontal && !toHorizontal) {
      pts.push({ x: p2.x, y: p1.y });
    } else {
      pts.push({ x: p1.x, y: p2.y });
    }

    pts.push(p2, { x: to.x, y: to.y });

    const midSegIdx = Math.floor(pts.length / 2);
    const ma = pts[midSegIdx - 1];
    const mb = pts[midSegIdx];

    return {
      d: buildRoundedPolylinePath(pts, 10),
      midX: (ma.x + mb.x) / 2,
      midY: (ma.y + mb.y) / 2,
      midAngle: (Math.atan2(mb.y - ma.y, mb.x - ma.x) * 180) / Math.PI,
    };
  }

  // Smooth cubic Bézier (ideal for flexible lab hoses & smooth process lines)
  const handleLen = Math.min(140, Math.max(36, dist * 0.42));
  const vFrom =
    from.angle !== undefined
      ? angleToVec(from.angle)
      : { vx: dx / (dist || 1), vy: dy / (dist || 1) };
  const vTo =
    to.angle !== undefined
      ? angleToVec(to.angle)
      : { vx: -dx / (dist || 1), vy: -dy / (dist || 1) };

  // Subtle gravity sag for flexible hoses
  const sag = isFlexibleHose ? Math.min(34, dist * 0.12) : 0;

  const cp1x = from.x + vFrom.vx * handleLen;
  const cp1y = from.y + vFrom.vy * handleLen + sag;
  const cp2x = to.x + vTo.vx * handleLen;
  const cp2y = to.y + vTo.vy * handleLen + sag;

  // Evaluate cubic Bézier at t = 0.5 for label / arrow placement
  const midX = 0.125 * from.x + 0.375 * cp1x + 0.375 * cp2x + 0.125 * to.x;
  const midY = 0.125 * from.y + 0.375 * cp1y + 0.375 * cp2y + 0.125 * to.y;
  const tx = 0.75 * (cp2x - cp1x) + 0.75 * (to.x - from.x) * 0.33;
  const ty = 0.75 * (cp2y - cp1y) + 0.75 * (to.y - from.y) * 0.33;

  return {
    d: `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${to.x.toFixed(1)} ${to.y.toFixed(1)}`,
    midX,
    midY,
    midAngle: (Math.atan2(ty, tx) * 180) / Math.PI,
  };
}
