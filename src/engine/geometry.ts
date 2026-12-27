import type {
  Annotation,
  CatalogEquipmentDef,
  Connection,
  CustomEquipmentDef,
  EquipmentNode,
  PortDefinition,
  WorldPort,
} from '../types/scene';
import { computeConnectionRoute } from './routing';

export interface Size {
  width: number;
  height: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type CatalogLookup = (type: string) => CatalogEquipmentDef | undefined;

export function getCustomId(type: string): string | null {
  return type.startsWith('custom:') ? type.slice('custom:'.length) : null;
}

export function getBaseNodeSize(
  node: EquipmentNode,
  lookup: CatalogLookup,
  customMap: Record<string, CustomEquipmentDef>,
): Size {
  const customId = getCustomId(node.type);
  if (customId) {
    const def = customMap[customId];
    if (def) return { width: def.width, height: def.height };
    return { width: 100, height: 100 };
  }
  const def = lookup(node.type);
  if (!def) return { width: 100, height: 100 };
  return def.getSize(node.params);
}

export function getScaledNodeSize(
  node: EquipmentNode,
  lookup: CatalogLookup,
  customMap: Record<string, CustomEquipmentDef>,
): Size {
  const base = getBaseNodeSize(node, lookup, customMap);
  return {
    width: base.width * node.scale,
    height: base.height * node.scale,
  };
}

export function getBaseNodePorts(
  node: EquipmentNode,
  lookup: CatalogLookup,
  customMap: Record<string, CustomEquipmentDef>,
): PortDefinition[] {
  const customId = getCustomId(node.type);
  if (customId) {
    return customMap[customId]?.ports ?? [];
  }
  const def = lookup(node.type);
  if (!def) return [];
  return def.getPorts(node.params);
}

export function normalizeAngle(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

export function localToWorldPoint(
  node: EquipmentNode,
  localX: number,
  localY: number,
  baseSize: Size,
): { x: number; y: number } {
  const fx = node.flipX ? baseSize.width - localX : localX;
  const fy = node.flipY ? baseSize.height - localY : localY;
  const sx = fx * node.scale;
  const sy = fy * node.scale;
  const cx = (baseSize.width * node.scale) / 2;
  const cy = (baseSize.height * node.scale) / 2;
  const dx = sx - cx;
  const dy = sy - cy;
  const rad = (node.rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: node.x + cx + (dx * cos - dy * sin),
    y: node.y + cy + (dx * sin + dy * cos),
  };
}

export function localToWorldAngle(node: EquipmentNode, localAngle: number): number {
  const rad = (localAngle * Math.PI) / 180;
  const vx = node.flipX ? -Math.cos(rad) : Math.cos(rad);
  const vy = node.flipY ? -Math.sin(rad) : Math.sin(rad);
  const reflectedDeg = (Math.atan2(vy, vx) * 180) / Math.PI;
  return normalizeAngle(reflectedDeg + node.rotation);
}

/**
 * Returns minimal angular difference in degrees between two angles in [0, 180].
 */
export function angularDistanceDeg(a: number, b: number): number {
  const diff = Math.abs(normalizeAngle(a) - normalizeAngle(b));
  return diff > 180 ? 360 - diff : diff;
}

export function getNodeWorldPorts(
  node: EquipmentNode,
  lookup: CatalogLookup,
  customMap: Record<string, CustomEquipmentDef>,
): WorldPort[] {
  const baseSize = getBaseNodeSize(node, lookup, customMap);
  const localPorts = getBaseNodePorts(node, lookup, customMap);
  return localPorts.map((port) => {
    const pt = localToWorldPoint(node, port.x, port.y, baseSize);
    return {
      ...port,
      nodeId: node.id,
      worldX: pt.x,
      worldY: pt.y,
      worldAngle: localToWorldAngle(node, port.angle),
    };
  });
}

export function getNodeWorldBounds(
  node: EquipmentNode,
  lookup: CatalogLookup,
  customMap: Record<string, CustomEquipmentDef>,
): Rect {
  const base = getBaseNodeSize(node, lookup, customMap);
  const corners = [
    localToWorldPoint(node, 0, 0, base),
    localToWorldPoint(node, base.width, 0, base),
    localToWorldPoint(node, base.width, base.height, base),
    localToWorldPoint(node, 0, base.height, base),
  ];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const c of corners) {
    if (c.x < minX) minX = c.x;
    if (c.y < minY) minY = c.y;
    if (c.x > maxX) maxX = c.x;
    if (c.y > maxY) maxY = c.y;
  }
  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

export function getAnnotationBounds(ann: Annotation): Rect {
  if (ann.kind === 'line' || ann.kind === 'arrow') {
    const x2 = ann.x2 ?? ann.x + ann.width;
    const y2 = ann.y2 ?? ann.y + ann.height;
    const minX = Math.min(ann.x, x2);
    const minY = Math.min(ann.y, y2);
    return {
      x: minX,
      y: minY,
      width: Math.max(12, Math.abs(x2 - ann.x)),
      height: Math.max(12, Math.abs(y2 - ann.y)),
    };
  }
  return {
    x: ann.x,
    y: ann.y,
    width: Math.max(24, ann.width),
    height: Math.max(20, ann.height),
  };
}

export function getSceneBounds(
  nodes: EquipmentNode[],
  annotations: Annotation[],
  lookup: CatalogLookup,
  customMap: Record<string, CustomEquipmentDef>,
  connections: Connection[] = [],
): Rect | null {
  if (nodes.length === 0 && annotations.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const portsByNode = new Map<string, WorldPort[]>();
  for (const node of nodes) {
    const b = getNodeWorldBounds(node, lookup, customMap);
    minX = Math.min(minX, b.x);
    minY = Math.min(minY, b.y);
    maxX = Math.max(maxX, b.x + b.width);
    maxY = Math.max(maxY, b.y + b.height + (node.showLabel && node.label ? 24 : 0));
    if (connections.length > 0) {
      portsByNode.set(node.id, getNodeWorldPorts(node, lookup, customMap));
    }
  }

  for (const ann of annotations) {
    const b = getAnnotationBounds(ann);
    minX = Math.min(minX, b.x);
    minY = Math.min(minY, b.y);
    maxX = Math.max(maxX, b.x + b.width);
    maxY = Math.max(maxY, b.y + b.height);
  }

  // Include connection curve extents & free ends so SVG/PNG export never clips hoses
  for (const conn of connections) {
    const pFrom = portsByNode.get(conn.fromNodeId)?.find((p) => p.id === conn.fromPortId);
    if (!pFrom) continue;
    const pTo =
      conn.toNodeId && conn.toPortId
        ? portsByNode.get(conn.toNodeId)?.find((p) => p.id === conn.toPortId)
        : undefined;
    const toEnd = pTo
      ? { x: pTo.worldX, y: pTo.worldY, angle: pTo.worldAngle }
      : conn.freeEnd
        ? { x: conn.freeEnd.x, y: conn.freeEnd.y }
        : null;
    if (!toEnd) continue;

    const route = computeConnectionRoute(
      { x: pFrom.worldX, y: pFrom.worldY, angle: pFrom.worldAngle },
      toEnd,
      conn.routeStyle,
      conn.kind === 'hose',
    );
    const pts = [
      { x: pFrom.worldX, y: pFrom.worldY },
      { x: toEnd.x, y: toEnd.y },
      { x: route.midX, y: route.midY },
    ];
    for (const pt of pts) {
      minX = Math.min(minX, pt.x - 16);
      minY = Math.min(minY, pt.y - 16);
      maxX = Math.max(maxX, pt.x + 16);
      maxY = Math.max(maxY, pt.y + 16);
    }
  }

  return {
    x: minX,
    y: minY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
  };
}

export function distance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.hypot(x2 - x1, y2 - y1);
}

export function rectsIntersect(a: Rect, b: Rect): boolean {
  return (
    a.x <= b.x + b.width &&
    a.x + a.width >= b.x &&
    a.y <= b.y + b.height &&
    a.y + a.height >= b.y
  );
}
