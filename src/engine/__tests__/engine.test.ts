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
import { getNodeWorldPorts, getSceneBounds, localToWorldPoint } from '../geometry';
import { computeConnectionRoute } from '../routing';
import {
  compareJointSizes,
  detectPhysicalMates,
  evaluatePhysicalSnap,
  findBestPortSnap,
} from '../snapping';
import { validateScene } from '../validator';
import type { Connection, EquipmentNode } from '../../types/scene';

describe('LabSiHub complete catalog integrity (55+ items & all variants)', () => {
  it('registers at least 55 unique equipment definitions across 6 categories', () => {
    expect(CATALOG_DEFS.length).toBeGreaterThanOrEqual(55);
    const types = new Set(CATALOG_DEFS.map((d) => d.type));
    expect(types.size).toBe(CATALOG_DEFS.length);

    const categories = new Set(CATALOG_DEFS.map((d) => d.category));
    expect(categories.size).toBe(6);
  });

  it('produces valid geometry and unique ports across every catalog item and variant', () => {
    for (const entry of ALL_CATALOG_ENTRIES) {
      const def = entry.def;
      const baseSize = def.getSize(def.defaultParams);
      expect(baseSize.width, `${def.type} width`).toBeGreaterThan(15);
      expect(baseSize.height, `${def.type} height`).toBeGreaterThan(15);

      const basePorts = def.getPorts(def.defaultParams);
      const portIds = new Set(basePorts.map((p) => p.id));
      expect(portIds.size, `${def.type} duplicate port ids`).toBe(basePorts.length);

      for (const p of basePorts) {
        expect(Number.isFinite(p.x)).toBe(true);
        expect(Number.isFinite(p.y)).toBe(true);
        expect(p.x).toBeGreaterThanOrEqual(-12);
        expect(p.x).toBeLessThanOrEqual(baseSize.width + 12);
        expect(p.y).toBeGreaterThanOrEqual(-12);
        expect(p.y).toBeLessThanOrEqual(baseSize.height + 12);
      }

      // Exercise every variant option in paramSchema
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
        }
      }
    }
  });
});

describe('LabSiHub ground-glass standards & snapping compatibility', () => {
  it('distinguishes exact match, ASTM vs ISO length difference, and diameter/spherical mismatch', () => {
    expect(compareJointSizes('24/40', '24/40')).toBe('exact');
    expect(compareJointSizes('29/32', '29/32')).toBe('exact');
    expect(compareJointSizes('S18/9', 'S18/9')).toBe('exact');
    expect(compareJointSizes('24/40', 'liso')).toBe('exact');

    // Same diameter, different standard length (ASTM vs ISO/DIN)
    expect(compareJointSizes('24/40', '24/29')).toBe('standard-length-warning');
    expect(compareJointSizes('14/20', '14/23')).toBe('standard-length-warning');
    expect(compareJointSizes('19/22', '19/26')).toBe('standard-length-warning');
    expect(compareJointSizes('29/42', '29/32')).toBe('standard-length-warning');

    // Different diameters or conical vs spherical
    expect(compareJointSizes('14/20', '24/40')).toBe('incompatible');
    expect(compareJointSizes('24/40', 'S18/9')).toBe('incompatible');
    expect(compareJointSizes('S18/9', 'S28/15')).toBe('incompatible');
  });

  it('rotates local port coordinates accurately around node center', () => {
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
  });

  it('evaluates compatible vs incompatible ground glass joints on snap', () => {
    const ok = evaluatePhysicalSnap(
      { id: 'a', label: 'A', x: 0, y: 0, angle: 90, kind: 'ground-joint-male', jointSize: '24/40' },
      { id: 'b', label: 'B', x: 0, y: 0, angle: 270, kind: 'ground-joint-female', jointSize: '24/40' },
    );
    expect(ok.snappable).toBe(true);
    expect(ok.compatible).toBe(true);
    expect(ok.compatibilityLevel).toBe('exact');

    const stdWarn = evaluatePhysicalSnap(
      { id: 'a', label: 'A', x: 0, y: 0, angle: 90, kind: 'ground-joint-male', jointSize: '24/29' },
      { id: 'b', label: 'B', x: 0, y: 0, angle: 270, kind: 'ground-joint-female', jointSize: '24/40' },
    );
    expect(stdWarn.snappable).toBe(true);
    expect(stdWarn.compatibilityLevel).toBe('standard-length-warning');

    const mismatch = evaluatePhysicalSnap(
      { id: 'a', label: 'A', x: 0, y: 0, angle: 90, kind: 'ground-joint-male', jointSize: '14/20' },
      { id: 'b', label: 'B', x: 0, y: 0, angle: 270, kind: 'ground-joint-female', jointSize: '24/40' },
    );
    expect(mismatch.snappable).toBe(true);
    expect(mismatch.compatibilityLevel).toBe('incompatible');
  });

  it('snaps a distillation head magnetically onto a round-bottom flask', () => {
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
    expect(snap?.compatible).toBe(true);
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
    const issues = validateScene(nodes, [], getCatalogDef, {});
    expect(issues.filter((i) => i.severity === 'error')).toHaveLength(0);
  });
});

