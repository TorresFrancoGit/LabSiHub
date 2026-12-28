import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { getCatalogDef, renderEquipmentGraphics } from '../../catalog/registry';
import { SharedSvgDefs } from '../../catalog/svgPrimitives';
import {
  distance,
  getAnnotationBounds,
  getBaseNodeSize,
  getNodeWorldBounds,
  getNodeWorldPorts,
  normalizeAngle,
  rectsIntersect,
  type Rect,
} from '../../engine/geometry';
import { computeConnectionRoute } from '../../engine/routing';
import { computeWheelZoom } from '../../engine/zoom';
import {
  canConnectWithTubing,
  detectPhysicalMates,
  findBestPortSnap,
  snapValueToGrid,
  type SnapMatch,
} from '../../engine/snapping';
import { useI18n } from '../../i18n';
import { useCanvasStore } from '../../store/useCanvasStore';
import type {
  Annotation,
  FluidType,
  PortKind,
  RouteStyle,
  WorldPort,
} from '../../types/scene';

interface LabCanvasProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
}

const PORT_COLORS: Record<PortKind, string> = {
  'ground-joint-male': '#0284c7',
  'ground-joint-female': '#4f46e5',
  'hose-barb': '#0891b2',
  'process-in': '#0d9488',
  'process-out': '#0f766e',
  'process-bi': '#14b8a6',
  probe: '#9333ea',
  clamp: '#d97706',
};

function inferFluidAndStyle(port: WorldPort): {
  fluid: FluidType;
  routeStyle: RouteStyle;
  kind: 'hose' | 'pipe';
} {
  if (port.role === 'coolant-in') return { fluid: 'water-cold', routeStyle: 'bezier', kind: 'hose' };
  if (port.role === 'coolant-out') return { fluid: 'water-hot', routeStyle: 'bezier', kind: 'hose' };
  if (port.role === 'vacuum') return { fluid: 'vacuum', routeStyle: 'bezier', kind: 'hose' };
  if (port.role === 'gas') return { fluid: 'gas', routeStyle: 'bezier', kind: 'hose' };
  if (port.role === 'vapor') return { fluid: 'vapor', routeStyle: 'bezier', kind: 'hose' };
  if (port.kind === 'process-in' || port.kind === 'process-out' || port.kind === 'process-bi') {
    return { fluid: 'process', routeStyle: 'orthogonal', kind: 'pipe' };
  }
  return { fluid: 'generic', routeStyle: 'bezier', kind: 'hose' };
}

type DragInteraction =
  | { type: 'pan'; startClientX: number; startClientY: number; startVpX: number; startVpY: number }
  | {
      type: 'move';
      startWorldX: number;
      startWorldY: number;
      primaryNodeId: string | null;
      initialNodes: Record<string, { x: number; y: number }>;
      initialAnns: Record<string, { x: number; y: number; x2?: number; y2?: number }>;
    }
  | { type: 'rotate'; nodeId: string; centerX: number; centerY: number }
  | {
      type: 'resize-ann';
      annId: string;
      handle: 'br' | 'start' | 'end';
      origX: number;
      origY: number;
    }
  | { type: 'marquee'; startWorldX: number; startWorldY: number; curWorldX: number; curWorldY: number }
  | {
      type: 'connect';
      fromPort: WorldPort;
      curWorldX: number;
      curWorldY: number;
      hoverTarget: WorldPort | null;
      moved: boolean;
    }
  | {
      type: 'reconnect-end';
      connId: string;
      fromPort: WorldPort;
      curWorldX: number;
      curWorldY: number;
      hoverTarget: WorldPort | null;
    }
  | {
      type: 'draw-ann';
      kind: Annotation['kind'];
      startWorldX: number;
      startWorldY: number;
      curWorldX: number;
      curWorldY: number;
    };

