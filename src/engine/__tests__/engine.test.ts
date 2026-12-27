import { describe, expect, it } from 'vitest';
import { ALL_CATALOG_ENTRIES, CATALOG_DEFS, getCatalogDef } from '../../catalog/registry';
import { TEMPLATES } from '../../catalog/templates';
import {
  bomToCsv,
  bomToMarkdown,
  buildBom,
  parseProject,
  serializeProject,
} from '../exporter';
import {
  angularDistanceDeg,
  getNodeWorldBounds,
  getNodeWorldPorts,
  getSceneBounds,
  localToWorldAngle,
  localToWorldPoint,
} from '../geometry';
import { computeConnectionRoute } from '../routing';
import {
  compareJointSizes,
  detectPhysicalMates,
  evaluatePhysicalSnap,
  findBestPortSnap,
} from '../snapping';
import { validateScene } from '../validator';
import {
  MAX_ZOOM,
  MIN_ZOOM,
  computeFitViewport,
  computeWheelZoom,
  stepZoomCentered,
  zoomAroundPoint,
} from '../zoom';
import { useCanvasStore } from '../../store/useCanvasStore';
import type { Connection, EquipmentNode } from '../../types/scene';

describe('LabSiHub complete catalog integrity (100+ glass/plastic/ceramic/bio/ISO items)', () => {
  it('registers at least 100 unique parametric equipment items across 6 categories', () => {
    expect(CATALOG_DEFS.length).toBeGreaterThanOrEqual(100);
    const types = new Set(CATALOG_DEFS.map((d) => d.type));
    expect(types.size).toBe(CATALOG_DEFS.length);

    const categories = new Set(CATALOG_DEFS.map((d) => d.category));
    expect(categories.size).toBe(6);

    // Verify glass, plastic/PTFE, ceramic/porcelain, bio, extended lab & unit-op coverage
    const allTags = CATALOG_DEFS.flatMap((d) => d.tags);
    expect(allTags).toContain('vidrio');
    expect(allTags).toContain('plastico');
    expect(allTags).toContain('ptfe');
    expect(allTags).toContain('porcelana');
    expect(allTags).toContain('biorreactor');
    expect(allTags).toContain('clevenger');
    expect(allTags).toContain('arrastre');
    expect(allTags).toContain('vaca');
    expect(allTags).toContain('ultrasonico');
    expect(allTags).toContain('liofilizador');
    expect(allTags).toContain('biogas');
  });

  it('produces valid geometry, unique ports, and renders cleanly across EVERY item and variant', () => {
    for (const entry of ALL_CATALOG_ENTRIES) {
      const def = entry.def;
      const baseSize = def.getSize(def.defaultParams);
      expect(baseSize.width, `${def.type} width`).toBeGreaterThan(15);
      expect(baseSize.height, `${def.type} height`).toBeGreaterThan(15);

      const basePorts = def.getPorts(def.defaultParams);
      const portIds = new Set(basePorts.map((p) => p.id));
      expect(portIds.size, `${def.type} duplicate port ids`).toBe(basePorts.length);

      // Verify SVG render function returns truthy React node without throwing
      expect(entry.render(def.defaultParams, `test_${def.type}`, 'lab')).toBeTruthy();

      for (const p of basePorts) {
        expect(Number.isFinite(p.x)).toBe(true);
        expect(Number.isFinite(p.y)).toBe(true);
        expect(p.x).toBeGreaterThanOrEqual(-12);
        expect(p.x).toBeLessThanOrEqual(baseSize.width + 12);
        expect(p.y).toBeGreaterThanOrEqual(-12);
        expect(p.y).toBeLessThanOrEqual(baseSize.height + 12);
      }

      const variantField = def.paramSchema.find((f) => f.key === 'variant');
      if (variantField?.options) {
        for (const opt of variantField.options) {
          const params = { ...def.defaultParams, variant: String(opt.value) };
          const sz = def.getSize(params);
          expect(sz.width, `${def.type}:${opt.value} width`).toBeGreaterThan(15);
          expect(sz.height, `${def.type}:${opt.value} height`).toBeGreaterThan(15);
          const vPorts = def.getPorts(params);
          const vIds = new Set(vPorts.map((p) => p.id));
          expect(vIds.size, `${def.type}:${opt.value} ports`).toBe(vPorts.length);
          expect(entry.render(params, `test_${def.type}_${opt.value}`, 'lab')).toBeTruthy();
        }
      }
    }
  });
});