describe('LabSiHub routing engine', () => {
  it('generates valid SVG paths for bezier, orthogonal, and straight routes', () => {
    const from = { x: 100, y: 100, angle: 0 };
    const to = { x: 260, y: 200, angle: 180 };
    const bez = computeConnectionRoute(from, to, 'bezier', true);
    const ortho = computeConnectionRoute(from, to, 'orthogonal', false);
    const straight = computeConnectionRoute(from, to, 'straight', false);

    expect(bez.d).toMatch(/^M .* C /);
    expect(ortho.d).toMatch(/^M .* Q /);
    expect(straight.d).toMatch(/^M .* L /);
  });
});

describe('LabSiHub educational validator & all 10 templates', () => {
  it('validates all 9 standard templates with zero errors or warnings', () => {
    const validIds = [
      'simple-distillation',
      'fractional-distillation',
      'reflux',
      'vacuum-filtration',
      'soxhlet-extraction',
      'titration',
      'unit-ops-plant',
      'dean-stark-esterification',
      'schlenk-synthesis',
    ];
    for (const id of validIds) {
      const tpl = TEMPLATES.find((t) => t.id === id);
      expect(tpl, `Missing template ${id}`).toBeDefined();
      const issues = validateScene(
        tpl!.scene.nodes,
        tpl!.scene.connections,
        getCatalogDef,
        {},
      );
      const serious = issues.filter((i) => i.severity === 'error' || i.severity === 'warning');
      expect(serious, `Unexpected issues in ${id}: ${JSON.stringify(serious)}`).toHaveLength(0);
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

  it('flags CLOSED_HEATED_SYSTEM when stoppered, but passes when vented via drying-tube or cooled by ice-bath', () => {
    const base: EquipmentNode[] = [
      {
        id: 'm1',
        type: 'heater',
        x: 193,
        y: 382,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 1,
        label: 'Manta',
        showLabel: false,
        params: { variant: 'mantle', isOn: true },
      },
      {
        id: 'f1',
        type: 'round-flask',
        x: 200,
        y: 290,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 2,
        label: 'Balón',
        showLabel: false,
        params: { volumeMl: 250, necks: 1, jointSize: '24/40' },
      },
      {
        id: 'c1',
        type: 'condenser',
        x: 217,
        y: 100,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 3,
        label: 'Allihn',
        showLabel: false,
        params: { variant: 'allihn', jointSize: '24/40', heightScale: 1 },
      },
    ];

    // Sealed with stopper -> ERROR
    const sealed: EquipmentNode[] = [
      ...base,
      {
        id: 's1',
        type: 'stopper',
        x: 238,
        y: 74,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 4,
        label: 'Tapón',
        showLabel: false,
        params: { variant: 'glass', jointSize: '24/40' },
      },
    ];
    expect(validateScene(sealed, [], getCatalogDef, {}).some((i) => i.code === 'CLOSED_HEATED_SYSTEM')).toBe(true);

    // Same sealed setup but sitting in an ice bath (not heated!) -> SAFE
    const iced = sealed.map((n) => (n.id === 'm1' ? { ...n, params: { variant: 'ice-bath', isOn: true } } : n));
    expect(validateScene(iced, [], getCatalogDef, {}).some((i) => i.code === 'CLOSED_HEATED_SYSTEM')).toBe(false);

    // Heated setup topped with drying-tube (moisture-free atmospheric vent) -> SAFE
    const vented: EquipmentNode[] = [
      ...base,
      {
        id: 'dt1',
        type: 'drying-tube',
        x: 234,
        y: 24,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 4,
        label: 'CaCl2',
        showLabel: false,
        params: { variant: 'bent', jointSize: '24/40' },
      },
    ];
    expect(validateScene(vented, [], getCatalogDef, {}).some((i) => i.code === 'CLOSED_HEATED_SYSTEM')).toBe(false);
  });

  it('catches addition funnel vacuum lock, gas cylinder without regulator, and missing cold trap', () => {
    const nodes: EquipmentNode[] = [
      {
        id: 'af1',
        type: 'addition-funnel',
        x: 100,
        y: 100,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 1,
        label: 'Embudo estándar',
        showLabel: false,
        params: { variant: 'standard', valveOpen: 50, hasStopper: true, jointSize: '24/40' },
      },
      {
        id: 'cyl1',
        type: 'gas-cylinder',
        x: 300,
        y: 100,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 1,
        label: 'N2 sin regulador',
        showLabel: false,
        params: { variant: 'N2', hasRegulator: false },
      },
      {
        id: 'sl1',
        type: 'schlenk-line',
        x: 450,
        y: 100,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 1,
        label: 'Schlenk',
        showLabel: false,
        params: { portsCount: 3 },
      },
      {
        id: 'vp1',
        type: 'vacuum-pump',
        x: 450,
        y: 280,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 1,
        label: 'Bomba vacío',
        showLabel: false,
        params: { isOn: true },
      },
    ];
    const conns: Connection[] = [
      {
        id: 'c_gas',
        fromNodeId: 'cyl1',
        fromPortId: 'out',
        toNodeId: 'sl1',
        toPortId: 'gas-left',
        kind: 'hose',
        fluid: 'gas',
        routeStyle: 'bezier',
        flowDirection: 'forward',
        strokeWidth: 3,
      },
      {
        id: 'c_vac',
        fromNodeId: 'sl1',
        fromPortId: 'vac-left',
        toNodeId: 'vp1',
        toPortId: 'inlet',
        kind: 'hose',
        fluid: 'vacuum',
        routeStyle: 'bezier',
        flowDirection: 'forward',
        strokeWidth: 3,
      },
    ];
    const issues = validateScene(nodes, conns, getCatalogDef, {});
    const codes = issues.map((i) => i.code);
    expect(codes).toContain('ADDITION_FUNNEL_VACUUM_LOCK');
    expect(codes).toContain('GAS_CYLINDER_NO_REGULATOR');
    expect(codes).toContain('VACUUM_NO_COLD_TRAP');
  });

  it('flags BLOCKED_PUMP_FLOW when an active pump feeds a closed valve', () => {
    const nodes: EquipmentNode[] = [
      {
        id: 'p1',
        type: 'pump',
        x: 100,
        y: 200,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 1,
        label: 'P-101',
        showLabel: true,
        params: { variant: 'centrifugal', isOn: true },
      },
      {
        id: 'v1',
        type: 'valve',
        x: 260,
        y: 200,
        rotation: 0,
        flipX: false,
        scale: 1,
        zIndex: 2,
        label: 'V-101',
        showLabel: true,
        params: { variant: 'gate', valveOpen: 0 },
      },
    ];
    const conns: Connection[] = [
      {
        id: 'c1',
        fromNodeId: 'p1',
        fromPortId: 'out',
        toNodeId: 'v1',
        toPortId: 'left',
        kind: 'pipe',
        fluid: 'process',
        routeStyle: 'orthogonal',
        flowDirection: 'forward',
        strokeWidth: 3,
      },
    ];
    const issues = validateScene(nodes, conns, getCatalogDef, {});
    expect(issues.some((i) => i.code === 'BLOCKED_PUMP_FLOW')).toBe(true);
  });
});

describe('LabSiHub project serialization, scene bounds & BOM exporter', () => {
  it('round-trips a project file, includes connection curves in bounds, and builds BOM outputs', () => {
    const tpl = TEMPLATES[0];
    const json = serializeProject('Práctica 1', tpl.scene, []);
    const parsed = parseProject(json);
    expect(parsed.name).toBe('Práctica 1');
    expect(parsed.scene.nodes).toHaveLength(tpl.scene.nodes.length);

    const bounds = getSceneBounds(
      tpl.scene.nodes,
      tpl.scene.annotations,
      getCatalogDef,
      {},
      tpl.scene.connections,
    );
    expect(bounds).not.toBeNull();
    expect(bounds!.width).toBeGreaterThan(200);

    const bom = buildBom(tpl.scene.nodes, getCatalogDef, {});
    expect(bom.length).toBeGreaterThan(0);
    expect(bomToMarkdown(bom, 'Práctica 1')).toContain('| Cant. | Equipo |');
    expect(bomToCsv(bom)).toContain('"Cantidad","Equipo"');

    for (const n of tpl.scene.nodes) {
      const ports = getNodeWorldPorts(n, getCatalogDef, {});
      for (const p of ports) {
        expect(Number.isFinite(p.worldX)).toBe(true);
        expect(Number.isFinite(p.worldY)).toBe(true);
      }
    }
  });
});