export const LabCanvas: React.FC<LabCanvasProps> = ({ svgRef }) => {
  const { t } = useI18n();
  const nodes = useCanvasStore((s) => s.nodes);
  const connections = useCanvasStore((s) => s.connections);
  const annotations = useCanvasStore((s) => s.annotations);
  const customEquipment = useCanvasStore((s) => s.customEquipment);
  const sharedCustomEquipment = useCanvasStore((s) => s.sharedCustomEquipment);

  const selectedNodeIds = useCanvasStore((s) => s.selectedNodeIds);
  const selectedConnectionIds = useCanvasStore((s) => s.selectedConnectionIds);
  const selectedAnnotationIds = useCanvasStore((s) => s.selectedAnnotationIds);
  const highlightedNodeIds = useCanvasStore((s) => s.highlightedNodeIds);
  const highlightedConnectionIds = useCanvasStore((s) => s.highlightedConnectionIds);

  const tool = useCanvasStore((s) => s.tool);
  const setTool = useCanvasStore((s) => s.setTool);
  const viewport = useCanvasStore((s) => s.viewport);
  const setViewport = useCanvasStore((s) => s.setViewport);
  const gridStyle = useCanvasStore((s) => s.gridStyle);
  const snapToGrid = useCanvasStore((s) => s.snapToGrid);
  const magneticSnap = useCanvasStore((s) => s.magneticSnap);
  const showPorts = useCanvasStore((s) => s.showPorts);
  const animateFlow = useCanvasStore((s) => s.animateFlow);

  const pushHistory = useCanvasStore((s) => s.pushHistory);
  const addNode = useCanvasStore((s) => s.addNode);
  const updateNode = useCanvasStore((s) => s.updateNode);
  const setNodePositions = useCanvasStore((s) => s.setNodePositions);
  const setAnnotationPositions = useCanvasStore((s) => s.setAnnotationPositions);
  const addConnection = useCanvasStore((s) => s.addConnection);
  const updateConnection = useCanvasStore((s) => s.updateConnection);
  const addAnnotation = useCanvasStore((s) => s.addAnnotation);
  const updateAnnotation = useCanvasStore((s) => s.updateAnnotation);
  const selectOnlyNode = useCanvasStore((s) => s.selectOnlyNode);
  const selectOnlyConnection = useCanvasStore((s) => s.selectOnlyConnection);
  const selectOnlyAnnotation = useCanvasStore((s) => s.selectOnlyAnnotation);
  const setSelection = useCanvasStore((s) => s.setSelection);
  const clearSelection = useCanvasStore((s) => s.clearSelection);
  const rotateSelected = useCanvasStore((s) => s.rotateSelected);
  const flipSelectedX = useCanvasStore((s) => s.flipSelectedX);
  const flipSelectedY = useCanvasStore((s) => s.flipSelectedY);
  const duplicateSelected = useCanvasStore((s) => s.duplicateSelected);
  const deleteSelected = useCanvasStore((s) => s.deleteSelected);

  const [interaction, setInteraction] = useState<DragInteraction | null>(null);
  const [stickyConnect, setStickyConnect] = useState<{
    fromPort: WorldPort;
    curWorldX: number;
    curWorldY: number;
    hoverTarget: WorldPort | null;
  } | null>(null);
  const [spacePressed, setSpacePressed] = useState(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [hoveredPort, setHoveredPort] = useState<WorldPort | null>(null);
  const [activeSnap, setActiveSnap] = useState<SnapMatch | null>(null);
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const customMap = useMemo(
    () =>
      Object.fromEntries(
        [...customEquipment, ...sharedCustomEquipment].map((c) => [c.id, c]),
      ),
    [customEquipment, sharedCustomEquipment],
  );

  const portsByNode = useMemo(() => {
    const map = new Map<string, WorldPort[]>();
    for (const node of nodes) {
      map.set(node.id, getNodeWorldPorts(node, getCatalogDef, customMap));
    }
    return map;
  }, [nodes, customMap]);

  const allWorldPorts = useMemo(() => {
    const list: WorldPort[] = [];
    for (const listForNode of portsByNode.values()) list.push(...listForNode);
    return list;
  }, [portsByNode]);

  const physicalMates = useMemo(
    () => detectPhysicalMates(nodes, getCatalogDef, customMap, 12),
    [nodes, customMap],
  );

  const clientToWorld = useCallback(
    (clientX: number, clientY: number) => {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return { x: clientX, y: clientY };
      return {
        x: (clientX - rect.left - viewport.x) / viewport.zoom,
        y: (clientY - rect.top - viewport.y) / viewport.zoom,
      };
    },
    [svgRef, viewport.x, viewport.y, viewport.zoom],
  );

  const findPortNear = useCallback(
    (worldX: number, worldY: number, fromPort: WorldPort): WorldPort | null => {
      let bestTarget: WorldPort | null = null;
      let bestDist = 24;
      for (const p of allWorldPorts) {
        if (p.nodeId === fromPort.nodeId && p.id === fromPort.id) continue;
        if (!canConnectWithTubing(fromPort, p)) continue;
        const d = distance(worldX, worldY, p.worldX, p.worldY);
        if (d < bestDist) {
          bestDist = d;
          bestTarget = p;
        }
      }
      return bestTarget;
    },
    [allWorldPorts],
  );

  // Spacebar temporary pan & Escape clears sticky connect
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStickyConnect(null);
      }
      if (e.code === 'Space' && !e.repeat) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        setSpacePressed(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpacePressed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const handleWheel = useCallback(
    (e: React.WheelEvent<SVGSVGElement>) => {
      e.preventDefault();
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return;
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const next = computeWheelZoom(viewport, e.deltaY, e.ctrlKey, mouseX, mouseY);
      setViewport(next);
    },
    [svgRef, viewport, setViewport],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const eqType = e.dataTransfer.getData('application/x-labsihub-type');
      if (!eqType) return;
      const pt = clientToWorld(e.clientX, e.clientY);

      let defaultParams = {};
      let baseW = 100;
      let baseH = 100;
      if (eqType.startsWith('custom:')) {
        const c = customMap[eqType.slice('custom:'.length)];
        if (c) {
          baseW = c.width;
          baseH = c.height;
        }
      } else {
        const def = getCatalogDef(eqType);
        if (!def) return;
        defaultParams = def.defaultParams;
        const sz = def.getSize(def.defaultParams);
        baseW = sz.width;
        baseH = sz.height;
      }

      let x = pt.x - baseW / 2;
      let y = pt.y - baseH / 2;
      if (snapToGrid) {
        x = snapValueToGrid(x);
        y = snapValueToGrid(y);
      }
      const newId = addNode(eqType, x, y, defaultParams);
      if (magneticSnap) {
        const freshNodes = useCanvasStore.getState().nodes;
        const created = freshNodes.find((n) => n.id === newId);
        if (created) {
          const snap = findBestPortSnap(
            created,
            freshNodes,
            new Set([newId]),
            getCatalogDef,
            customMap,
            26,
          );
          if (snap) {
            setNodePositions({ [newId]: { x: created.x + snap.dx, y: created.y + snap.dy } });
          }
        }
      }
    },
    [clientToWorld, customMap, snapToGrid, addNode, magneticSnap, setNodePositions],
  );

  const handleCanvasPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (editingAnnId) setEditingAnnId(null);

    if (stickyConnect) {
      setStickyConnect(null);
      return;
    }

    if (e.button === 1 || tool === 'pan' || spacePressed) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setInteraction({
        type: 'pan',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startVpX: viewport.x,
        startVpY: viewport.y,
      });
      return;
    }

    if (e.button !== 0) return;
    const world = clientToWorld(e.clientX, e.clientY);

    if (tool === 'text') {
      const id = addAnnotation({
        kind: 'text',
        x: world.x,
        y: world.y,
        width: 180,
        height: 28,
        text: t.canvas.newLabelDefault,
        strokeColor: '#0f172a',
        fillColor: 'transparent',
        fontSize: 14,
      });
      setEditingAnnId(id);
      setTool('select');
      return;
    }

    if (
      tool === 'rect' ||
      tool === 'ellipse' ||
      tool === 'arrow' ||
      tool === 'line' ||
      tool === 'zone'
    ) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setInteraction({
        type: 'draw-ann',
        kind: tool,
        startWorldX: world.x,
        startWorldY: world.y,
        curWorldX: world.x,
        curWorldY: world.y,
      });
      return;
    }

    clearSelection();
    e.currentTarget.setPointerCapture(e.pointerId);
    setInteraction({
      type: 'marquee',
      startWorldX: world.x,
      startWorldY: world.y,
      curWorldX: world.x,
      curWorldY: world.y,
    });
  };

  const handleNodePointerDown = (e: React.PointerEvent, nodeId: string) => {
    if (e.button === 1 || tool === 'pan' || spacePressed) return;
    e.stopPropagation();
    if (editingAnnId) setEditingAnnId(null);
    if (stickyConnect) {
      setStickyConnect(null);
      return;
    }

    const alreadySelected = selectedNodeIds.includes(nodeId);
    if (!alreadySelected || e.shiftKey) {
      selectOnlyNode(nodeId, e.shiftKey);
    }

    if (tool !== 'select' && tool !== 'connect') return;

    const world = clientToWorld(e.clientX, e.clientY);
    const state = useCanvasStore.getState();
    const movingNodeIds = state.selectedNodeIds.includes(nodeId)
      ? state.selectedNodeIds
      : [nodeId];
    const movingAnnIds = state.selectedAnnotationIds;

    const initialNodes: Record<string, { x: number; y: number }> = {};
    for (const id of movingNodeIds) {
      const n = state.nodes.find((x) => x.id === id);
      if (n && !n.locked) initialNodes[id] = { x: n.x, y: n.y };
    }
    const initialAnns: Record<string, { x: number; y: number; x2?: number; y2?: number }> = {};
    for (const id of movingAnnIds) {
      const a = state.annotations.find((x) => x.id === id);
      if (a) initialAnns[id] = { x: a.x, y: a.y, x2: a.x2, y2: a.y2 };
    }

    pushHistory();
    svgRef.current?.setPointerCapture(e.pointerId);
    setInteraction({
      type: 'move',
      startWorldX: world.x,
      startWorldY: world.y,
      primaryNodeId: nodeId,
      initialNodes,
      initialAnns,
    });
  };

  const handleRotatePointerDown = (e: React.PointerEvent, nodeId: string, centerX: number, centerY: number) => {
    e.stopPropagation();
    pushHistory();
    svgRef.current?.setPointerCapture(e.pointerId);
    setInteraction({ type: 'rotate', nodeId, centerX, centerY });
  };

  const handleAnnotationPointerDown = (e: React.PointerEvent, annId: string) => {
    if (e.button === 1 || tool === 'pan' || spacePressed) return;
    e.stopPropagation();
    if (stickyConnect) setStickyConnect(null);

    selectOnlyAnnotation(annId, e.shiftKey);
    const world = clientToWorld(e.clientX, e.clientY);
    const state = useCanvasStore.getState();
    const movingAnns = state.selectedAnnotationIds.includes(annId)
      ? state.selectedAnnotationIds
      : [annId];
    const initialAnns: Record<string, { x: number; y: number; x2?: number; y2?: number }> = {};
    for (const id of movingAnns) {
      const a = state.annotations.find((x) => x.id === id);
      if (a) initialAnns[id] = { x: a.x, y: a.y, x2: a.x2, y2: a.y2 };
    }

    pushHistory();
    svgRef.current?.setPointerCapture(e.pointerId);
    setInteraction({
      type: 'move',
      startWorldX: world.x,
      startWorldY: world.y,
      primaryNodeId: null,
      initialNodes: {},
      initialAnns,
    });
  };

  const handleAnnResizeDown = (
    e: React.PointerEvent,
    ann: Annotation,
    handle: 'br' | 'start' | 'end',
  ) => {
    e.stopPropagation();
    pushHistory();
    svgRef.current?.setPointerCapture(e.pointerId);
    setInteraction({
      type: 'resize-ann',
      annId: ann.id,
      handle,
      origX: ann.x,
      origY: ann.y,
    });
  };

  const handlePortPointerDown = (e: React.PointerEvent, port: WorldPort) => {
    if (e.button !== 0 || tool === 'pan' || spacePressed) return;
    e.stopPropagation();

    // Complete click-to-connect if we already started from another port!
    if (stickyConnect) {
      if (
        (port.nodeId !== stickyConnect.fromPort.nodeId || port.id !== stickyConnect.fromPort.id) &&
        canConnectWithTubing(stickyConnect.fromPort, port)
      ) {
        const inferred = inferFluidAndStyle(stickyConnect.fromPort);
        addConnection({
          fromNodeId: stickyConnect.fromPort.nodeId,
          fromPortId: stickyConnect.fromPort.id,
          toNodeId: port.nodeId,
          toPortId: port.id,
          kind: inferred.kind,
          fluid: inferred.fluid,
          routeStyle: inferred.routeStyle,
          flowDirection: 'forward',
          strokeWidth: 3,
          animated: true,
        });
      }
      setStickyConnect(null);
      return;
    }

    svgRef.current?.setPointerCapture(e.pointerId);
    setInteraction({
      type: 'connect',
      fromPort: port,
      curWorldX: port.worldX,
      curWorldY: port.worldY,
      hoverTarget: null,
      moved: false,
    });
  };

  const handleFreeEndPointerDown = (e: React.PointerEvent, connId: string, fromPort: WorldPort) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    pushHistory();
    const world = clientToWorld(e.clientX, e.clientY);
    svgRef.current?.setPointerCapture(e.pointerId);
    setInteraction({
      type: 'reconnect-end',
      connId,
      fromPort,
      curWorldX: world.x,
      curWorldY: world.y,
      hoverTarget: null,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    // Update live preview for click-to-connect
    if (stickyConnect && !interaction) {
      const world = clientToWorld(e.clientX, e.clientY);
      const target = findPortNear(world.x, world.y, stickyConnect.fromPort);
      setStickyConnect({
        ...stickyConnect,
        curWorldX: target ? target.worldX : world.x,
        curWorldY: target ? target.worldY : world.y,
        hoverTarget: target,
      });
      return;
    }

    if (!interaction) return;

    if (interaction.type === 'pan') {
      setViewport({
        x: interaction.startVpX + (e.clientX - interaction.startClientX),
        y: interaction.startVpY + (e.clientY - interaction.startClientY),
      });
      return;
    }

    const world = clientToWorld(e.clientX, e.clientY);

    if (interaction.type === 'rotate') {
      const rawDeg =
        (Math.atan2(world.y - interaction.centerY, world.x - interaction.centerX) * 180) /
          Math.PI +
        90;
      const deg = e.shiftKey
        ? Math.round(normalizeAngle(rawDeg) / 15) * 15
        : Math.round(normalizeAngle(rawDeg));
      updateNode(interaction.nodeId, { rotation: deg % 360 }, false);
      return;
    }

    if (interaction.type === 'resize-ann') {
      if (interaction.handle === 'br') {
        updateAnnotation(
          interaction.annId,
          {
            width: Math.max(32, Math.round(world.x - interaction.origX)),
            height: Math.max(24, Math.round(world.y - interaction.origY)),
          },
          false,
        );
      } else if (interaction.handle === 'start') {
        updateAnnotation(
          interaction.annId,
          { x: Math.round(world.x), y: Math.round(world.y) },
          false,
        );
      } else {
        updateAnnotation(
          interaction.annId,
          { x2: Math.round(world.x), y2: Math.round(world.y) },
          false,
        );
      }
      return;
    }

    if (interaction.type === 'move') {
      let dx = world.x - interaction.startWorldX;
      let dy = world.y - interaction.startWorldY;

      if (snapToGrid && interaction.primaryNodeId) {
        const init = interaction.initialNodes[interaction.primaryNodeId];
        if (init) {
          dx = snapValueToGrid(init.x + dx) - init.x;
          dy = snapValueToGrid(init.y + dy) - init.y;
        }
      }

      let snapFound: SnapMatch | null = null;
      if (magneticSnap && interaction.primaryNodeId && !e.altKey) {
        const init = interaction.initialNodes[interaction.primaryNodeId];
        const liveNode = nodes.find((n) => n.id === interaction.primaryNodeId);
        if (init && liveNode) {
          const candidateNode = { ...liveNode, x: init.x + dx, y: init.y + dy };
          const exclude = new Set(Object.keys(interaction.initialNodes));
          snapFound = findBestPortSnap(
            candidateNode,
            nodes,
            exclude,
            getCatalogDef,
            customMap,
            24,
          );
          if (snapFound) {
            dx += snapFound.dx;
            dy += snapFound.dy;
          }
        }
      }
      setActiveSnap(snapFound);

      const nodeUpdates: Record<string, { x: number; y: number }> = {};
      for (const [id, init] of Object.entries(interaction.initialNodes)) {
        nodeUpdates[id] = { x: init.x + dx, y: init.y + dy };
      }
      if (Object.keys(nodeUpdates).length > 0) setNodePositions(nodeUpdates);

      const annUpdates: Record<string, { x: number; y: number; x2?: number; y2?: number }> = {};
      for (const [id, init] of Object.entries(interaction.initialAnns)) {
        annUpdates[id] = {
          x: init.x + dx,
          y: init.y + dy,
          ...(init.x2 !== undefined ? { x2: init.x2 + dx } : {}),
          ...(init.y2 !== undefined ? { y2: init.y2 + dy } : {}),
        };
      }
      if (Object.keys(annUpdates).length > 0) setAnnotationPositions(annUpdates);
      return;
    }

    if (interaction.type === 'marquee') {
      setInteraction({ ...interaction, curWorldX: world.x, curWorldY: world.y });
      return;
    }

    if (interaction.type === 'connect') {
      const moved =
        interaction.moved ||
        distance(interaction.fromPort.worldX, interaction.fromPort.worldY, world.x, world.y) > 10;
      const target = findPortNear(world.x, world.y, interaction.fromPort);
      setInteraction({
        ...interaction,
        curWorldX: target ? target.worldX : world.x,
        curWorldY: target ? target.worldY : world.y,
        hoverTarget: target,
        moved,
      });
      return;
    }

    if (interaction.type === 'reconnect-end') {
      const target = findPortNear(world.x, world.y, interaction.fromPort);
      setInteraction({
        ...interaction,
        curWorldX: target ? target.worldX : world.x,
        curWorldY: target ? target.worldY : world.y,
        hoverTarget: target,
      });
      return;
    }

    if (interaction.type === 'draw-ann') {
      setInteraction({ ...interaction, curWorldX: world.x, curWorldY: world.y });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interaction) return;
    if (svgRef.current?.hasPointerCapture(e.pointerId)) {
      svgRef.current.releasePointerCapture(e.pointerId);
    }

    if (interaction.type === 'marquee') {
      const box: Rect = {
        x: Math.min(interaction.startWorldX, interaction.curWorldX),
        y: Math.min(interaction.startWorldY, interaction.curWorldY),
        width: Math.abs(interaction.curWorldX - interaction.startWorldX),
        height: Math.abs(interaction.curWorldY - interaction.startWorldY),
      };
      if (box.width > 5 || box.height > 5) {
        const hitNodes = nodes
          .filter((n) => rectsIntersect(box, getNodeWorldBounds(n, getCatalogDef, customMap)))
          .map((n) => n.id);
        const hitAnns = annotations
          .filter((a) => rectsIntersect(box, getAnnotationBounds(a)))
          .map((a) => a.id);
        setSelection(hitNodes, [], hitAnns);
      }
    }

    if (interaction.type === 'connect') {
      // Short click on a port -> enter sticky click-to-connect mode!
      if (!interaction.moved) {
        setStickyConnect({
          fromPort: interaction.fromPort,
          curWorldX: interaction.fromPort.worldX,
          curWorldY: interaction.fromPort.worldY,
          hoverTarget: null,
        });
      } else if (interaction.hoverTarget) {
        const inferred = inferFluidAndStyle(interaction.fromPort);
        addConnection({
          fromNodeId: interaction.fromPort.nodeId,
          fromPortId: interaction.fromPort.id,
          toNodeId: interaction.hoverTarget.nodeId,
          toPortId: interaction.hoverTarget.id,
          kind: inferred.kind,
          fluid: inferred.fluid,
          routeStyle: inferred.routeStyle,
          flowDirection: 'forward',
          strokeWidth: 3,
          animated: true,
        });
      } else {
        const dist = distance(
          interaction.fromPort.worldX,
          interaction.fromPort.worldY,
          interaction.curWorldX,
          interaction.curWorldY,
        );
        if (dist > 26) {
          const inferred = inferFluidAndStyle(interaction.fromPort);
          addConnection({
            fromNodeId: interaction.fromPort.nodeId,
            fromPortId: interaction.fromPort.id,
            toNodeId: null,
            toPortId: null,
            freeEnd: { x: interaction.curWorldX, y: interaction.curWorldY },
            kind: inferred.kind,
            fluid: inferred.fluid,
            routeStyle: inferred.routeStyle,
            flowDirection: 'forward',
            strokeWidth: 3,
            animated: true,
          });
        }
      }
    }

    if (interaction.type === 'reconnect-end') {
      if (interaction.hoverTarget) {
        updateConnection(
          interaction.connId,
          {
            toNodeId: interaction.hoverTarget.nodeId,
            toPortId: interaction.hoverTarget.id,
            freeEnd: undefined,
          },
          false,
        );
      } else {
        updateConnection(
          interaction.connId,
          {
            toNodeId: null,
            toPortId: null,
            freeEnd: { x: interaction.curWorldX, y: interaction.curWorldY },
          },
          false,
        );
      }
    }

    if (interaction.type === 'draw-ann') {
      const w = Math.abs(interaction.curWorldX - interaction.startWorldX);
      const h = Math.abs(interaction.curWorldY - interaction.startWorldY);
      if (w > 8 || h > 8) {
        const x = Math.min(interaction.startWorldX, interaction.curWorldX);
        const y = Math.min(interaction.startWorldY, interaction.curWorldY);
        const isZone = interaction.kind === 'zone';
        const isLine = interaction.kind === 'line' || interaction.kind === 'arrow';
        addAnnotation({
          kind: interaction.kind,
          x: isLine ? interaction.startWorldX : x,
          y: isLine ? interaction.startWorldY : y,
          width: Math.max(24, w),
          height: Math.max(24, h),
          ...(isLine ? { x2: interaction.curWorldX, y2: interaction.curWorldY } : {}),
          text: isZone ? t.canvas.processStageDefault : '',
          strokeColor: isZone ? '#0284c7' : '#334155',
          fillColor: isZone ? 'rgba(14, 165, 233, 0.05)' : 'transparent',
          fontSize: isZone ? 11 : 13,
          dashed: isZone,
        });
      }
      setTool('select');
    }

    setInteraction(null);
    setActiveSnap(null);
  };

  const sortedNodes = useMemo(() => [...nodes].sort((a, b) => a.zIndex - b.zIndex), [nodes]);
  const backAnnotations = useMemo(
    () => annotations.filter((a) => a.kind === 'zone').sort((a, b) => a.zIndex - b.zIndex),
    [annotations],
  );
  const frontAnnotations = useMemo(
    () => annotations.filter((a) => a.kind !== 'zone').sort((a, b) => a.zIndex - b.zIndex),
    [annotations],
  );

  const cursorClass =
    interaction?.type === 'pan'
      ? 'cursor-grabbing'
      : tool === 'pan' || spacePressed
        ? 'cursor-grab'
        : tool === 'connect' || tool !== 'select' || stickyConnect
          ? 'cursor-crosshair'
          : 'cursor-default';

  const renderAnnotation = (ann: Annotation) => {
    const selected = selectedAnnotationIds.includes(ann.id);
    const dash = ann.dashed ? '6 4' : undefined;
    const isEditing = editingAnnId === ann.id;
    const x2 = ann.x2 ?? ann.x + ann.width;
    const y2 = ann.y2 ?? ann.y + ann.height;

    return (
      <g
        key={ann.id}
        onPointerDown={(e) => handleAnnotationPointerDown(e, ann.id)}
        onDoubleClick={(e) => {
          e.stopPropagation();
          if (ann.kind === 'text' || ann.kind === 'zone' || ann.kind === 'rect') {
            setEditingAnnId(ann.id);
          }
        }}
        className="cursor-move"
      >
        {ann.kind === 'zone' && (
          <>
            <rect
              x={ann.x}
              y={ann.y}
              width={ann.width}
              height={ann.height}
              rx={12}
              fill={ann.fillColor}
              stroke={ann.strokeColor}
              strokeWidth={selected ? 2.2 : 1.5}
              strokeDasharray={dash ?? '6 4'}
            />
            {ann.text && !isEditing && (
              <text
                x={ann.x + 12}
                y={ann.y + 18}
                fontSize={ann.fontSize ?? 11}
                fontWeight={700}
                letterSpacing="0.05em"
                fill={ann.strokeColor}
              >
                {ann.text}
              </text>
            )}
          </>
        )}

        {ann.kind === 'rect' && (
          <>
            <rect
              x={ann.x}
              y={ann.y}
              width={ann.width}
              height={ann.height}
              rx={6}
              fill={ann.fillColor}
              stroke={ann.strokeColor}
              strokeWidth={selected ? 2.4 : 1.75}
              strokeDasharray={dash}
            />
            {ann.text && !isEditing && (
              <text
                x={ann.x + ann.width / 2}
                y={ann.y + ann.height / 2 + 4}
                textAnchor="middle"
                fontSize={ann.fontSize ?? 13}
                fill={ann.strokeColor}
              >
                {ann.text}
              </text>
            )}
          </>
        )}

        {ann.kind === 'ellipse' && (
          <ellipse
            cx={ann.x + ann.width / 2}
            cy={ann.y + ann.height / 2}
            rx={ann.width / 2}
            ry={ann.height / 2}
            fill={ann.fillColor}
            stroke={ann.strokeColor}
            strokeWidth={selected ? 2.4 : 1.75}
            strokeDasharray={dash}
          />
        )}

        {(ann.kind === 'line' || ann.kind === 'arrow') && (
          <>
            <line x1={ann.x} y1={ann.y} x2={x2} y2={y2} stroke="transparent" strokeWidth={14} />
            <line
              x1={ann.x}
              y1={ann.y}
              x2={x2}
              y2={y2}
              stroke={ann.strokeColor}
              strokeWidth={selected ? 2.6 : 2}
              strokeDasharray={dash}
              strokeLinecap="round"
              markerEnd={ann.kind === 'arrow' ? 'url(#lab-arrow)' : undefined}
            />
          </>
        )}

        {ann.kind === 'text' && !isEditing && (
          <text
            x={ann.x}
            y={ann.y + (ann.fontSize ?? 14)}
            fontSize={ann.fontSize ?? 14}
            fontWeight={600}
            fill={ann.strokeColor}
          >
            {(ann.text || 'Texto').split('\n').map((line, i) => (
              <tspan key={i} x={ann.x} dy={i === 0 ? 0 : (ann.fontSize ?? 14) * 1.32}>
                {line}
              </tspan>
            ))}
          </text>
        )}

        {isEditing && (
          <foreignObject
            x={ann.x - 4}
            y={ann.y - 4}
            width={Math.max(220, ann.width)}
            height={80}
            data-ui-only="true"
          >
            <textarea
              autoFocus
              value={ann.text ?? ''}
              onChange={(e) => updateAnnotation(ann.id, { text: e.target.value }, false)}
              onBlur={() => setEditingAnnId(null)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setEditingAnnId(null);
                e.stopPropagation();
              }}
              className="h-full w-full resize-none rounded-lg border-2 border-sky-500 bg-white/95 p-1.5 text-sm font-medium text-slate-900 shadow-md focus:outline-none"
            />
          </foreignObject>
        )}

        {selected && !isEditing && (
          <g data-ui-only="true">
            <rect
              x={getAnnotationBounds(ann).x - 4}
              y={getAnnotationBounds(ann).y - 4}
              width={getAnnotationBounds(ann).width + 8}
              height={getAnnotationBounds(ann).height + 8}
              rx={6}
              fill="none"
              stroke="#0284c7"
              strokeWidth={1.3}
              strokeDasharray="4 3"
              className="pointer-events-none"
            />
            {(ann.kind === 'rect' || ann.kind === 'ellipse' || ann.kind === 'zone') && (
              <rect
                x={ann.x + ann.width - 4}
                y={ann.y + ann.height - 4}
                width={9}
                height={9}
                rx={2}
                fill="#ffffff"
                stroke="#0284c7"
                strokeWidth={1.8}
                className="cursor-nwse-resize"
                onPointerDown={(e) => handleAnnResizeDown(e, ann, 'br')}
              />
            )}
            {(ann.kind === 'line' || ann.kind === 'arrow') && (
              <>
                <circle
                  cx={ann.x}
                  cy={ann.y}
                  r={5.5}
                  fill="#ffffff"
                  stroke="#0284c7"
                  strokeWidth={1.8}
                  className="cursor-move"
                  onPointerDown={(e) => handleAnnResizeDown(e, ann, 'start')}
                />
                <circle
                  cx={x2}
                  cy={y2}
                  r={5.5}
                  fill="#ffffff"
                  stroke="#0284c7"
                  strokeWidth={1.8}
                  className="cursor-move"
                  onPointerDown={(e) => handleAnnResizeDown(e, ann, 'end')}
                />
              </>
            )}
          </g>
        )}
      </g>
    );
  };

  const gridStep = 20 * viewport.zoom;
  const gridOffsetX = ((viewport.x % gridStep) + gridStep) % gridStep;
  const gridOffsetY = ((viewport.y % gridStep) + gridStep) % gridStep;

  const activeConnectPreview =
    interaction?.type === 'connect'
      ? interaction
      : interaction?.type === 'reconnect-end'
        ? interaction
        : stickyConnect;

  return (
    <div
      ref={containerRef}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }}
      onDrop={handleDrop}
      className="relative h-screen w-screen overflow-hidden bg-slate-50 transition-colors dark:bg-slate-950"
    >
      <svg
        ref={svgRef}
        onWheel={handleWheel}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className={`h-full w-full touch-none ${cursorClass}`}
      >
        <SharedSvgDefs prefix="lab" />

        <defs data-grid-layer="true">
          <pattern
            id="canvas-grid-dots"
            x={gridOffsetX}
            y={gridOffsetY}
            width={gridStep}
            height={gridStep}
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx={1}
              cy={1}
              r={Math.max(0.9, 1.15 * Math.min(1.2, viewport.zoom))}
              fill="var(--lab-grid-dot)"
            />
          </pattern>
          <pattern
            id="canvas-grid-lines"
            x={gridOffsetX}
            y={gridOffsetY}
            width={gridStep}
            height={gridStep}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${gridStep} 0 L 0 0 0 ${gridStep}`}
              fill="none"
              stroke="var(--lab-grid-line)"
              strokeWidth={1}
            />
          </pattern>
        </defs>

        {gridStyle !== 'none' && (
          <rect
            data-grid-layer="true"
            x={0}
            y={0}
            width="100%"
            height="100%"
            fill={gridStyle === 'dots' ? 'url(#canvas-grid-dots)' : 'url(#canvas-grid-lines)'}
          />
        )}

        <g
          data-world-layer="true"
          transform={`translate(${viewport.x}, ${viewport.y}) scale(${viewport.zoom})`}
        >
          {backAnnotations.map(renderAnnotation)}

          {/* Connections */}
          {connections.map((conn) => {
            const pFrom = portsByNode
              .get(conn.fromNodeId)
              ?.find((p) => p.id === conn.fromPortId);
            if (!pFrom) return null;
            const pTo =
              conn.toNodeId && conn.toPortId
                ? portsByNode.get(conn.toNodeId)?.find((p) => p.id === conn.toPortId)
                : undefined;

            const isReconnecting =
              interaction?.type === 'reconnect-end' && interaction.connId === conn.id;
            const toEnd = isReconnecting
              ? {
                  x: interaction.curWorldX,
                  y: interaction.curWorldY,
                  angle: interaction.hoverTarget?.worldAngle,
                }
              : pTo
                ? { x: pTo.worldX, y: pTo.worldY, angle: pTo.worldAngle }
                : conn.freeEnd
                  ? { x: conn.freeEnd.x, y: conn.freeEnd.y }
                  : null;
            if (!toEnd) return null;

            const route = computeConnectionRoute(
              { x: pFrom.worldX, y: pFrom.worldY, angle: pFrom.worldAngle },
              toEnd,
              conn.routeStyle,
              conn.kind === 'hose',
            );
            const fluidColor = t.fluids[conn.fluid]?.color ?? '#334155';
            const selected = selectedConnectionIds.includes(conn.id);
            const highlighted = highlightedConnectionIds.includes(conn.id);
            const showAnim = animateFlow && conn.animated !== false && conn.flowDirection !== 'none';

            return (
              <g
                key={conn.id}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  selectOnlyConnection(conn.id, e.shiftKey);
                }}
                className="cursor-pointer"
              >
                <path d={route.d} fill="none" stroke="transparent" strokeWidth={15} />

                {(selected || highlighted) && (
                  <path
                    data-ui-only="true"
                    d={route.d}
                    fill="none"
                    stroke={highlighted ? '#ef4444' : '#0284c7'}
                    strokeOpacity={0.32}
                    strokeWidth={conn.strokeWidth + 8}
                    strokeLinecap="round"
                  />
                )}

                <path
                  d={route.d}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={conn.strokeWidth + 2.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={route.d}
                  fill="none"
                  stroke={fluidColor}
                  strokeOpacity={0.88}
                  strokeWidth={conn.strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {showAnim && (
                  <path
                    d={route.d}
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity={0.78}
                    strokeWidth={Math.max(1.4, conn.strokeWidth - 1.2)}
                    strokeDasharray="6 18"
                    strokeLinecap="round"
                    className={
                      conn.flowDirection === 'reverse'
                        ? 'flow-animated-reverse'
                        : 'flow-animated'
                    }
                  />
                )}

                {conn.flowDirection !== 'none' && (
                  <g
                    transform={`translate(${route.midX}, ${route.midY}) rotate(${
                      conn.flowDirection === 'reverse' ? route.midAngle + 180 : route.midAngle
                    })`}
                  >
                    <circle r={6.5} fill="#ffffff" stroke={fluidColor} strokeWidth={1.3} />
                    <path d="M -2.2 -2.8 L 3 0 L -2.2 2.8 Z" fill={fluidColor} />
                  </g>
                )}

                {/* Draggable handle for free dangling endpoint */}
                {!pTo && (
                  <circle
                    data-ui-only="true"
                    cx={toEnd.x}
                    cy={toEnd.y}
                    r={6.5}
                    fill="#fef3c7"
                    stroke="#d97706"
                    strokeWidth={2}
                    className="cursor-crosshair"
                    onPointerDown={(e) => handleFreeEndPointerDown(e, conn.id, pFrom)}
                  />
                )}

                {conn.label && (
                  <g transform={`translate(${route.midX}, ${route.midY - 14})`}>
                    <rect
                      x={-(conn.label.length * 3.4 + 8)}
                      y={-9}
                      width={conn.label.length * 6.8 + 16}
                      height={16}
                      rx={8}
                      fill="#ffffff"
                      fillOpacity={0.92}
                      stroke={fluidColor}
                      strokeOpacity={0.5}
                      strokeWidth={1}
                    />
                    <text
                      x={0}
                      y={2.5}
                      textAnchor="middle"
                      fontSize={9.5}
                      fontWeight={600}
                      fill="#1e293b"
                    >
                      {conn.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Equipment Nodes */}
          {sortedNodes.map((node) => {
            const base = getBaseNodeSize(node, getCatalogDef, customMap);
            const scaledW = base.width * node.scale;
            const scaledH = base.height * node.scale;
            const cx = scaledW / 2;
            const cy = scaledH / 2;
            const selected = selectedNodeIds.includes(node.id);
            const isSingleSelected = selected && selectedNodeIds.length === 1;
            const highlighted = highlightedNodeIds.includes(node.id);
            const bounds = getNodeWorldBounds(node, getCatalogDef, customMap);

            const sx = node.flipX ? -node.scale : node.scale;
            const sy = node.flipY ? -node.scale : node.scale;
            const tx = node.flipX ? scaledW : 0;
            const ty = node.flipY ? scaledH : 0;
            const innerTransform = [
              `translate(${node.x}, ${node.y})`,
              `rotate(${node.rotation}, ${cx}, ${cy})`,
              `translate(${tx}, ${ty}) scale(${sx}, ${sy})`,
            ].join(' ');

            return (
              <g
                key={node.id}
                onPointerDown={(e) => handleNodePointerDown(e, node.id)}
                onPointerEnter={() => setHoveredNodeId(node.id)}
                onPointerLeave={() => setHoveredNodeId((prev) => (prev === node.id ? null : prev))}
                className="cursor-move"
              >
                {highlighted && (
                  <rect
                    data-ui-only="true"
                    x={bounds.x - 7}
                    y={bounds.y - 7}
                    width={bounds.width + 14}
                    height={bounds.height + 14}
                    rx={12}
                    fill="rgba(239, 68, 68, 0.08)"
                    stroke="#ef4444"
                    strokeWidth={2.2}
                    strokeDasharray="6 4"
                  />
                )}

                {selected && (
                  <g data-ui-only="true">
                    <rect
                      x={bounds.x - 5}
                      y={bounds.y - 5}
                      width={bounds.width + 10}
                      height={bounds.height + 10}
                      rx={10}
                      fill="rgba(14, 165, 233, 0.05)"
                      stroke="#0284c7"
                      strokeWidth={1.5}
                      strokeDasharray="5 3"
                    />
                    {/* On-canvas rotation handle for single selection */}
                    {isSingleSelected && (
                      <g>
                        <line
                          x1={bounds.x + bounds.width / 2}
                          y1={bounds.y - 5}
                          x2={bounds.x + bounds.width / 2}
                          y2={bounds.y - 22}
                          stroke="#0284c7"
                          strokeWidth={1.4}
                        />
                        <circle
                          cx={bounds.x + bounds.width / 2}
                          cy={bounds.y - 25}
                          r={6.5}
                          fill="#ffffff"
                          stroke="#0284c7"
                          strokeWidth={1.8}
                          className="cursor-grab"
                          onPointerDown={(e) =>
                            handleRotatePointerDown(e, node.id, node.x + cx, node.y + cy)
                          }
                        />
                        <circle
                          cx={bounds.x + bounds.width / 2}
                          cy={bounds.y - 25}
                          r={2}
                          fill="#0284c7"
                          className="pointer-events-none"
                        />
                        {interaction?.type === 'rotate' && interaction.nodeId === node.id && (
                          <g transform={`translate(${bounds.x + bounds.width / 2 + 12}, ${bounds.y - 28})`}>
                            <rect x={0} y={-9} width={38} height={18} rx={5} fill="#0f172a" />
                            <text x={19} y={3.5} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#ffffff">
                              {node.rotation}°
                            </text>
                          </g>
                        )}
                      </g>
                    )}
                  </g>
                )}

                <g transform={innerTransform} filter="url(#lab-shadow)">
                  {renderEquipmentGraphics(node, customMap, 'lab')}
                </g>

                {node.showLabel && node.label && (
                  <g
                    transform={`translate(${bounds.x + bounds.width / 2}, ${bounds.y + bounds.height + 15})`}
                  >
                    <rect
                      x={-(node.label.length * 3.4 + 7)}
                      y={-10}
                      width={node.label.length * 6.8 + 14}
                      height={16}
                      rx={5}
                      fill="var(--lab-label-bg)"
                      stroke="var(--lab-label-border)"
                      strokeWidth={0.8}
                    />
                    <text
                      x={0}
                      y={1.5}
                      textAnchor="middle"
                      fontSize={10.5}
                      fontWeight={600}
                      fill="var(--lab-text)"
                    >
                      {node.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {frontAnnotations.map(renderAnnotation)}

          {/* Physical Joint Mate Indicators */}
          <g data-ui-only="true">
            {physicalMates.map((mate, idx) => {
              const mx = (mate.portA.worldX + mate.portB.worldX) / 2;
              const my = (mate.portA.worldY + mate.portB.worldY) / 2;
              const bad = mate.sizeMismatch || mate.kind === 'same-gender-joint';
              const warn = mate.standardLengthWarning || mate.angleMismatch;
              return (
                <circle
                  key={`mate_${idx}`}
                  cx={mx}
                  cy={my}
                  r={bad || warn ? 7 : 4.2}
                  fill={
                    bad
                      ? 'rgba(239,68,68,0.22)'
                      : warn
                        ? 'rgba(245,158,11,0.24)'
                        : 'rgba(16,185,129,0.24)'
                  }
                  stroke={bad ? '#ef4444' : warn ? '#d97706' : '#10b981'}
                  strokeWidth={bad || warn ? 2 : 1.4}
                  className="pointer-events-none"
                />
              );
            })}
          </g>

          {/* Interactive Connection Ports */}
          <g data-ui-only="true">
            {nodes.map((node) => {
              const visible =
                showPorts ||
                tool === 'connect' ||
                hoveredNodeId === node.id ||
                selectedNodeIds.includes(node.id) ||
                Boolean(activeConnectPreview);
              if (!visible) return null;
              const ports = portsByNode.get(node.id) ?? [];
              return ports.map((port) => {
                const isTarget =
                  activeConnectPreview?.hoverTarget?.nodeId === port.nodeId &&
                  activeConnectPreview?.hoverTarget?.id === port.id;
                const isOrigin =
                  stickyConnect?.fromPort.nodeId === port.nodeId &&
                  stickyConnect?.fromPort.id === port.id;
                const color = PORT_COLORS[port.kind];
                return (
                  <g
                    key={`${port.nodeId}:${port.id}`}
                    transform={`translate(${port.worldX}, ${port.worldY})`}
                    onPointerDown={(e) => handlePortPointerDown(e, port)}
                    onPointerEnter={() => setHoveredPort(port)}
                    onPointerLeave={() => setHoveredPort((prev) => (prev === port ? null : prev))}
                    className="cursor-crosshair"
                  >
                    <circle r={11} fill="transparent" />
                    <circle
                      r={isTarget || isOrigin ? 7.5 : 4.6}
                      fill={isTarget ? '#10b981' : isOrigin ? '#0284c7' : '#ffffff'}
                      stroke={isTarget ? '#065f46' : color}
                      strokeWidth={isTarget || isOrigin ? 2.4 : 1.8}
                    />
                    <circle r={1.8} fill={isTarget || isOrigin ? '#ffffff' : color} />
                  </g>
                );
              });
            })}
          </g>

          {/* Live Magnetic Snap Feedback Ring (3-tier: exact / std-warning / incompatible) */}
          {activeSnap && (
            <g
              data-ui-only="true"
              transform={`translate(${activeSnap.targetPort.worldX}, ${activeSnap.targetPort.worldY})`}
              className="pointer-events-none"
            >
              <circle
                r={14}
                fill={
                  activeSnap.compatibilityLevel === 'exact'
                    ? 'rgba(16,185,129,0.2)'
                    : activeSnap.compatibilityLevel === 'standard-length-warning'
                      ? 'rgba(245,158,11,0.22)'
                      : 'rgba(239,68,68,0.22)'
                }
                stroke={
                  activeSnap.compatibilityLevel === 'exact'
                    ? '#10b981'
                    : activeSnap.compatibilityLevel === 'standard-length-warning'
                      ? '#d97706'
                      : '#ef4444'
                }
                strokeWidth={2}
              />
              <rect
                x={14}
                y={-12}
                width={activeSnap.compatibilityLevel === 'exact' ? 124 : 206}
                height={20}
                rx={6}
                fill={
                  activeSnap.compatibilityLevel === 'exact'
                    ? '#065f46'
                    : activeSnap.compatibilityLevel === 'standard-length-warning'
                      ? '#92400e'
                      : '#991b1b'
                }
              />
              <text x={20} y={1.5} fontSize={10} fontWeight={600} fill="#ffffff">
                {activeSnap.compatibilityLevel === 'exact'
                  ? `${t.canvas.snapOk} ${activeSnap.targetPort.jointSize ?? 'OK'} ✓`
                  : activeSnap.reason ?? t.canvas.snapBad}
              </text>
            </g>
          )}

          {/* Live Port Hover Tooltip */}
          {hoveredPort && !interaction && (
            <g
              data-ui-only="true"
              transform={`translate(${hoveredPort.worldX + 12}, ${hoveredPort.worldY - 18})`}
              className="pointer-events-none"
            >
              <rect
                x={0}
                y={-10}
                width={Math.max(126, hoveredPort.label.length * 6.5 + 42)}
                height={22}
                rx={6}
                fill="#0f172a"
                fillOpacity={0.92}
              />
              <text x={8} y={4.5} fontSize={10} fontWeight={600} fill="#f8fafc">
                {hoveredPort.label}
                {hoveredPort.jointSize ? ` (${hoveredPort.jointSize})` : ''}
              </text>
            </g>
          )}

          {/* Live Rubber-band Connection Preview (drag OR click-to-connect) */}
          {activeConnectPreview && interaction?.type !== 'reconnect-end' && (
            <g data-ui-only="true" className="pointer-events-none">
              <path
                d={
                  computeConnectionRoute(
                    {
                      x: activeConnectPreview.fromPort.worldX,
                      y: activeConnectPreview.fromPort.worldY,
                      angle: activeConnectPreview.fromPort.worldAngle,
                    },
                    {
                      x: activeConnectPreview.curWorldX,
                      y: activeConnectPreview.curWorldY,
                      angle: activeConnectPreview.hoverTarget?.worldAngle,
                    },
                    inferFluidAndStyle(activeConnectPreview.fromPort).routeStyle,
                    inferFluidAndStyle(activeConnectPreview.fromPort).kind === 'hose',
                  ).d
                }
                fill="none"
                stroke={activeConnectPreview.hoverTarget ? '#10b981' : '#0284c7'}
                strokeWidth={3}
                strokeDasharray="6 4"
              />
            </g>
          )}

          {/* Live Annotation Drawing Preview */}
          {interaction?.type === 'draw-ann' && (
            <g data-ui-only="true" className="pointer-events-none">
              {(interaction.kind === 'rect' || interaction.kind === 'zone') && (
                <rect
                  x={Math.min(interaction.startWorldX, interaction.curWorldX)}
                  y={Math.min(interaction.startWorldY, interaction.curWorldY)}
                  width={Math.abs(interaction.curWorldX - interaction.startWorldX)}
                  height={Math.abs(interaction.curWorldY - interaction.startWorldY)}
                  rx={interaction.kind === 'zone' ? 12 : 6}
                  fill="rgba(14, 165, 233, 0.08)"
                  stroke="#0284c7"
                  strokeWidth={1.6}
                  strokeDasharray="5 3"
                />
              )}
              {interaction.kind === 'ellipse' && (
                <ellipse
                  cx={(interaction.startWorldX + interaction.curWorldX) / 2}
                  cy={(interaction.startWorldY + interaction.curWorldY) / 2}
                  rx={Math.abs(interaction.curWorldX - interaction.startWorldX) / 2}
                  ry={Math.abs(interaction.curWorldY - interaction.startWorldY) / 2}
                  fill="rgba(14, 165, 233, 0.08)"
                  stroke="#0284c7"
                  strokeWidth={1.6}
                  strokeDasharray="5 3"
                />
              )}
              {(interaction.kind === 'line' || interaction.kind === 'arrow') && (
                <line
                  x1={interaction.startWorldX}
                  y1={interaction.startWorldY}
                  x2={interaction.curWorldX}
                  y2={interaction.curWorldY}
                  stroke="#0284c7"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  markerEnd={interaction.kind === 'arrow' ? 'url(#lab-arrow)' : undefined}
                />
              )}
            </g>
          )}

          {interaction?.type === 'marquee' && (
            <rect
              data-ui-only="true"
              x={Math.min(interaction.startWorldX, interaction.curWorldX)}
              y={Math.min(interaction.startWorldY, interaction.curWorldY)}
              width={Math.abs(interaction.curWorldX - interaction.startWorldX)}
              height={Math.abs(interaction.curWorldY - interaction.startWorldY)}
              fill="rgba(14, 165, 233, 0.1)"
              stroke="#0284c7"
              strokeWidth={1.2 / viewport.zoom}
              className="pointer-events-none"
            />
          )}
        </g>
      </svg>

      {/* Floating quick action bar above selected equipment (mirror H/V, rotate, duplicate, delete) */}
      {selectedNodeIds.length > 0 && !interaction && !stickyConnect && (() => {
        const selNodes = nodes.filter((n) => selectedNodeIds.includes(n.id));
        if (selNodes.length === 0) return null;
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        for (const n of selNodes) {
          const b = getNodeWorldBounds(n, getCatalogDef, customMap);
          minX = Math.min(minX, b.x);
          minY = Math.min(minY, b.y);
          maxX = Math.max(maxX, b.x + b.width);
        }
        const screenCx = viewport.x + ((minX + maxX) / 2) * viewport.zoom;
        const rawTop = viewport.y + minY * viewport.zoom - (selNodes.length === 1 ? 74 : 52);
        const clampedTop = Math.max(66, Math.min(window.innerHeight - 108, rawTop));
        const clampedLeft = Math.max(150, Math.min(window.innerWidth - 150, screenCx));
        const single = selNodes.length === 1 ? selNodes[0] : null;
        const boundsLookup = (n: typeof selNodes[number]) =>
          getNodeWorldBounds(n, getCatalogDef, customMap);

        return (
          <div
            style={{ left: clampedLeft, top: clampedTop }}
            onPointerDown={(e) => e.stopPropagation()}
            className="fixed z-25 flex -translate-x-1/2 items-center gap-0.5 rounded-xl border border-slate-200/95 bg-white/95 p-1 shadow-lg backdrop-blur dark:border-slate-700/95 dark:bg-slate-900/95"
          >
            <button
              type="button"
              onClick={() => rotateSelected(-15)}
              title={t.canvas.rotateLeft15}
              className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => rotateSelected(15)}
              title={t.canvas.rotateRight15}
              className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
            <div className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-slate-700" />
            <button
              type="button"
              onClick={() => flipSelectedX(boundsLookup)}
              title={selNodes.length > 1 ? t.canvas.mirrorGroupH : t.canvas.mirrorSingleH}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                single?.flipX
                  ? 'bg-sky-100 text-sky-700 dark:bg-sky-900/60 dark:text-sky-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
              }`}
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.inspector.mirrorH}</span>
            </button>
            <button
              type="button"
              onClick={() => flipSelectedY(boundsLookup)}
              title={selNodes.length > 1 ? t.canvas.mirrorGroupV : t.canvas.mirrorSingleV}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                single?.flipY
                  ? 'bg-sky-100 text-sky-700 dark:bg-sky-900/60 dark:text-sky-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
              }`}
            >
              <FlipVertical2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.inspector.mirrorV}</span>
            </button>
            <div className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-slate-700" />
            <button
              type="button"
              onClick={duplicateSelected}
              title={t.canvas.duplicateTip}
              className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={deleteSelected}
              title={t.canvas.deleteTip}
              className="rounded-lg p-1.5 text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/60"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })()}

      {/* Subtle hint pill during sticky click-to-connect */}
      {stickyConnect && (
        <div className="pointer-events-none fixed bottom-16 left-1/2 z-30 -translate-x-1/2 rounded-full bg-slate-900/90 px-4 py-1.5 text-xs font-medium text-white shadow-md">
          {t.canvas.stickyHintStart} <span className="text-sky-300">Esc</span> {t.canvas.stickyHintEnd}
        </div>
      )}
    </div>
  );
};