describe('LabSiHub exhaustive fixed templates verification (55+ templates across Simple/Media/Compleja)', () => {
  it('provides at least 55 unique fixed templates spanning all categories and difficulty tiers', () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(55);
    const ids = new Set(TEMPLATES.map((t) => t.id));
    expect(ids.size).toBe(TEMPLATES.length);

    const cats = new Set(TEMPLATES.map((t) => t.category));
    expect(cats.has('destilacion')).toBe(true);
    expect(cats.has('laboratorio')).toBe(true);
    expect(cats.has('bioprocesos')).toBe(true);
    expect(cats.has('operaciones')).toBe(true);
    expect(cats.has('didactico')).toBe(true);

    const diffs = new Set(TEMPLATES.map((t) => t.difficulty));
    expect(diffs.has('simple')).toBe(true);
    expect(diffs.has('media')).toBe(true);
    expect(diffs.has('compleja')).toBe(true);
    expect(TEMPLATES.filter((t) => t.difficulty === 'simple').length).toBeGreaterThanOrEqual(8);
    expect(TEMPLATES.filter((t) => t.difficulty === 'media').length).toBeGreaterThanOrEqual(10);
  });

  it('verifies every node type, every connection port reference, bounds, BOM, and zero errors across all non-didactic templates', () => {
    const standardTemplates = TEMPLATES.filter((t) => t.category !== 'didactico');
    expect(standardTemplates.length).toBeGreaterThanOrEqual(54);

    for (const tpl of standardTemplates) {
      const nodeMap = new Map(tpl.scene.nodes.map((n) => [n.id, n]));

      // Every node references a valid catalog type
      for (const node of tpl.scene.nodes) {
        const def = getCatalogDef(node.type);
        expect(def, `Template "${tpl.id}" uses unknown type "${node.type}"`).toBeDefined();
      }

      // Every connection references existing nodes & valid port IDs
      for (const conn of tpl.scene.connections) {
        const fromNode = nodeMap.get(conn.fromNodeId);
        expect(fromNode, `Template "${tpl.id}" missing fromNode "${conn.fromNodeId}"`).toBeDefined();
        const fromPorts = getNodeWorldPorts(fromNode!, getCatalogDef, {});
        expect(
          fromPorts.some((p) => p.id === conn.fromPortId),
          `Template "${tpl.id}" conn "${conn.id}" invalid fromPort "${conn.fromPortId}" on "${fromNode!.type}"`,
        ).toBe(true);

        if (conn.toNodeId && conn.toPortId) {
          const toNode = nodeMap.get(conn.toNodeId);
          expect(toNode, `Template "${tpl.id}" missing toNode "${conn.toNodeId}"`).toBeDefined();
          const toPorts = getNodeWorldPorts(toNode!, getCatalogDef, {});
          expect(
            toPorts.some((p) => p.id === conn.toPortId),
            `Template "${tpl.id}" conn "${conn.id}" invalid toPort "${conn.toPortId}" on "${toNode!.type}"`,
          ).toBe(true);
        }
      }

      // Validation returns 0 errors and 0 warnings
      const issues = validateScene(tpl.scene.nodes, tpl.scene.connections, getCatalogDef, {});
      const serious = issues.filter((i) => i.severity === 'error' || i.severity === 'warning');
      expect(
        serious,
        `Template "${tpl.id}" (${tpl.name}) has unexpected validation issues: ${JSON.stringify(serious)}`,
      ).toHaveLength(0);

      // Bounds & BOM succeed cleanly
      const bounds = getSceneBounds(
        tpl.scene.nodes,
        tpl.scene.annotations,
        getCatalogDef,
        {},
        tpl.scene.connections,
      );
      expect(bounds, `Template "${tpl.id}" bounds`).not.toBeNull();
      expect(bounds!.width).toBeGreaterThan(40);
      expect(buildBom(tpl.scene.nodes, getCatalogDef, {}).length).toBeGreaterThan(0);
    }
  });

  it('catches all 3 intentional errors in the didactic challenge template', () => {
    const tpl = TEMPLATES.find((t) => t.id === 'didactic-challenge')!;
    const issues = validateScene(tpl.scene.nodes, tpl.scene.connections, getCatalogDef, {});
    const codes = issues.map((i) => i.code);
    expect(codes).toContain('JOINT_SIZE_MISMATCH');
    expect(codes).toContain('CONDENSER_COUNTERCURRENT');
    expect(codes).toContain('HEATED_OPEN_NECK');
  });
});

