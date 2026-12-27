import type {
  CustomEquipmentDef,
  EquipmentNode,
  JointSize,
  PortDefinition,
  WorldPort,
} from '../types/scene';
import { angularDistanceDeg, distance, getNodeWorldPorts, type CatalogLookup } from './geometry';

export type JointCompatibility = 'exact' | 'standard-length-warning' | 'incompatible';

export interface SnapMatch {
  dx: number;
  dy: number;
  movingPort: WorldPort;
  targetPort: WorldPort;
  distance: number;
  compatible: boolean;
  compatibilityLevel: JointCompatibility;
  reason?: string;
}

export interface PhysicalMate {
  portA: WorldPort;
  portB: WorldPort;
  distance: number;
  kind: 'ground-joint' | 'probe' | 'clamp' | 'same-gender-joint';
  sizeMismatch: boolean;
  standardLengthWarning: boolean;
  angleMismatch: boolean;
}

export function snapValueToGrid(val: number, gridSize = 20): number {
  return Math.round(val / gridSize) * gridSize;
}

/**
 * Evaluates real-world compatibility between two ground-glass joints:
 * - Same exact code (e.g. 24/40 & 24/40) -> 'exact'
 * - Either is plain 'liso' or unspecified -> 'exact'
 * - Conical vs Spherical (S18/9 vs 24/40) -> 'incompatible'
 * - Same nominal diameter, different length standard (ASTM vs ISO/DIN, e.g. 24/40 vs 24/29, 14/20 vs 14/23, 19/22 vs 19/26, 29/42 vs 29/32) -> 'standard-length-warning'
 * - Different nominal diameters -> 'incompatible'
 */
export function compareJointSizes(a?: JointSize, b?: JointSize): JointCompatibility {
  if (!a || !b || a === 'liso' || b === 'liso' || a === b) return 'exact';

  const isSphA = a.startsWith('S');
  const isSphB = b.startsWith('S');
  if (isSphA !== isSphB) return 'incompatible';
  if (isSphA && isSphB) return a === b ? 'exact' : 'incompatible';

  const diamA = a.split('/')[0];
  const diamB = b.split('/')[0];
  if (diamA === diamB) return 'standard-length-warning';
  return 'incompatible';
}

export function evaluatePhysicalSnap(
  a: PortDefinition,
  b: PortDefinition,
): {
  snappable: boolean;
  compatible: boolean;
  compatibilityLevel: JointCompatibility;
  reason?: string;
} {
  const isMaleA = a.kind === 'ground-joint-male';
  const isFemaleA = a.kind === 'ground-joint-female';
  const isMaleB = b.kind === 'ground-joint-male';
  const isFemaleB = b.kind === 'ground-joint-female';

  if ((isMaleA && isFemaleB) || (isFemaleA && isMaleB)) {
    const level = compareJointSizes(a.jointSize, b.jointSize);
    if (level === 'exact') {
      return { snappable: true, compatible: true, compatibilityLevel: 'exact' };
    }
    if (level === 'standard-length-warning') {
      return {
        snappable: true,
        compatible: false,
        compatibilityLevel: 'standard-length-warning',
        reason: `Norma distinta (${a.jointSize} vs ${b.jointSize})`,
      };
    }
    return {
      snappable: true,
      compatible: false,
      compatibilityLevel: 'incompatible',
      reason: `Esmerilados distintos (${a.jointSize} vs ${b.jointSize})`,
    };
  }

  if ((isMaleA && isMaleB) || (isFemaleA && isFemaleB)) {
    return {
      snappable: true,
      compatible: false,
      compatibilityLevel: 'incompatible',
      reason: 'Acople incompatible (mismo género)',
    };
  }

  if (
    (a.kind === 'probe' && (b.kind === 'ground-joint-female' || b.kind === 'probe')) ||
    (b.kind === 'probe' && (a.kind === 'ground-joint-female' || a.kind === 'probe'))
  ) {
    return { snappable: true, compatible: true, compatibilityLevel: 'exact' };
  }

  if (a.kind === 'clamp' && b.kind === 'clamp') {
    return { snappable: true, compatible: true, compatibilityLevel: 'exact' };
  }

  return { snappable: false, compatible: false, compatibilityLevel: 'incompatible' };
}

export function canConnectWithTubing(a: PortDefinition, b: PortDefinition): boolean {
  if (a.kind === 'clamp' || b.kind === 'clamp') return false;
  return true;
}

