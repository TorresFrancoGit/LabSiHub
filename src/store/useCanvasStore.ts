import { create } from 'zustand';
import type {
  Annotation,
  Connection,
  CustomEquipmentDef,
  EquipmentNode,
  EquipmentParams,
  FluidType,
  GridStyle,
  ProjectFile,
  RouteStyle,
  SceneSnapshot,
  ToolMode,
  ViewportState,
} from '../types/scene';
import { es } from '../i18n/es';

const STORAGE_KEY = 'labsihub_v1_workspace';
const THEME_KEY = 'labsihub_theme';
const MAX_HISTORY = 50;

function loadInitialTheme(): 'light' | 'dark' {
  try {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

let idCounter = 1;
export function createId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter.toString(36)}`;
}

function cloneSnapshot(s: SceneSnapshot): SceneSnapshot {
  return structuredClone(s);
}

interface PersistedWorkspace {
  projectName: string;
  scene: SceneSnapshot;
  customEquipment: CustomEquipmentDef[];
}

function loadFromStorage(): PersistedWorkspace | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
    if (!parsed.scene) return null;
    return {
      projectName: parsed.projectName || es.app.defaultProjectName,
      scene: {
        nodes: Array.isArray(parsed.scene.nodes) ? parsed.scene.nodes : [],
        connections: Array.isArray(parsed.scene.connections) ? parsed.scene.connections : [],
        annotations: Array.isArray(parsed.scene.annotations) ? parsed.scene.annotations : [],
      },
      customEquipment: Array.isArray(parsed.customEquipment) ? parsed.customEquipment : [],
    };
  } catch {
    return null;
  }
}

let persistTimer: ReturnType<typeof setTimeout> | null = null;
function schedulePersist(data: PersistedWorkspace): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, 300);
}

export interface CanvasStore {
  projectName: string;
  nodes: EquipmentNode[];
  connections: Connection[];
  annotations: Annotation[];
  customEquipment: CustomEquipmentDef[];

  selectedNodeIds: string[];
  selectedConnectionIds: string[];
  selectedAnnotationIds: string[];

  highlightedNodeIds: string[];
  highlightedConnectionIds: string[];

  tool: ToolMode;
  viewport: ViewportState;
  theme: 'light' | 'dark';
  showMinimap: boolean;
  gridStyle: GridStyle;
  snapToGrid: boolean;
  magneticSnap: boolean;
  showPorts: boolean;
  animateFlow: boolean;
  defaultFluid: FluidType;
  defaultRouteStyle: RouteStyle;

  past: SceneSnapshot[];
  future: SceneSnapshot[];

  setProjectName: (name: string) => void;
  setTool: (tool: ToolMode) => void;
  setViewport: (patch: Partial<ViewportState>) => void;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleMinimap: () => void;
  setGridStyle: (style: GridStyle) => void;
  toggleSnapToGrid: () => void;
  toggleMagneticSnap: () => void;
  toggleShowPorts: () => void;
  toggleAnimateFlow: () => void;
  setDefaultFluid: (fluid: FluidType) => void;
  setDefaultRouteStyle: (style: RouteStyle) => void;

  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  addNode: (
    type: string,
    x: number,
    y: number,
    defaultParams: EquipmentParams,
    label?: string,
  ) => string;
  updateNode: (id: string, patch: Partial<EquipmentNode>, recordHistory?: boolean) => void;
  updateNodeParams: (id: string, patch: Partial<EquipmentParams>, recordHistory?: boolean) => void;
  setNodePositions: (updates: Record<string, { x: number; y: number }>) => void;

  addConnection: (conn: Omit<Connection, 'id'>) => string;
  updateConnection: (id: string, patch: Partial<Connection>, recordHistory?: boolean) => void;

  addAnnotation: (ann: Omit<Annotation, 'id' | 'zIndex'>) => string;
  updateAnnotation: (id: string, patch: Partial<Annotation>, recordHistory?: boolean) => void;
  setAnnotationPositions: (
    updates: Record<string, { x: number; y: number; x2?: number; y2?: number }>,
  ) => void;

  selectOnlyNode: (id: string, additive?: boolean) => void;
  selectOnlyConnection: (id: string, additive?: boolean) => void;
  selectOnlyAnnotation: (id: string, additive?: boolean) => void;
  setSelection: (nodeIds: string[], connectionIds: string[], annotationIds: string[]) => void;
  clearSelection: () => void;
  setHighlight: (nodeIds: string[], connectionIds: string[]) => void;

  deleteSelected: () => void;
  duplicateSelected: () => void;
  rotateSelected: (deltaDeg: number) => void;
  flipSelectedX: (boundsLookup?: (node: EquipmentNode) => { x: number; y: number; width: number; height: number }) => void;
  flipSelectedY: (boundsLookup?: (node: EquipmentNode) => { x: number; y: number; width: number; height: number }) => void;
  reorderSelected: (direction: 'front' | 'back' | 'forward' | 'backward') => void;
  groupSelected: () => void;
  ungroupSelected: () => void;

  addCustomEquipment: (def: Omit<CustomEquipmentDef, 'id' | 'createdAt'>) => CustomEquipmentDef;
  deleteCustomEquipment: (id: string) => void;

  loadScene: (scene: SceneSnapshot, projectName?: string) => void;
  loadProjectFile: (file: ProjectFile) => void;
  clearScene: () => void;
}

const initialPersisted = loadFromStorage();

function nextZ(nodes: EquipmentNode[], annotations: Annotation[]): number {
  let max = 0;
  for (const n of nodes) if (n.zIndex > max) max = n.zIndex;
  for (const a of annotations) if (a.zIndex > max) max = a.zIndex;
  return max + 1;
}

export const useCanvasStore = create<CanvasStore>((set, get) => {
  const persistCurrent = () => {
    const s = get();
    schedulePersist({
      projectName: s.projectName,
      scene: {
        nodes: s.nodes,
        connections: s.connections,
        annotations: s.annotations,
      },
      customEquipment: s.customEquipment,
    });
  };

  const getCurrentSnapshot = (): SceneSnapshot => {
    const s = get();
    return cloneSnapshot({
      nodes: s.nodes,
      connections: s.connections,
      annotations: s.annotations,
    });
  };

  return {
    projectName: initialPersisted?.projectName ?? es.app.defaultProjectName,
    nodes: initialPersisted?.scene.nodes ?? [],
    connections: initialPersisted?.scene.connections ?? [],
    annotations: initialPersisted?.scene.annotations ?? [],
    customEquipment: initialPersisted?.customEquipment ?? [],

    selectedNodeIds: [],
    selectedConnectionIds: [],
    selectedAnnotationIds: [],
    highlightedNodeIds: [],
    highlightedConnectionIds: [],

    tool: 'select',
    viewport: { x: 140, y: 80, zoom: 1 },
    theme: loadInitialTheme(),
    showMinimap: false,
    gridStyle: 'dots',
    snapToGrid: false,
    magneticSnap: true,
    showPorts: true,
    animateFlow: true,
    defaultFluid: 'water-cold',
    defaultRouteStyle: 'bezier',

    past: [],
    future: [],

    setProjectName: (projectName) => {
      set({ projectName });
      persistCurrent();
    },

    setTool: (tool) => set({ tool }),
    setViewport: (patch) => set((s) => ({ viewport: { ...s.viewport, ...patch } })),
    toggleTheme: () => {
      const next = get().theme === 'dark' ? 'light' : 'dark';
      set({ theme: next });
      try {
        if (typeof window !== 'undefined') window.localStorage.setItem(THEME_KEY, next);
      } catch {
        // ignore
      }
    },
    setTheme: (theme) => {
      set({ theme });
      try {
        if (typeof window !== 'undefined') window.localStorage.setItem(THEME_KEY, theme);
      } catch {
        // ignore
      }
    },
    toggleMinimap: () => set((s) => ({ showMinimap: !s.showMinimap })),
    setGridStyle: (gridStyle) => set({ gridStyle }),
    toggleSnapToGrid: () => set((s) => ({ snapToGrid: !s.snapToGrid })),
    toggleMagneticSnap: () => set((s) => ({ magneticSnap: !s.magneticSnap })),
    toggleShowPorts: () => set((s) => ({ showPorts: !s.showPorts })),
    toggleAnimateFlow: () => set((s) => ({ animateFlow: !s.animateFlow })),
    setDefaultFluid: (defaultFluid) => set({ defaultFluid }),
    setDefaultRouteStyle: (defaultRouteStyle) => set({ defaultRouteStyle }),

    pushHistory: () => {
      const snap = getCurrentSnapshot();
      set((s) => ({
        past: [...s.past.slice(-(MAX_HISTORY - 1)), snap],
        future: [],
      }));
    },

    undo: () => {
      const s = get();
      if (s.past.length === 0) return;
      const previous = s.past[s.past.length - 1];
      const current = getCurrentSnapshot();
      set({
        nodes: previous.nodes,
        connections: previous.connections,
        annotations: previous.annotations,
        past: s.past.slice(0, -1),
        future: [current, ...s.future.slice(0, MAX_HISTORY - 1)],
        selectedNodeIds: [],
        selectedConnectionIds: [],
        selectedAnnotationIds: [],
      });
      persistCurrent();
    },

    redo: () => {
      const s = get();
      if (s.future.length === 0) return;
      const next = s.future[0];
      const current = getCurrentSnapshot();
      set({
        nodes: next.nodes,
        connections: next.connections,
        annotations: next.annotations,
        past: [...s.past, current],
        future: s.future.slice(1),
        selectedNodeIds: [],
        selectedConnectionIds: [],
        selectedAnnotationIds: [],
      });
      persistCurrent();
    },

    addNode: (type, x, y, defaultParams, label = '') => {
      get().pushHistory();
      const id = createId('eq');
      const s = get();
      const node: EquipmentNode = {
        id,
        type,
        x,
        y,
        rotation: 0,
        flipX: false,
        flipY: false,
        scale: 1,
        zIndex: nextZ(s.nodes, s.annotations),
        label,
        showLabel: false,
        params: structuredClone(defaultParams),
      };
      set({
        nodes: [...s.nodes, node],
        selectedNodeIds: [id],
        selectedConnectionIds: [],
        selectedAnnotationIds: [],
        highlightedNodeIds: [],
        highlightedConnectionIds: [],
      });
      persistCurrent();
      return id;
    },

    updateNode: (id, patch, recordHistory = true) => {
      if (recordHistory) get().pushHistory();
      set((s) => ({
        nodes: s.nodes.map((n) => (n.id === id ? { ...n, ...patch } : n)),
      }));
      persistCurrent();
    },

    updateNodeParams: (id, patch, recordHistory = true) => {
      if (recordHistory) get().pushHistory();
      set((s) => ({
        nodes: s.nodes.map((n) =>
          n.id === id ? { ...n, params: { ...n.params, ...patch } } : n,
        ),
      }));
      persistCurrent();
    },

    setNodePositions: (updates) => {
      set((s) => ({
        nodes: s.nodes.map((n) => {
          const u = updates[n.id];
          return u ? { ...n, x: u.x, y: u.y } : n;
        }),
      }));
      persistCurrent();
    },

    addConnection: (conn) => {
      get().pushHistory();
      const id = createId('conn');
      const full: Connection = { ...conn, id };
      set((s) => ({
        connections: [...s.connections, full],
        selectedNodeIds: [],
        selectedConnectionIds: [id],
        selectedAnnotationIds: [],
      }));
      persistCurrent();
      return id;
    },

    updateConnection: (id, patch, recordHistory = true) => {
      if (recordHistory) get().pushHistory();
      set((s) => ({
        connections: s.connections.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
      persistCurrent();
    },

    addAnnotation: (ann) => {
      get().pushHistory();
      const id = createId('ann');
      const s = get();
      const full: Annotation = {
        ...ann,
        id,
        zIndex: ann.kind === 'zone' ? 0 : nextZ(s.nodes, s.annotations),
      };
      set({
        annotations: [...s.annotations, full],
        selectedNodeIds: [],
        selectedConnectionIds: [],
        selectedAnnotationIds: [id],
      });
      persistCurrent();
      return id;
    },

    updateAnnotation: (id, patch, recordHistory = true) => {
      if (recordHistory) get().pushHistory();
      set((s) => ({
        annotations: s.annotations.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      }));
      persistCurrent();
    },

    setAnnotationPositions: (updates) => {
      set((s) => ({
        annotations: s.annotations.map((a) => {
          const u = updates[a.id];
          if (!u) return a;
          return {
            ...a,
            x: u.x,
            y: u.y,
            ...(u.x2 !== undefined ? { x2: u.x2 } : {}),
            ...(u.y2 !== undefined ? { y2: u.y2 } : {}),
          };
        }),
      }));
      persistCurrent();
    },

    selectOnlyNode: (id, additive = false) => {
      const s = get();
      const target = s.nodes.find((n) => n.id === id);
      const groupMembers = target?.groupId
        ? s.nodes.filter((n) => n.groupId === target.groupId).map((n) => n.id)
        : [id];
      const groupAnns = target?.groupId
        ? s.annotations.filter((a) => a.groupId === target.groupId).map((a) => a.id)
        : [];

      if (additive) {
        const exists = s.selectedNodeIds.includes(id);
        const nextNodes = exists
          ? s.selectedNodeIds.filter((x) => !groupMembers.includes(x))
          : Array.from(new Set([...s.selectedNodeIds, ...groupMembers]));
        const nextAnns = exists
          ? s.selectedAnnotationIds.filter((x) => !groupAnns.includes(x))
          : Array.from(new Set([...s.selectedAnnotationIds, ...groupAnns]));
        set({
          selectedNodeIds: nextNodes,
          selectedAnnotationIds: nextAnns,
          highlightedNodeIds: [],
          highlightedConnectionIds: [],
        });
      } else {
        set({
          selectedNodeIds: groupMembers,
          selectedConnectionIds: [],
          selectedAnnotationIds: groupAnns,
          highlightedNodeIds: [],
          highlightedConnectionIds: [],
        });
      }
    },

    selectOnlyConnection: (id, additive = false) => {
      const s = get();
      if (additive) {
        const exists = s.selectedConnectionIds.includes(id);
        set({
          selectedConnectionIds: exists
            ? s.selectedConnectionIds.filter((x) => x !== id)
            : [...s.selectedConnectionIds, id],
        });
      } else {
        set({
          selectedNodeIds: [],
          selectedConnectionIds: [id],
          selectedAnnotationIds: [],
          highlightedNodeIds: [],
          highlightedConnectionIds: [],
        });
      }
    },

    selectOnlyAnnotation: (id, additive = false) => {
      const s = get();
      if (additive) {
        const exists = s.selectedAnnotationIds.includes(id);
        set({
          selectedAnnotationIds: exists
            ? s.selectedAnnotationIds.filter((x) => x !== id)
            : [...s.selectedAnnotationIds, id],
        });
      } else {
        set({
          selectedNodeIds: [],
          selectedConnectionIds: [],
          selectedAnnotationIds: [id],
          highlightedNodeIds: [],
          highlightedConnectionIds: [],
        });
      }
    },

    setSelection: (selectedNodeIds, selectedConnectionIds, selectedAnnotationIds) =>
      set({
        selectedNodeIds,
        selectedConnectionIds,
        selectedAnnotationIds,
        highlightedNodeIds: [],
        highlightedConnectionIds: [],
      }),

    clearSelection: () =>
      set({
        selectedNodeIds: [],
        selectedConnectionIds: [],
        selectedAnnotationIds: [],
      }),

    setHighlight: (highlightedNodeIds, highlightedConnectionIds) =>
      set({ highlightedNodeIds, highlightedConnectionIds }),

    deleteSelected: () => {
      const s = get();
      if (
        s.selectedNodeIds.length === 0 &&
        s.selectedConnectionIds.length === 0 &&
        s.selectedAnnotationIds.length === 0
      ) {
        return;
      }
      get().pushHistory();
      const delNodes = new Set(s.selectedNodeIds);
      const delConns = new Set(s.selectedConnectionIds);
      const delAnns = new Set(s.selectedAnnotationIds);

      set({
        nodes: s.nodes.filter((n) => !delNodes.has(n.id)),
        connections: s.connections.filter(
          (c) =>
            !delConns.has(c.id) &&
            !delNodes.has(c.fromNodeId) &&
            (!c.toNodeId || !delNodes.has(c.toNodeId)),
        ),
        annotations: s.annotations.filter((a) => !delAnns.has(a.id)),
        selectedNodeIds: [],
        selectedConnectionIds: [],
        selectedAnnotationIds: [],
      });
      persistCurrent();
    },

    duplicateSelected: () => {
      const s = get();
      if (s.selectedNodeIds.length === 0 && s.selectedAnnotationIds.length === 0) return;
      get().pushHistory();
      const offset = 32;
      let z = nextZ(s.nodes, s.annotations);
      const idMap = new Map<string, string>();
      const newNodes: EquipmentNode[] = [];

      for (const n of s.nodes) {
        if (!s.selectedNodeIds.includes(n.id)) continue;
        const nid = createId('eq');
        idMap.set(n.id, nid);
        newNodes.push({
          ...structuredClone(n),
          id: nid,
          x: n.x + offset,
          y: n.y + offset,
          zIndex: z++,
          groupId: undefined,
        });
      }

      const newConns: Connection[] = [];
      for (const c of s.connections) {
        if (idMap.has(c.fromNodeId) && c.toNodeId && idMap.has(c.toNodeId)) {
          newConns.push({
            ...structuredClone(c),
            id: createId('conn'),
            fromNodeId: idMap.get(c.fromNodeId)!,
            toNodeId: idMap.get(c.toNodeId)!,
          });
        }
      }

      const newAnns: Annotation[] = [];
      for (const a of s.annotations) {
        if (!s.selectedAnnotationIds.includes(a.id)) continue;
        newAnns.push({
          ...structuredClone(a),
          id: createId('ann'),
          x: a.x + offset,
          y: a.y + offset,
          ...(a.x2 !== undefined ? { x2: a.x2 + offset } : {}),
          ...(a.y2 !== undefined ? { y2: a.y2 + offset } : {}),
          zIndex: z++,
          groupId: undefined,
        });
      }

      set({
        nodes: [...s.nodes, ...newNodes],
        connections: [...s.connections, ...newConns],
        annotations: [...s.annotations, ...newAnns],
        selectedNodeIds: newNodes.map((n) => n.id),
        selectedConnectionIds: [],
        selectedAnnotationIds: newAnns.map((a) => a.id),
      });
      persistCurrent();
    },

    rotateSelected: (deltaDeg) => {
      const s = get();
      if (s.selectedNodeIds.length === 0) return;
      get().pushHistory();
      set({
        nodes: s.nodes.map((n) =>
          s.selectedNodeIds.includes(n.id)
            ? { ...n, rotation: (n.rotation + deltaDeg + 360) % 360 }
            : n,
        ),
      });
      persistCurrent();
    },

    flipSelectedX: (boundsLookup) => {
      const s = get();
      if (s.selectedNodeIds.length === 0) return;
      get().pushHistory();
      const selected = s.nodes.filter((n) => s.selectedNodeIds.includes(n.id));
      let groupCenterX: number | null = null;
      if (selected.length > 1 && boundsLookup) {
        let minX = Infinity;
        let maxX = -Infinity;
        for (const n of selected) {
          const b = boundsLookup(n);
          minX = Math.min(minX, b.x);
          maxX = Math.max(maxX, b.x + b.width);
        }
        groupCenterX = (minX + maxX) / 2;
      }

      set({
        nodes: s.nodes.map((n) => {
          if (!s.selectedNodeIds.includes(n.id)) return n;
          const nextRot = (360 - n.rotation) % 360;
          if (groupCenterX !== null && boundsLookup) {
            const b = boundsLookup(n);
            const nodeCx = b.x + b.width / 2;
            const mirroredCx = 2 * groupCenterX - nodeCx;
            return {
              ...n,
              x: Math.round(n.x + (mirroredCx - nodeCx)),
              rotation: nextRot,
              flipX: !n.flipX,
            };
          }
          return { ...n, rotation: nextRot, flipX: !n.flipX };
        }),
      });
      persistCurrent();
    },

    flipSelectedY: (boundsLookup) => {
      const s = get();
      if (s.selectedNodeIds.length === 0) return;
      get().pushHistory();
      const selected = s.nodes.filter((n) => s.selectedNodeIds.includes(n.id));
      let groupCenterY: number | null = null;
      if (selected.length > 1 && boundsLookup) {
        let minY = Infinity;
        let maxY = -Infinity;
        for (const n of selected) {
          const b = boundsLookup(n);
          minY = Math.min(minY, b.y);
          maxY = Math.max(maxY, b.y + b.height);
        }
        groupCenterY = (minY + maxY) / 2;
      }

      set({
        nodes: s.nodes.map((n) => {
          if (!s.selectedNodeIds.includes(n.id)) return n;
          const nextRot = (360 - n.rotation) % 360;
          if (groupCenterY !== null && boundsLookup) {
            const b = boundsLookup(n);
            const nodeCy = b.y + b.height / 2;
            const mirroredCy = 2 * groupCenterY - nodeCy;
            return {
              ...n,
              y: Math.round(n.y + (mirroredCy - nodeCy)),
              rotation: nextRot,
              flipY: !n.flipY,
            };
          }
          return { ...n, rotation: nextRot, flipY: !n.flipY };
        }),
      });
      persistCurrent();
    },

    reorderSelected: (direction) => {
      const s = get();
      if (s.selectedNodeIds.length === 0 && s.selectedAnnotationIds.length === 0) return;
      get().pushHistory();
      const allZ = [...s.nodes.map((n) => n.zIndex), ...s.annotations.map((a) => a.zIndex)];
      const maxZ = Math.max(0, ...allZ);
      const minZ = Math.min(0, ...allZ);

      const delta = (z: number) => {
        if (direction === 'front') return maxZ + 1;
        if (direction === 'back') return minZ - 1;
        if (direction === 'forward') return z + 1;
        return z - 1;
      };

      set({
        nodes: s.nodes.map((n) =>
          s.selectedNodeIds.includes(n.id) ? { ...n, zIndex: delta(n.zIndex) } : n,
        ),
        annotations: s.annotations.map((a) =>
          s.selectedAnnotationIds.includes(a.id) ? { ...a, zIndex: delta(a.zIndex) } : a,
        ),
      });
      persistCurrent();
    },

    groupSelected: () => {
      const s = get();
      if (s.selectedNodeIds.length + s.selectedAnnotationIds.length < 2) return;
      get().pushHistory();
      const gid = createId('grp');
      set({
        nodes: s.nodes.map((n) =>
          s.selectedNodeIds.includes(n.id) ? { ...n, groupId: gid } : n,
        ),
        annotations: s.annotations.map((a) =>
          s.selectedAnnotationIds.includes(a.id) ? { ...a, groupId: gid } : a,
        ),
      });
      persistCurrent();
    },

    ungroupSelected: () => {
      const s = get();
      get().pushHistory();
      set({
        nodes: s.nodes.map((n) =>
          s.selectedNodeIds.includes(n.id) ? { ...n, groupId: undefined } : n,
        ),
        annotations: s.annotations.map((a) =>
          s.selectedAnnotationIds.includes(a.id) ? { ...a, groupId: undefined } : a,
        ),
      });
      persistCurrent();
    },

    addCustomEquipment: (def) => {
      const full: CustomEquipmentDef = {
        ...def,
        id: createId('custom'),
        createdAt: new Date().toISOString(),
      };
      set((s) => ({
        customEquipment: [full, ...s.customEquipment],
      }));
      persistCurrent();
      return full;
    },

    deleteCustomEquipment: (id) => {
      set((s) => ({
        customEquipment: s.customEquipment.filter((c) => c.id !== id),
      }));
      persistCurrent();
    },

    loadScene: (scene, projectName) => {
      get().pushHistory();
      const cloned = cloneSnapshot(scene);
      set((s) => ({
        projectName: projectName ?? s.projectName,
        nodes: cloned.nodes,
        connections: cloned.connections,
        annotations: cloned.annotations,
        selectedNodeIds: [],
        selectedConnectionIds: [],
        selectedAnnotationIds: [],
        highlightedNodeIds: [],
        highlightedConnectionIds: [],
      }));
      persistCurrent();
    },

    loadProjectFile: (file) => {
      get().pushHistory();
      const existingIds = new Set(get().customEquipment.map((c) => c.id));
      const mergedCustom = [
        ...get().customEquipment,
        ...file.customEquipment.filter((c) => !existingIds.has(c.id)),
      ];
      const cloned = cloneSnapshot(file.scene);
      set({
        projectName: file.name,
        nodes: cloned.nodes,
        connections: cloned.connections,
        annotations: cloned.annotations,
        customEquipment: mergedCustom,
        selectedNodeIds: [],
        selectedConnectionIds: [],
        selectedAnnotationIds: [],
        highlightedNodeIds: [],
        highlightedConnectionIds: [],
      });
      persistCurrent();
    },

    clearScene: () => {
      get().pushHistory();
      set({
        nodes: [],
        connections: [],
        annotations: [],
        selectedNodeIds: [],
        selectedConnectionIds: [],
        selectedAnnotationIds: [],
        highlightedNodeIds: [],
        highlightedConnectionIds: [],
      });
      persistCurrent();
    },
  };
});