describe('LabSiHub ground-glass standards, compatibility & safety engine', () => {
  it('distinguishes exact match, ASTM vs ISO length difference, and diameter/spherical mismatch', () => {
    expect(compareJointSizes('24/40', '24/40')).toBe('exact');
    expect(compareJointSizes('29/32', '29/32')).toBe('exact');
    expect(compareJointSizes('S18/9', 'S18/9')).toBe('exact');
    expect(compareJointSizes('24/40', 'liso')).toBe('exact');

    expect(compareJointSizes('24/40', '24/29')).toBe('standard-length-warning');
    expect(compareJointSizes('14/20', '14/23')).toBe('standard-length-warning');
    expect(compareJointSizes('19/22', '19/26')).toBe('standard-length-warning');
    expect(compareJointSizes('29/42', '29/32')).toBe('standard-length-warning');

    expect(compareJointSizes('14/20', '24/40')).toBe('incompatible');
    expect(compareJointSizes('24/40', 'S18/9')).toBe('incompatible');
    expect(compareJointSizes('S18/9', 'S28/15')).toBe('incompatible');
  });

  it('rotates local port coordinates accurately and snaps ground glass joints magnetically', () => {
    const node: EquipmentNode = {
      id: 'n1',
      type: 'condenser',
      x: 100,
      y: 100,
      rotation: 90,
      flipX: false,
      scale: 1,
      zIndex: 1,
      label: '',
      showLabel: false,
      params: { variant: 'liebig', jointSize: '24/40', heightScale: 1 },
    };
    const pt = localToWorldPoint(node, 39, 8, { width: 78, height: 210 });
    expect(pt.x).toBeCloseTo(100 + 39 + 97, 1);
    expect(pt.y).toBeCloseTo(100 + 105, 1);

    const ok = evaluatePhysicalSnap(
      { id: 'a', label: 'A', x: 0, y: 0, angle: 90, kind: 'ground-joint-male', jointSize: '24/40' },
      { id: 'b', label: 'B', x: 0, y: 0, angle: 270, kind: 'ground-joint-female', jointSize: '24/40' },
    );
    expect(ok.compatibilityLevel).toBe('exact');

    const flask: EquipmentNode = {
      id: 'f1',
      type: 'round-flask',
      x: 200,
      y: 290,
      rotation: 0,
      flipX: false,
      scale: 1,
      zIndex: 1,
      label: '',
      showLabel: false,
      params: { volumeMl: 250, necks: 1, jointSize: '24/40' },
    };
    const head: EquipmentNode = {
      id: 'h1',
      type: 'adapter',
      x: 234,
      y: 206,
      rotation: 0,
      flipX: false,
      scale: 1,
      zIndex: 2,
      label: '',
      showLabel: false,
      params: { variant: 'distillation-head', jointSize: '24/40' },
    };
    const snap = findBestPortSnap(head, [flask, head], new Set(['h1']), getCatalogDef, {}, 24);
    expect(snap).not.toBeNull();
    expect(head.x + (snap?.dx ?? 0)).toBeCloseTo(228, 1);
    expect(head.y + (snap?.dy ?? 0)).toBeCloseTo(214, 1);
  });

  it('bridges 24/40 flask and 14/20 condenser cleanly with a reducing adapter', () => {
    const nodes: EquipmentNode[] = [
      {
        id: 'f1',
        type: 'round-flask',
        x: 200,
        y: 290,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 1,
        label: 'Balón 24/40',
        showLabel: false,
        params: { volumeMl: 250, necks: 1, jointSize: '24/40' },
      },
      {
        id: 'red1',
        type: 'reducing-adapter',
        x: 230,
        y: 242,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 2,
        label: 'Reductor',
        showLabel: false,
        params: { topJointSize: '14/20', bottomJointSize: '24/40' },
      },
      {
        id: 'c1',
        type: 'condenser',
        x: 217,
        y: 48,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 3,
        label: 'Condensador 14/20',
        showLabel: false,
        params: { variant: 'allihn', jointSize: '14/20', heightScale: 1 },
      },
    ];
    const mates = detectPhysicalMates(nodes, getCatalogDef, {}, 12);
    expect(mates).toHaveLength(2);
    expect(mates.every((m) => !m.sizeMismatch && !m.standardLengthWarning)).toBe(true);
    expect(validateScene(nodes, [], getCatalogDef, {}).filter((i) => i.severity === 'error')).toHaveLength(0);
  });

  it('flags CLOSED_HEATED_SYSTEM, ADDITION_FUNNEL_VACUUM_LOCK, GAS_CYLINDER_NO_REGULATOR, VACUUM_NO_COLD_TRAP, and BLOCKED_PUMP_FLOW', () => {
    const nodes: EquipmentNode[] = [
      { id: 'm1', type: 'heater', x: 193, y: 382, rotation: 0, flipX: false, scale: 1, zIndex: 1, label: 'Manta', showLabel: false, params: { variant: 'mantle', isOn: true } },
      { id: 'f1', type: 'round-flask', x: 200, y: 290, rotation: 0, flipX: false, scale: 1, zIndex: 2, label: 'Balón', showLabel: false, params: { volumeMl: 250, necks: 1, jointSize: '24/40' } },
      { id: 'c1', type: 'condenser', x: 217, y: 100, rotation: 0, flipX: false, scale: 1, zIndex: 3, label: 'Allihn', showLabel: false, params: { variant: 'allihn', jointSize: '24/40', heightScale: 1 } },
      { id: 's1', type: 'stopper', x: 238, y: 74, rotation: 0, flipX: false, scale: 1, zIndex: 4, label: 'Tapón', showLabel: false, params: { variant: 'glass', jointSize: '24/40' } },
      { id: 'af1', type: 'addition-funnel', x: 500, y: 100, rotation: 0, flipX: false, scale: 1, zIndex: 1, label: 'Embudo', showLabel: false, params: { variant: 'standard', valveOpen: 50, hasStopper: true, jointSize: '24/40' } },
      { id: 'cyl1', type: 'gas-cylinder', x: 640, y: 100, rotation: 0, flipX: false, scale: 1, zIndex: 1, label: 'N2', showLabel: false, params: { variant: 'N2', hasRegulator: false } },
      { id: 'sl1', type: 'schlenk-line', x: 800, y: 100, rotation: 0, flipX: false, scale: 1, zIndex: 1, label: 'Schlenk', showLabel: false, params: { portsCount: 3 } },
      { id: 'vp1', type: 'vacuum-pump', x: 800, y: 280, rotation: 0, flipX: false, scale: 1, zIndex: 1, label: 'Vacío', showLabel: false, params: { isOn: true } },
      { id: 'p1', type: 'pump', x: 500, y: 360, rotation: 0, flipX: false, scale: 1, zIndex: 1, label: 'P-1', showLabel: false, params: { variant: 'centrifugal', isOn: true } },
      { id: 'v1', type: 'valve', x: 660, y: 360, rotation: 0, flipX: false, scale: 1, zIndex: 1, label: 'V-1', showLabel: false, params: { variant: 'gate', valveOpen: 0 } },
    ];
    const conns: Connection[] = [
      { id: 'cg', fromNodeId: 'cyl1', fromPortId: 'out', toNodeId: 'sl1', toPortId: 'gas-left', kind: 'hose', fluid: 'gas', routeStyle: 'bezier', flowDirection: 'forward', strokeWidth: 3 },
      { id: 'cv', fromNodeId: 'sl1', fromPortId: 'vac-left', toNodeId: 'vp1', toPortId: 'inlet', kind: 'hose', fluid: 'vacuum', routeStyle: 'bezier', flowDirection: 'forward', strokeWidth: 3 },
      { id: 'cp', fromNodeId: 'p1', fromPortId: 'out', toNodeId: 'v1', toPortId: 'left', kind: 'pipe', fluid: 'process', routeStyle: 'orthogonal', flowDirection: 'forward', strokeWidth: 3 },
    ];
    const codes = validateScene(nodes, conns, getCatalogDef, {}).map((i) => i.code);
    expect(codes).toContain('CLOSED_HEATED_SYSTEM');
    expect(codes).toContain('ADDITION_FUNNEL_VACUUM_LOCK');
    expect(codes).toContain('GAS_CYLINDER_NO_REGULATOR');
    expect(codes).toContain('VACUUM_NO_COLD_TRAP');
    expect(codes).toContain('BLOCKED_PUMP_FLOW');
  });
});