export function findBestPortSnap(
  movingNode: EquipmentNode,
  allNodes: EquipmentNode[],
  excludeNodeIds: Set<string>,
  lookup: CatalogLookup,
  customMap: Record<string, CustomEquipmentDef>,
  threshold = 24,
): SnapMatch | null {
  const movingPorts = getNodeWorldPorts(movingNode, lookup, customMap);
  if (movingPorts.length === 0) return null;

  let best: SnapMatch | null = null;

  for (const other of allNodes) {
    if (excludeNodeIds.has(other.id)) continue;
    const targetPorts = getNodeWorldPorts(other, lookup, customMap);
    for (const mp of movingPorts) {
      for (const tp of targetPorts) {
        const check = evaluatePhysicalSnap(mp, tp);
        if (!check.snappable) continue;
        const dist = distance(mp.worldX, mp.worldY, tp.worldX, tp.worldY);
        if (dist <= threshold && (!best || dist < best.distance)) {
          best = {
            dx: tp.worldX - mp.worldX,
            dy: tp.worldY - mp.worldY,
            movingPort: mp,
            targetPort: tp,
            distance: dist,
            compatible: check.compatible,
            compatibilityLevel: check.compatibilityLevel,
            reason: check.reason,
          };
        }
      }
    }
  }

  return best;
}

export function detectPhysicalMates(
  nodes: EquipmentNode[],
  lookup: CatalogLookup,
  customMap: Record<string, CustomEquipmentDef>,
  tolerance = 11,
): PhysicalMate[] {
  const portsByNode = new Map<string, WorldPort[]>();
  for (const node of nodes) {
    portsByNode.set(node.id, getNodeWorldPorts(node, lookup, customMap));
  }

  const mates: PhysicalMate[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const portsA = portsByNode.get(nodes[i].id) ?? [];
    for (let j = i + 1; j < nodes.length; j++) {
      const portsB = portsByNode.get(nodes[j].id) ?? [];
      for (const pa of portsA) {
        for (const pb of portsB) {
          const d = distance(pa.worldX, pa.worldY, pb.worldX, pb.worldY);
          if (d > tolerance) continue;

          const isMaleA = pa.kind === 'ground-joint-male';
          const isFemaleA = pa.kind === 'ground-joint-female';
          const isMaleB = pb.kind === 'ground-joint-male';
          const isFemaleB = pb.kind === 'ground-joint-female';

          if ((isMaleA && isFemaleB) || (isFemaleA && isMaleB)) {
            const cmp = compareJointSizes(pa.jointSize, pb.jointSize);
            // Physically, mated male/female ground joints must face opposite directions (~180° apart)
            const diffFromOpposite = Math.abs(angularDistanceDeg(pa.worldAngle, pb.worldAngle) - 180);
            const isPlain = pa.jointSize === 'liso' || pb.jointSize === 'liso';
            mates.push({
              portA: pa,
              portB: pb,
              distance: d,
              kind: 'ground-joint',
              sizeMismatch: cmp === 'incompatible',
              standardLengthWarning: cmp === 'standard-length-warning',
              angleMismatch: !isPlain && diffFromOpposite > 44,
            });
          } else if ((isMaleA && isMaleB) || (isFemaleA && isFemaleB)) {
            mates.push({
              portA: pa,
              portB: pb,
              distance: d,
              kind: 'same-gender-joint',
              sizeMismatch: false,
              standardLengthWarning: false,
              angleMismatch: false,
            });
          } else if (
            (pa.kind === 'probe' && (pb.kind === 'ground-joint-female' || pb.kind === 'probe')) ||
            (pb.kind === 'probe' && (pa.kind === 'ground-joint-female' || pa.kind === 'probe'))
          ) {
            mates.push({
              portA: pa,
              portB: pb,
              distance: d,
              kind: 'probe',
              sizeMismatch: false,
              standardLengthWarning: false,
              angleMismatch: false,
            });
          } else if (pa.kind === 'clamp' && pb.kind === 'clamp') {
            mates.push({
              portA: pa,
              portB: pb,
              distance: d,
              kind: 'clamp',
              sizeMismatch: false,
              standardLengthWarning: false,
              angleMismatch: false,
            });
          }
        }
      }
    }
  }

  return mates;
}
