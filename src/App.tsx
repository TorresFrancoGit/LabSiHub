import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Dna, Factory, FlaskConical, Wind } from 'lucide-react';
import { CATALOG_DEFS, getCatalogDef } from './catalog/registry';
import { TEMPLATES } from './catalog/templates';
import { LabCanvas } from './components/canvas/LabCanvas';
import { MiniMap } from './components/canvas/MiniMap';
import { RightPanel } from './components/inspector/RightPanel';
import { BomModal } from './components/modals/BomModal';
import { CustomEquipmentModal } from './components/modals/CustomEquipmentModal';
import { ExportModal } from './components/modals/ExportModal';
import { TemplatesModal } from './components/modals/TemplatesModal';
import { CatalogSidebar } from './components/sidebar/CatalogSidebar';
import { BottomBar } from './components/toolbar/BottomBar';
import { TopToolbar } from './components/toolbar/TopToolbar';
import {
  getNodeWorldBounds,
  getNodeWorldPorts,
  getSceneBounds,
} from './engine/geometry';
import { validateScene } from './engine/validator';
import { computeFitViewport, stepZoomCentered, zoomAroundPoint } from './engine/zoom';
import { useCanvasStore } from './store/useCanvasStore';
import type {
  CustomEquipmentDef,
  PortDefinition,
  TemplateDef,
  ValidationIssue,
} from './types/scene';