describe('LabSiHub pro zoom engine, dark mode store, routing & serialization', () => {
  it('anchors world coordinates under cursor during zoom and respects min/max bounds', () => {
    const vp = { x: 100, y: 50, zoom: 1 };
    const anchorX = 420;
    const anchorY = 260;
    const worldBeforeX = (anchorX - vp.x) / vp.zoom;
    const worldBeforeY = (anchorY - vp.y) / vp.zoom;

    const zoomed = zoomAroundPoint(vp, 2.0, anchorX, anchorY);
    const worldAfterX = (anchorX - zoomed.x) / zoomed.zoom;
    const worldAfterY = (anchorY - zoomed.y) / zoomed.zoom;
    expect(worldAfterX).toBeCloseTo(worldBeforeX, 4);
    expect(worldAfterY).toBeCloseTo(worldBeforeY, 4);

    // Centered step zoom keeps screen center fixed
    const stepped = stepZoomCentered(vp, 'in', 1200, 800);
    expect(stepped.zoom).toBeGreaterThan(1);
    const centerBefore = (600 - vp.x) / vp.zoom;
    const centerAfter = (600 - stepped.x) / stepped.zoom;
    expect(centerAfter).toBeCloseTo(centerBefore, 4);

    // Wheel zoom clamps cleanly to MIN_ZOOM .. MAX_ZOOM
    let tiny = vp;
    for (let i = 0; i < 40; i++) tiny = computeWheelZoom(tiny, 180, true, 500, 400);
    expect(tiny.zoom).toBe(MIN_ZOOM);

    let huge = vp;
    for (let i = 0; i < 40; i++) huge = computeWheelZoom(huge, -180, true, 500, 400);
    expect(huge.zoom).toBe(MAX_ZOOM);

    // Fit viewport centers bounds inside insets
    const fitted = computeFitViewport(
      { x: 0, y: 0, width: 600, height: 400 },
      1280,
      720,
      { left: 320, right: 60, top: 80, bottom: 70 },
    );
    expect(fitted.zoom).toBeGreaterThan(0.5);
    expect(fitted.zoom).toBeLessThanOrEqual(1.35);
  });

  it('toggles dark mode and minimap cleanly in store', () => {
    const store = useCanvasStore.getState();
    const initial = store.theme;
    store.toggleTheme();
    expect(useCanvasStore.getState().theme).toBe(initial === 'dark' ? 'light' : 'dark');
    store.toggleTheme();
    expect(useCanvasStore.getState().theme).toBe(initial);

    const mm = store.showMinimap;
    store.toggleMinimap();
    expect(useCanvasStore.getState().showMinimap).toBe(!mm);
  });

  it('routes curves and round-trips project files & BOM exports', () => {
    const bez = computeConnectionRoute({ x: 0, y: 0, angle: 0 }, { x: 200, y: 120, angle: 180 }, 'bezier', true);
    const ortho = computeConnectionRoute({ x: 0, y: 0, angle: 0 }, { x: 200, y: 120, angle: 180 }, 'orthogonal', false);
    expect(bez.d).toMatch(/^M .* C /);
    expect(ortho.d).toMatch(/^M .* Q /);

    const tpl = TEMPLATES[0];
    const parsed = parseProject(serializeProject('Práctica 1', tpl.scene, []));
    expect(parsed.scene.nodes).toHaveLength(tpl.scene.nodes.length);

    const bom = buildBom(tpl.scene.nodes, getCatalogDef, {});
    expect(bomToMarkdown(bom, 'Práctica 1')).toContain('| Cant. | Equipo |');
    expect(bomToCsv(bom)).toContain('"Cantidad","Equipo"');
  });
});

