import type {
  Connection,
  CustomEquipmentDef,
  EquipmentNode,
  WorldPort,
} from '../types/scene';
import {
  getNodeWorldBounds,
  getNodeWorldPorts,
  type CatalogLookup,
  type Rect,
} from './geometry';
import { detectPhysicalMates, type PhysicalMate } from './snapping';

export interface GraphEdge {
  fromNodeId: string;
  fromPortId: string;
  toNodeId: string;
  toPortId: string;
  source: 'connection' | 'physical';
  connectionId?: string;
  isCoolantEdge: boolean;
}

export interface LabGraph {
  nodeMap: Map<string, EquipmentNode>;
  portsByNode: Map<string, WorldPort[]>;
  boundsByNode: Map<string, Rect>;
  occupiedPorts: Set<string>; // `${nodeId}:${portId}`
  physicalMates: PhysicalMate[];
  edges: GraphEdge[];
  heatedNodeIds: Set<string>;
}

export function portKey(nodeId: string, portId: string): string {
  return `${nodeId}:${portId}`;
}

function isCoolantPort(port?: WorldPort): boolean {
  return port?.role === 'coolant-in' || port?.role === 'coolant-out';
}

export function buildLabGraph(
  nodes: EquipmentNode[],
  connections: Connection[],
  lookup: CatalogLookup,
  customMap: Record<string, CustomEquipmentDef>,
): LabGraph {
  const nodeMap = new Map<string, EquipmentNode>();
  const portsByNode = new Map<string, WorldPort[]>();
  const boundsByNode = new Map<string, Rect>();
  const occupiedPorts = new Set<string>();
  const edges: GraphEdge[] = [];

  for (const node of nodes) {
    nodeMap.set(node.id, node);
    portsByNode.set(node.id, getNodeWorldPorts(node, lookup, customMap));
    boundsByNode.set(node.id, getNodeWorldBounds(node, lookup, customMap));
  }

  const findPort = (nodeId: string, portId: string): WorldPort | undefined =>
    portsByNode.get(nodeId)?.find((p) => p.id === portId);

  // Explicit connections
  for (const conn of connections) {
    occupiedPorts.add(portKey(conn.fromNodeId, conn.fromPortId));
    if (conn.toNodeId && conn.toPortId) {
      occupiedPorts.add(portKey(conn.toNodeId, conn.toPortId));
      const pFrom = findPort(conn.fromNodeId, conn.fromPortId);
      const pTo = findPort(conn.toNodeId, conn.toPortId);
      const isCoolant =
        conn.fluid === 'water-cold' ||
        conn.fluid === 'water-hot' ||
        isCoolantPort(pFrom) ||
        isCoolantPort(pTo);

      edges.push({
        fromNodeId: conn.fromNodeId,
        fromPortId: conn.fromPortId,
        toNodeId: conn.toNodeId,
        toPortId: conn.toPortId,
        source: 'connection',
        connectionId: conn.id,
        isCoolantEdge: isCoolant,
      });
    }
  }

  // Direct physical port contacts (snapped glassware, inserted probes, clamps)
  const physicalMates = detectPhysicalMates(nodes, lookup, customMap, 12);
  for (const mate of physicalMates) {
    occupiedPorts.add(portKey(mate.portA.nodeId, mate.portA.id));
    occupiedPorts.add(portKey(mate.portB.nodeId, mate.portB.id));
    if (mate.kind === 'clamp') continue;

    edges.push({
      fromNodeId: mate.portA.nodeId,
      fromPortId: mate.portA.id,
      toNodeId: mate.portB.nodeId,
      toPortId: mate.portB.id,
      source: 'physical',
      isCoolantEdge: isCoolantPort(mate.portA) || isCoolantPort(mate.portB),
    });
  }

  // Detect heated vessels sitting on/above upright active heat sources (thermal convection rises!)
  const heatedNodeIds = new Set<string>();
  const activeHeaters = nodes.filter((n) => {
    const def = lookup(n.type);
    const normRot = ((n.rotation % 360) + 360) % 360;
    const isInverted = Boolean(n.flipY) !== (normRot > 110 && normRot < 250);
    return (
      def?.meta?.isHeatSource &&
      n.params.isOn !== false &&
      n.params.variant !== 'ice-bath' &&
      !isInverted
    );
  });

  for (const vessel of nodes) {
    const def = lookup(vessel.type);
    if (!def?.meta?.isVessel) continue;
    const vb = boundsByNode.get(vessel.id);
    if (!vb) continue;
    const vCx = vb.x + vb.width / 2;
    const vCy = vb.y + vb.height / 2;
    const vBottom = vb.y + vb.height;

    for (const heater of activeHeaters) {
      if (heater.id === vessel.id) continue;
      const hb = boundsByNode.get(heater.id);
      if (!hb) continue;
      const hCx = hb.x + hb.width / 2;
      const horizOverlap = Math.abs(vCx - hCx) < (vb.width + hb.width) * 0.48;
      // Vessel must be above the heater (convection heat transfer goes upward)
      const sitsAbove =
        vCy < hb.y + hb.height * 0.65 &&
        vBottom >= hb.y - 42 &&
        vBottom <= hb.y + hb.height + 24;
      if (horizOverlap && sitsAbove) {
        heatedNodeIds.add(vessel.id);
        break;
      }
    }
  }

  return {
    nodeMap,
    portsByNode,
    boundsByNode,
    occupiedPorts,
    physicalMates,
    edges,
    heatedNodeIds,
  };
}

/**
 * Returns connected components traversing only process/vapor/glassware edges (not coolant jacket hoses).
 */
export function getProcessComponents(graph: LabGraph): Set<string>[] {
  const adj = new Map<string, Set<string>>();
  for (const id of graph.nodeMap.keys()) {
    adj.set(id, new Set());
  }

  for (const edge of graph.edges) {
    if (edge.isCoolantEdge) continue;
    adj.get(edge.fromNodeId)?.add(edge.toNodeId);
    adj.get(edge.toNodeId)?.add(edge.fromNodeId);
  }

  const visited = new Set<string>();
  const components: Set<string>[] = [];

  for (const id of graph.nodeMap.keys()) {
    if (visited.has(id)) continue;
    const comp = new Set<string>();
    const queue = [id];
    visited.add(id);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      comp.add(cur);
      for (const next of adj.get(cur) ?? []) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    components.push(comp);
  }

  return components;
}