export function App() {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [rightTab, setRightTab] = useState<'inspector' | 'validation' | null>(null);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [bomOpen, setBomOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const nodes = useCanvasStore((s) => s.nodes);
  const connections = useCanvasStore((s) => s.connections);
  const annotations = useCanvasStore((s) => s.annotations);
  const customEquipment = useCanvasStore((s) => s.customEquipment);
  const viewport = useCanvasStore((s) => s.viewport);
  const theme = useCanvasStore((s) => s.theme);

  const selectedNodeIds = useCanvasStore((s) => s.selectedNodeIds);
  const selectedConnectionIds = useCanvasStore((s) => s.selectedConnectionIds);
  const selectedAnnotationIds = useCanvasStore((s) => s.selectedAnnotationIds);

  const setTool = useCanvasStore((s) => s.setTool);
  const setViewport = useCanvasStore((s) => s.setViewport);
  const addNode = useCanvasStore((s) => s.addNode);
  const addCustomEquipment = useCanvasStore((s) => s.addCustomEquipment);
  const loadScene = useCanvasStore((s) => s.loadScene);
  const setHighlight = useCanvasStore((s) => s.setHighlight);
  const selectOnlyNode = useCanvasStore((s) => s.selectOnlyNode);
  const selectOnlyConnection = useCanvasStore((s) => s.selectOnlyConnection);
  const undo = useCanvasStore((s) => s.undo);
  const redo = useCanvasStore((s) => s.redo);
  const deleteSelected = useCanvasStore((s) => s.deleteSelected);
  const duplicateSelected = useCanvasStore((s) => s.duplicateSelected);
  const rotateSelected = useCanvasStore((s) => s.rotateSelected);
  const flipSelectedX = useCanvasStore((s) => s.flipSelectedX);
  const flipSelectedY = useCanvasStore((s) => s.flipSelectedY);
  const groupSelected = useCanvasStore((s) => s.groupSelected);
  const ungroupSelected = useCanvasStore((s) => s.ungroupSelected);
  const clearSelection = useCanvasStore((s) => s.clearSelection);

  // Sync Tailwind dark mode class on root html element
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const customMap = useMemo(
    () => Object.fromEntries(customEquipment.map((c) => [c.id, c])),
    [customEquipment],
  );

  const selectionSignature = `${selectedNodeIds.join(',')}|${selectedConnectionIds.join(',')}|${selectedAnnotationIds.join(',')}`;
  useEffect(() => {
    if (
      selectedNodeIds.length > 0 ||
      selectedConnectionIds.length > 0 ||
      selectedAnnotationIds.length > 0
    ) {
      setRightTab('inspector');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectionSignature]);

  const issues = useMemo(
    () => validateScene(nodes, connections, getCatalogDef, customMap),
    [nodes, connections, customMap],
  );

  const fitViewToBounds = useCallback(
    (
      targetNodes = useCanvasStore.getState().nodes,
      targetAnns = useCanvasStore.getState().annotations,
      targetConns = useCanvasStore.getState().connections,
    ) => {
      const state = useCanvasStore.getState();
      const cMap = Object.fromEntries(state.customEquipment.map((c) => [c.id, c]));
      const bounds = getSceneBounds(targetNodes, targetAnns, getCatalogDef, cMap, targetConns);
      if (!bounds) {
        setViewport({ x: 140, y: 80, zoom: 1 });
        return;
      }
      const next = computeFitViewport(bounds, window.innerWidth, window.innerHeight, {
        left: sidebarOpen ? 324 : 48,
        right: rightTab ? 340 : 64,
        top: 84,
        bottom: 76,
      });
      setViewport(next);
    },
    [setViewport, sidebarOpen, rightTab],
  );

  const fitViewToSelection = useCallback(() => {
    const state = useCanvasStore.getState();
    const selNodes = state.nodes.filter((n) => state.selectedNodeIds.includes(n.id));
    const selAnns = state.annotations.filter((a) => state.selectedAnnotationIds.includes(a.id));
    if (selNodes.length === 0 && selAnns.length === 0) return;
    fitViewToBounds(selNodes, selAnns, []);
  }, [fitViewToBounds]);

  const handleLoadTemplate = useCallback(
    (tpl: TemplateDef, openValidator = tpl.category === 'didactico') => {
      loadScene(tpl.scene, tpl.name);
      if (openValidator) setRightTab('validation');
      requestAnimationFrame(() => {
        fitViewToBounds(tpl.scene.nodes, tpl.scene.annotations, tpl.scene.connections);
      });
    },
    [loadScene, fitViewToBounds],
  );

  const handleAddEquipmentAtCenter = useCallback(
    (type: string) => {
      const leftPad = sidebarOpen ? 316 : 0;
      const screenCx = leftPad + (window.innerWidth - leftPad) / 2;
      const screenCy = window.innerHeight / 2;
      const worldX = (screenCx - viewport.x) / viewport.zoom;
      const worldY = (screenCy - viewport.y) / viewport.zoom;

      let defaultParams = {};
      let w = 100;
      let h = 100;
      if (type.startsWith('custom:')) {
        const c = customMap[type.slice('custom:'.length)];
        if (c) {
          w = c.width;
          h = c.height;
        }
      } else {
        const def = getCatalogDef(type);
        if (!def) return;
        defaultParams = def.defaultParams;
        const sz = def.getSize(def.defaultParams);
        w = sz.width;
        h = sz.height;
      }

      const jitter = (nodes.length % 5) * 14;
      addNode(
        type,
        Math.round(worldX - w / 2 + jitter),
        Math.round(worldY - h / 2 + jitter),
        defaultParams,
      );
    },
    [sidebarOpen, viewport, customMap, nodes.length, addNode],
  );

  const handleCreateCustomEquipment = useCallback(
    (def: Omit<CustomEquipmentDef, 'id' | 'createdAt'>, insertNow: boolean) => {
      const created = addCustomEquipment(def);
      if (insertNow) {
        const leftPad = sidebarOpen ? 316 : 0;
        const screenCx = leftPad + (window.innerWidth - leftPad) / 2;
        const screenCy = window.innerHeight / 2;
        const worldX = (screenCx - viewport.x) / viewport.zoom;
        const worldY = (screenCy - viewport.y) / viewport.zoom;
        addNode(
          `custom:${created.id}`,
          Math.round(worldX - created.width / 2),
          Math.round(worldY - created.height / 2),
          {},
          created.name,
        );
      }
    },
    [addCustomEquipment, addNode, sidebarOpen, viewport],
  );

  const handleSaveSelectionAsCustom = useCallback(() => {
    const state = useCanvasStore.getState();
    const selNodes = state.nodes.filter((n) => state.selectedNodeIds.includes(n.id));
    if (selNodes.length === 0) return;

    const name = window.prompt(
      'Nombre para guardar esta selección en "Propias":',
      'Ensamble propio',
    );
    if (!name || !name.trim()) return;

    const cMap = Object.fromEntries(state.customEquipment.map((c) => [c.id, c]));
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const n of selNodes) {
      const b = getNodeWorldBounds(n, getCatalogDef, cMap);
      minX = Math.min(minX, b.x);
      minY = Math.min(minY, b.y);
      maxX = Math.max(maxX, b.x + b.width);
      maxY = Math.max(maxY, b.y + b.height);
    }

    const width = Math.max(40, Math.round(maxX - minX));
    const height = Math.max(40, Math.round(maxY - minY));

    const compositeNodes = selNodes.map((n) => ({
      ...structuredClone(n),
      x: n.x - minX,
      y: n.y - minY,
      groupId: undefined,
    }));

    const ports: PortDefinition[] = [];
    let pCount = 0;
    for (const n of selNodes) {
      const wPorts = getNodeWorldPorts(n, getCatalogDef, cMap);
      for (const wp of wPorts) {
        if (wp.kind === 'clamp') continue;
        pCount += 1;
        ports.push({
          id: `comp_p_${pCount}`,
          label: wp.label,
          x: Math.round(wp.worldX - minX),
          y: Math.round(wp.worldY - minY),
          angle: wp.worldAngle,
          kind: wp.kind,
          role: wp.role,
          jointSize: wp.jointSize,
        });
      }
    }

    addCustomEquipment({
      name: name.trim(),
      description: `Pieza compuesta de ${selNodes.length} elemento(s)`,
      width,
      height,
      sourceKind: 'composite',
      compositeNodes,
      ports,
    });
  }, [addCustomEquipment]);

  const handleFocusIssue = useCallback(
    (issue: ValidationIssue) => {
      setHighlight(issue.nodeIds, issue.connectionIds);
      const state = useCanvasStore.getState();
      const targetNodes = state.nodes.filter((n) => issue.nodeIds.includes(n.id));
      if (targetNodes.length > 0) {
        fitViewToBounds(targetNodes, [], []);
      }
    },
    [setHighlight, fitViewToBounds],
  );

  const handleEditIssueTarget = useCallback(
    (issue: ValidationIssue) => {
      if (issue.connectionIds.length > 0 && issue.nodeIds.length === 0) {
        selectOnlyConnection(issue.connectionIds[0]);
      } else if (issue.nodeIds.length > 0) {
        const targetId = issue.nodeIds[issue.nodeIds.length - 1];
        selectOnlyNode(targetId);
      }
      setRightTab('inspector');
    },
    [selectOnlyConnection, selectOnlyNode],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      // Zoom keyboard shortcuts
      if (mod && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        const cur = useCanvasStore.getState().viewport;
        setViewport(stepZoomCentered(cur, 'in', window.innerWidth, window.innerHeight));
        return;
      }
      if (mod && e.key === '-') {
        e.preventDefault();
        const cur = useCanvasStore.getState().viewport;
        setViewport(stepZoomCentered(cur, 'out', window.innerWidth, window.innerHeight));
        return;
      }
      if (mod && e.key === '0') {
        e.preventDefault();
        const cur = useCanvasStore.getState().viewport;
        setViewport(zoomAroundPoint(cur, 1, window.innerWidth / 2, window.innerHeight / 2));
        return;
      }
      if (e.shiftKey && e.code === 'Digit1') {
        e.preventDefault();
        fitViewToBounds();
        return;
      }
      if (e.shiftKey && e.code === 'Digit2') {
        e.preventDefault();
        fitViewToSelection();
        return;
      }

      if (mod && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (mod && key === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if (mod && key === 'd') {
        e.preventDefault();
        duplicateSelected();
        return;
      }
      if (mod && key === 'g') {
        e.preventDefault();
        if (e.shiftKey) ungroupSelected();
        else groupSelected();
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteSelected();
        return;
      }
      if (e.key === 'Escape') {
        setTool('select');
        clearSelection();
        setHighlight([], []);
        return;
      }

      if (mod) return;
      if (key === 'v') setTool('select');
      else if (key === 'h') setTool('pan');
      else if (key === 'c') setTool('connect');
      else if (key === 't') setTool('text');
      else if (key === 'a') setTool('arrow');
      else if (key === 'l') setTool('line');
      else if (key === 'r') setTool('rect');
      else if (key === 'o') setTool('ellipse');
      else if (key === 'z') setTool('zone');
      else if (key === 'q') rotateSelected(-15);
      else if (key === 'e') rotateSelected(15);
      else if (key === 'x') {
        const st = useCanvasStore.getState();
        const cMap = Object.fromEntries(st.customEquipment.map((c) => [c.id, c]));
        flipSelectedX((n) => getNodeWorldBounds(n, getCatalogDef, cMap));
      } else if (key === 'y') {
        const st = useCanvasStore.getState();
        const cMap = Object.fromEntries(st.customEquipment.map((c) => [c.id, c]));
        flipSelectedY((n) => getNodeWorldBounds(n, getCatalogDef, cMap));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    undo,
    redo,
    duplicateSelected,
    groupSelected,
    ungroupSelected,
    deleteSelected,
    setTool,
    clearSelection,
    setHighlight,
    rotateSelected,
    flipSelectedX,
    flipSelectedY,
    setViewport,
    fitViewToBounds,
    fitViewToSelection,
  ]);

  const quickSteam = TEMPLATES.find((t) => t.id === 'steam-distillation')!;
  const quickBio = TEMPLATES.find((t) => t.id === 'aerobic-bioreactor')!;
  const quickPlant = TEMPLATES.find((t) => t.id === 'unit-ops-plant')!;
  const quickChallenge = TEMPLATES.find((t) => t.id === 'didactic-challenge')!;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      <LabCanvas svgRef={svgRef} />

      {nodes.length === 0 && annotations.length === 0 && (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center p-4">
          <div className="pointer-events-auto max-w-md rounded-2xl border border-slate-200/90 bg-white/94 p-6 text-center shadow-lg backdrop-blur dark:border-slate-700/90 dark:bg-slate-900/94">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-600 to-teal-500 text-white shadow-sm">
              <FlaskConical className="h-5 w-5" />
            </div>
            <h1 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
              Bienvenido a LabSiHub
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {CATALOG_DEFS.length} equipos paramétricos (vidrio, plástico, cerámica e ISO 10628) y{' '}
              {TEMPLATES.length} plantillas listas para clases, guías e informes.
            </p>
            <div className="mt-4 space-y-1.5 text-left">
              <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Accesos rápidos a plantillas
              </p>
              <button
                type="button"
                onClick={() => handleLoadTemplate(quickSteam, false)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left text-xs font-semibold text-slate-800 transition hover:border-sky-400 hover:bg-sky-50/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-sky-500"
              >
                <Wind className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                <span>Destilación por arrastre de vapor</span>
              </button>
              <button
                type="button"
                onClick={() => handleLoadTemplate(quickBio, false)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left text-xs font-semibold text-slate-800 transition hover:border-emerald-400 hover:bg-emerald-50/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-emerald-500"
              >
                <Dna className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Biorreactor agitado aerobio (STR)</span>
              </button>
              <button
                type="button"
                onClick={() => handleLoadTemplate(quickPlant, false)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left text-xs font-semibold text-slate-800 transition hover:border-violet-400 hover:bg-violet-50/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-violet-500"
              >
                <Factory className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
                <span>Proceso: Intercambiador + Reactor + Columna</span>
              </button>
              <button
                type="button"
                onClick={() => handleLoadTemplate(quickChallenge, true)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-2 text-left text-xs font-semibold text-amber-900 transition hover:border-amber-400 hover:bg-amber-50 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>Desafío de clase: ¡Encontrá los 3 errores!</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <TopToolbar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        validationOpen={rightTab === 'validation'}
        onToggleValidation={() =>
          setRightTab((cur) => (cur === 'validation' ? null : 'validation'))
        }
        issues={issues}
        onOpenTemplates={() => setTemplatesOpen(true)}
        onOpenBom={() => setBomOpen(true)}
        onOpenExport={() => setExportOpen(true)}
      />

      <CatalogSidebar
        open={sidebarOpen}
        onAddEquipmentAtCenter={handleAddEquipmentAtCenter}
        onLoadTemplate={(tpl) => handleLoadTemplate(tpl)}
        onOpenCustomBuilder={() => setCustomModalOpen(true)}
        onSaveSelectionAsCustom={handleSaveSelectionAsCustom}
      />

      <RightPanel
        activeTab={rightTab}
        onChangeTab={(next) => {
          setRightTab(next);
          if (next === null) setHighlight([], []);
        }}
        issues={issues}
        onFocusIssue={handleFocusIssue}
        onEditIssueTarget={handleEditIssueTarget}
        onSaveSelectionAsCustom={handleSaveSelectionAsCustom}
      />

      <MiniMap rightOffsetPx={rightTab ? 332 : 12} />

      <BottomBar
        onFitView={() => fitViewToBounds()}
        onFitSelection={fitViewToSelection}
      />

      <CustomEquipmentModal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        onCreate={handleCreateCustomEquipment}
      />

      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} svgRef={svgRef} />

      <BomModal open={bomOpen} onClose={() => setBomOpen(false)} />

      <TemplatesModal
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        onSelectTemplate={(tpl) => handleLoadTemplate(tpl)}
      />
    </div>
  );
}

export default App;