describe('LabSiHub mirroring (flipX / flipY / group mirror) & physical realism engine', () => {
  it('mirrors local port coordinates and outward port angles accurately under flipX, flipY, and rotation', () => {
    const baseNode: EquipmentNode = {
      id: 'm_test',
      type: 'adapter',
      x: 100,
      y: 200,
      rotation: 0,
      flipX: false,
      flipY: false,
      scale: 1,
      zIndex: 1,
      label: '',
      showLabel: false,
      params: { variant: 'distillation-head', jointSize: '24/40' },
    };

    // Horizontal flip reflects X and reflects angle across Y axis (0° -> 180°, 30° -> 150°, 270° -> 270°)
    const flippedX: EquipmentNode = { ...baseNode, flipX: true };
    expect(localToWorldPoint(flippedX, 10, 20, { width: 100, height: 80 })).toEqual({ x: 190, y: 220 });
    expect(localToWorldAngle(flippedX, 0)).toBeCloseTo(180, 3);
    expect(localToWorldAngle(flippedX, 30)).toBeCloseTo(150, 3);
    expect(localToWorldAngle(flippedX, 270)).toBeCloseTo(270, 3);

    // Vertical flip reflects Y and reflects angle across X axis (270° -> 90°, 30° -> 330°)
    const flippedY: EquipmentNode = { ...baseNode, flipY: true };
    expect(localToWorldPoint(flippedY, 10, 20, { width: 100, height: 80 })).toEqual({ x: 110, y: 260 });
    expect(localToWorldAngle(flippedY, 270)).toBeCloseTo(90, 3);
    expect(localToWorldAngle(flippedY, 30)).toBeCloseTo(330, 3);

    // Combined flipX + flipY equals 180° point reflection
    const flippedBoth: EquipmentNode = { ...baseNode, flipX: true, flipY: true };
    expect(localToWorldPoint(flippedBoth, 10, 20, { width: 100, height: 80 })).toEqual({ x: 190, y: 260 });
    expect(localToWorldAngle(flippedBoth, 30)).toBeCloseTo(210, 3);

    expect(angularDistanceDeg(10, 350)).toBeCloseTo(20, 3);
    expect(angularDistanceDeg(30, 210)).toBeCloseTo(180, 3);
  });

  it('mirrors an entire multi-node distillation setup horizontally while keeping all joints coaxially mated and valid', () => {
    const simpleDist = TEMPLATES.find((t) => t.id === 'simple-distillation')!;
    const store = useCanvasStore.getState();
    store.loadScene(simpleDist.scene, 'Mirror Test');

    const allIds = useCanvasStore.getState().nodes.map((n) => n.id);
    useCanvasStore.getState().setSelection(allIds, [], []);
    const matesBefore = detectPhysicalMates(useCanvasStore.getState().nodes, getCatalogDef, {}, 12);

    // Mirror the entire distillation train horizontally!
    useCanvasStore
      .getState()
      .flipSelectedX((n) => getNodeWorldBounds(n, getCatalogDef, {}));

    const mirroredNodes = useCanvasStore.getState().nodes;
    const mirroredConns = useCanvasStore.getState().connections;
    expect(mirroredNodes.every((n) => n.flipX)).toBe(true);

    // Every physical ground-glass mate must survive mirroring with 0 angle mismatch!
    const matesAfter = detectPhysicalMates(mirroredNodes, getCatalogDef, {}, 12);
    expect(matesAfter.length).toBe(matesBefore.length);
    expect(matesAfter.every((m) => !m.sizeMismatch && !m.angleMismatch)).toBe(true);

    // Validation must still report 0 errors and 0 warnings!
    const issuesAfter = validateScene(mirroredNodes, mirroredConns, getCatalogDef, {});
    const serious = issuesAfter.filter((i) => i.severity === 'error' || i.severity === 'warning');
    expect(serious).toHaveLength(0);

    // Mirroring a second time + undo restores upright state cleanly
    useCanvasStore.getState().undo();
    expect(useCanvasStore.getState().nodes.every((n) => !n.flipX)).toBe(true);
  });

  it('detects gravity liquid spill on inverted open vessels, coaxial joint angle mismatch, uphill condenser slope, and inverted heater physics', () => {
    // 1. Open beaker with liquid flipped upside down (flipY: true) -> VESSEL_INVERTED_SPILL
    const upsideDownBeaker: EquipmentNode = {
      id: 'b_inv',
      type: 'beaker',
      x: 100,
      y: 100,
      rotation: 0,
      flipX: false,
      flipY: true,
      scale: 1,
      zIndex: 1,
      label: 'Vaso invertido',
      showLabel: false,
      params: { volumeMl: 250, liquidLevel: 50, liquidColor: '#38bdf8' },
    };
    const spillIssues = validateScene([upsideDownBeaker], [], getCatalogDef, {});
    expect(spillIssues.map((i) => i.code)).toContain('VESSEL_INVERTED_SPILL');

    // Empty inverted beaker (drying) -> NO spill warning
    const emptyBeaker: EquipmentNode = { ...upsideDownBeaker, params: { ...upsideDownBeaker.params, liquidLevel: 0 } };
    expect(validateScene([emptyBeaker], [], getCatalogDef, {}).map((i) => i.code)).not.toContain('VESSEL_INVERTED_SPILL');

    // 2. Ground joint angle mismatch (condenser rotated 90° jammed sideways into vertical flask neck)
    const flask: EquipmentNode = {
      id: 'f_ang',
      type: 'round-flask',
      x: 200,
      y: 300,
      rotation: 0,
      flipX: false,
      scale: 1,
      zIndex: 1,
      label: 'Balón',
      showLabel: false,
      params: { volumeMl: 250, necks: 1, jointSize: '24/40', liquidLevel: 40 },
    };
    const flaskTop = getNodeWorldPorts(flask, getCatalogDef, {}).find((p) => p.id === 'top')!;
    const sidewaysCond: EquipmentNode = {
      id: 'c_side',
      type: 'condenser',
      x: 0,
      y: 0,
      rotation: 90,
      flipX: false,
      scale: 1,
      zIndex: 2,
      label: 'Condensador cruzado',
      showLabel: false,
      params: { variant: 'liebig', jointSize: '24/40', heightScale: 1 },
    };
    const cBot0 = getNodeWorldPorts(sidewaysCond, getCatalogDef, {}).find((p) => p.id === 'bottom')!;
    const alignedSidewaysCond: EquipmentNode = {
      ...sidewaysCond,
      x: flaskTop.worldX - cBot0.worldX,
      y: flaskTop.worldY - cBot0.worldY,
    };
    const angleIssues = validateScene([flask, alignedSidewaysCond], [], getCatalogDef, {});
    expect(angleIssues.map((i) => i.code)).toContain('JOINT_ANGLE_MISMATCH');

    // 3. Distillation condenser sloping uphill (rotation 120° -> bottom higher than top, mated at both ends)
    const uphillCond: EquipmentNode = {
      id: 'c_up',
      type: 'condenser',
      x: 300,
      y: 200,
      rotation: 240,
      flipX: false,
      scale: 1,
      zIndex: 2,
      label: 'Liebig cuesta arriba',
      showLabel: false,
      params: { variant: 'liebig', jointSize: '24/40', heightScale: 1 },
    };
    const upPorts = getNodeWorldPorts(uphillCond, getCatalogDef, {});
    const upTop = upPorts.find((p) => p.id === 'top')!;
    const upBot = upPorts.find((p) => p.id === 'bottom')!;
    expect(upBot.worldY).toBeLessThan(upTop.worldY - 14);
    const dummyConns: Connection[] = [
      { id: 'cu1', fromNodeId: 'c_up', fromPortId: 'top', toNodeId: 'f_ang', toPortId: 'top', kind: 'hose', fluid: 'vapor', routeStyle: 'bezier', flowDirection: 'forward', strokeWidth: 3 },
      { id: 'cu2', fromNodeId: 'c_up', fromPortId: 'bottom', toNodeId: 'f_ang', toPortId: 'top', kind: 'hose', fluid: 'condensate', routeStyle: 'bezier', flowDirection: 'forward', strokeWidth: 3 },
    ];
    expect(validateScene([flask, uphillCond], dummyConns, getCatalogDef, {}).map((i) => i.code)).toContain(
      'CONDENSER_SLOPE_REVERSED',
    );

    // 4. Inverted heater (flipY: true) does NOT thermally activate vessel above it
    const closedHeatedWithInvertedMantle: EquipmentNode[] = [
      { id: 'mh', type: 'heater', x: 193, y: 382, rotation: 0, flipX: false, flipY: true, scale: 1, zIndex: 1, label: 'Manta invertida', showLabel: false, params: { variant: 'mantle', isOn: true } },
      { id: 'fh', type: 'round-flask', x: 200, y: 290, rotation: 0, flipX: false, scale: 1, zIndex: 2, label: 'Balón', showLabel: false, params: { volumeMl: 250, necks: 1, jointSize: '24/40' } },
      { id: 'ch', type: 'condenser', x: 217, y: 100, rotation: 0, flipX: false, scale: 1, zIndex: 3, label: 'Allihn', showLabel: false, params: { variant: 'allihn', jointSize: '24/40', heightScale: 1 } },
      { id: 'sh', type: 'stopper', x: 238, y: 74, rotation: 0, flipX: false, scale: 1, zIndex: 4, label: 'Tapón', showLabel: false, params: { variant: 'glass', jointSize: '24/40' } },
    ];
    expect(
      validateScene(closedHeatedWithInvertedMantle, [], getCatalogDef, {}).map((i) => i.code),
    ).not.toContain('CLOSED_HEATED_SYSTEM');
  });
});
