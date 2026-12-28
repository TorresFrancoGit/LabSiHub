import { describe, expect, it } from 'vitest';
import { getCatalogDef } from '../../catalog/registry';
import { TEMPLATES } from '../../catalog/templates';
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { useCanvasStore } from '../../store/useCanvasStore';
import type { CustomEquipmentDef, EquipmentNode } from '../../types/scene';
import {
  buildAssessmentReportHtml,
  evaluateSceneAssessment,
} from '../assessment';
import { bomToCsv, bomToMarkdown, buildBom } from '../exporter';
import {
  base64UrlToBytes,
  buildShareUrl,
  bytesToBase64Url,
  collectUsedCustomEquipment,
  decodeSharePayload,
  encodeSharePayload,
  extractShareTokenFromHash,
} from '../share';
import { validateScene } from '../validator';

describe('Assessment Mode: automatic 0-100 scoring & deliverable report', () => {
  it('scores an empty canvas as 0/100 incomplete', () => {
    const res = evaluateSceneAssessment([], [], [], 'es');
    expect(res.isEmpty).toBe(true);
    expect(res.totalScore).toBe(0);
    expect(res.grade).toBe('incomplete');
    expect(res.criteria).toHaveLength(4);
    expect(res.criteria.every((c) => c.score === 0 && c.maxScore === 25)).toBe(true);
  });

  it('awards 100/100 (excellent) to a valid laboratory setup', () => {
    const tpl = TEMPLATES.find((t) => t.id === 'simple-distillation')!;
    const issues = validateScene(tpl.scene.nodes, tpl.scene.connections, getCatalogDef, {}, 'es');
    const res = evaluateSceneAssessment(tpl.scene.nodes, tpl.scene.connections, issues, 'es');

    expect(res.isEmpty).toBe(false);
    expect(res.totalScore).toBe(100);
    expect(res.grade).toBe('excellent');
    expect(res.errorCount).toBe(0);
    expect(res.warningCount).toBe(0);
    expect(res.criteria.every((c) => c.score === 25)).toBe(true);
  });

  it('deducts points accurately across criteria for the 3-error didactic challenge', () => {
    const challenge = TEMPLATES.find((t) => t.id === 'didactic-challenge')!;
    const issues = validateScene(
      challenge.scene.nodes,
      challenge.scene.connections,
      getCatalogDef,
      {},
      'es',
    );
    const res = evaluateSceneAssessment(
      challenge.scene.nodes,
      challenge.scene.connections,
      issues,
      'es',
    );

    const byId = Object.fromEntries(res.criteria.map((c) => [c.id, c]));
    // 1 error in joints (-15 -> 10), 1 warning in safety (-8 -> 17), 0 in orientation (25), 1 warning in flow (-8 -> 17)
    expect(byId.joints.score).toBe(10);
    expect(byId.safety.score).toBe(17);
    expect(byId.orientation.score).toBe(25);
    expect(byId.flow.score).toBe(17);
    expect(res.totalScore).toBe(69);
    expect(res.grade).toBe('needs-review');
  });

  it('penalizes orientation/gravity violations when an open vessel with liquid is inverted', () => {
    const invertedBeaker: EquipmentNode = {
      id: 'inv_1',
      type: 'beaker',
      x: 100,
      y: 100,
      rotation: 0,
      flipX: false,
      flipY: true,
      scale: 1,
      zIndex: 1,
      label: 'Vaso invertido',
      showLabel: true,
      params: { volumeMl: 250, liquidLevel: 60, liquidColor: '#38bdf8' },
    };
    const issues = validateScene([invertedBeaker], [], getCatalogDef, {}, 'en');
    const res = evaluateSceneAssessment([invertedBeaker], [], issues, 'en');
    const orientation = res.criteria.find((c) => c.id === 'orientation')!;
    expect(orientation.score).toBe(17);
    expect(orientation.warningCount).toBe(1);
    expect(res.totalScore).toBe(92);
  });

  it('generates a clean, XSS-safe printable HTML deliverable report in ES and EN', () => {
    const tpl = TEMPLATES.find((t) => t.id === 'didactic-challenge')!;
    const issues = validateScene(tpl.scene.nodes, tpl.scene.connections, getCatalogDef, {}, 'es');
    const assessment = evaluateSceneAssessment(
      tpl.scene.nodes,
      tpl.scene.connections,
      issues,
      'es',
    );
    const bom = buildBom(tpl.scene.nodes, getCatalogDef, {}, 'es');

    const htmlEs = buildAssessmentReportHtml({
      meta: {
        studentName: 'Ana <script>alert(1)</script> Pérez',
        assignmentTitle: 'TP 3 — Destilación',
        commission: 'Comisión A',
        projectName: tpl.name,
        dateIso: '2026-12-27T15:00:00.000Z',
      },
      assessment,
      svgString: '<?xml version="1.0"?><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="20"/></svg>',
      bomItems: bom,
      locale: 'es',
    });

    expect(htmlEs).toContain('<!DOCTYPE html>');
    expect(htmlEs).toContain('lang="es"');
    expect(htmlEs).toContain('TP 3 — Destilación');
    expect(htmlEs).toContain('Comisión A');
    expect(htmlEs).toContain('<svg viewBox="0 0 100 100">');
    expect(htmlEs).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(htmlEs).not.toContain('<script>alert(1)</script>');
    expect(htmlEs).toContain('69');

    const htmlEn = buildAssessmentReportHtml({
      meta: {
        studentName: 'Alex',
        assignmentTitle: 'Lab 3',
        commission: 'Group B',
        projectName: tpl.name,
      },
      assessment: evaluateSceneAssessment(
        tpl.scene.nodes,
        tpl.scene.connections,
        validateScene(tpl.scene.nodes, tpl.scene.connections, getCatalogDef, {}, 'en'),
        'en',
      ),
      svgString: '<svg viewBox="0 0 10 10"></svg>',
      bomItems: buildBom(tpl.scene.nodes, getCatalogDef, {}, 'en'),
      locale: 'en',
    });
    expect(htmlEn).toContain('lang="en"');
    expect(htmlEn).toContain('Bill of Materials');
    expect(htmlEn).toContain('Automated Evaluation Breakdown');
  });
});

describe('Serverless Share Links (CompressionStream gzip + base64url)', () => {
  it('round-trips binary buffers through base64url without padding or unsafe URL chars', () => {
    const sample = new Uint8Array([0, 1, 2, 62, 63, 127, 128, 250, 254, 255]);
    const encoded = bytesToBase64Url(sample);
    expect(encoded).not.toMatch(/[+/=]/);
    const decoded = base64UrlToBytes(encoded);
    expect(Array.from(decoded)).toEqual(Array.from(sample));
  });

  it('compresses and decompresses a full setup with custom equipment losslessly via #share= URL', async () => {
    const tpl = TEMPLATES.find((t) => t.id === 'unit-ops-plant')!;
    const usedCustom: CustomEquipmentDef = {
      id: 'custom_cell_1',
      name: 'Celda electroquímica',
      width: 100,
      height: 100,
      sourceKind: 'svg',
      svgMarkup: '<rect x="10" y="10" width="80" height="80"/>',
      ports: [{ id: 'p1', label: 'In', x: 10, y: 50, angle: 180, kind: 'process-in' }],
      createdAt: '2026-12-27T00:00:00.000Z',
    };
    const unusedCustom: CustomEquipmentDef = {
      ...usedCustom,
      id: 'custom_unused_2',
      name: 'No usada',
    };

    const sceneWithCustom = {
      ...tpl.scene,
      nodes: [
        ...tpl.scene.nodes,
        {
          id: 'eq_custom_1',
          type: 'custom:custom_cell_1',
          x: 900,
          y: 200,
          rotation: 0,
          flipX: false,
          scale: 1,
          zIndex: 20,
          label: 'Celda',
          showLabel: true,
          params: {},
        },
      ],
    };

    const filteredCustom = collectUsedCustomEquipment(sceneWithCustom, [usedCustom, unusedCustom]);
    expect(filteredCustom).toHaveLength(1);
    expect(filteredCustom[0].id).toBe('custom_cell_1');

    const encoded = await encodeSharePayload({
      v: 1,
      name: 'Planta compartida',
      scene: sceneWithCustom,
      customEquipment: filteredCustom,
    });

    expect(encoded.compressed).toBe(true);
    expect(encoded.token.startsWith('gz.')).toBe(true);
    // Gzip + base64url should shrink a multi-node JSON payload substantially
    expect(encoded.encodedLength).toBeLessThan(encoded.rawByteLength);

    const url = buildShareUrl('https://labsihub.vercel.app/#old', encoded.token);
    expect(url).toBe(`https://labsihub.vercel.app/#share=${encoded.token}`);

    const extracted = extractShareTokenFromHash(new URL(url).hash);
    expect(extracted).toBe(encoded.token);

    const decoded = await decodeSharePayload(extracted!);
    expect(decoded.name).toBe('Planta compartida');
    expect(decoded.scene.nodes).toHaveLength(sceneWithCustom.nodes.length);
    expect(decoded.scene.connections).toHaveLength(sceneWithCustom.connections.length);
    expect(decoded.customEquipment).toHaveLength(1);
    expect(decoded.customEquipment?.[0].name).toBe('Celda electroquímica');
  });

  it('supports uncompressed raw. tokens and rejects corrupted share payloads', async () => {
    const rawJson = JSON.stringify({
      v: 1,
      name: 'Raw Test',
      scene: { nodes: [], connections: [], annotations: [] },
    });
    const rawToken = `raw.${bytesToBase64Url(new TextEncoder().encode(rawJson))}`;
    const decoded = await decodeSharePayload(rawToken);
    expect(decoded.name).toBe('Raw Test');

    await expect(decodeSharePayload('')).rejects.toThrow();
    await expect(decodeSharePayload('gz.!!!invalid!!!')).rejects.toThrow();
    expect(extractShareTokenFromHash('#other=123')).toBeNull();
  });
});

describe('Multi-project store workflow & ES/EN internationalization', () => {
  it('manages multiple projects and preserves personal project while previewing a shared setup', () => {
    const store = useCanvasStore.getState();
    const p1 = store.createNewProject('Práctica 1');
    store.addNode('beaker', 100, 100, { volumeMl: 250 });

    const p2 = useCanvasStore.getState().createNewProject('Práctica 2');
    expect(useCanvasStore.getState().activeProjectId).toBe(p2.id);
    expect(useCanvasStore.getState().nodes).toHaveLength(0);

    // Rename & duplicate
    useCanvasStore.getState().renameProject(p1.id, 'Práctica 1 Renovada');
    expect(useCanvasStore.getState().projects.find((p) => p.id === p1.id)?.name).toBe(
      'Práctica 1 Renovada',
    );
    const dup = useCanvasStore.getState().duplicateProject(p1.id);
    expect(dup).not.toBeNull();

    // Open p1 and verify node persisted in projects list
    useCanvasStore.getState().openProject(p1.id);
    expect(useCanvasStore.getState().nodes).toHaveLength(1);

    // Load shared payload without overwriting p1
    useCanvasStore.getState().loadSharedPayload({
      v: 1,
      name: 'Montaje Docente',
      scene: {
        nodes: [
          {
            id: 'sh_1',
            type: 'erlenmeyer',
            x: 50,
            y: 50,
            rotation: 0,
            flipX: false,
            scale: 1,
            zIndex: 1,
            label: 'Erlenmeyer',
            showLabel: true,
            params: { volumeMl: 250 },
          },
        ],
        connections: [],
        annotations: [],
      },
    });
    expect(useCanvasStore.getState().isViewingShared).toBe(true);
    expect(useCanvasStore.getState().projectName).toBe('Montaje Docente');

    // Exiting shared view restores p1 cleanly
    useCanvasStore.getState().exitSharedView();
    expect(useCanvasStore.getState().isViewingShared).toBe(false);
    expect(useCanvasStore.getState().projectName).toBe('Práctica 1 Renovada');
    expect(useCanvasStore.getState().nodes[0].type).toBe('beaker');

    // Saving a shared copy creates a new project in projects list
    useCanvasStore.getState().loadSharedPayload({
      v: 1,
      name: 'Copia Guardada',
      scene: { nodes: [], connections: [], annotations: [] },
    });
    const beforeCount = useCanvasStore.getState().projects.length;
    const savedCopy = useCanvasStore.getState().saveSharedAsProject();
    expect(useCanvasStore.getState().isViewingShared).toBe(false);
    expect(useCanvasStore.getState().activeProjectId).toBe(savedCopy.id);
    expect(useCanvasStore.getState().projects.length).toBe(beforeCount + 1);
  });

  it('switches locale cleanly and translates validator & BOM outputs between ES and EN', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(es).sort());

    const challenge = TEMPLATES.find((t) => t.id === 'didactic-challenge')!;
    const issuesEs = validateScene(
      challenge.scene.nodes,
      challenge.scene.connections,
      getCatalogDef,
      {},
      'es',
    );
    const issuesEn = validateScene(
      challenge.scene.nodes,
      challenge.scene.connections,
      getCatalogDef,
      {},
      'en',
    );

    expect(issuesEn.map((i) => i.code)).toEqual(issuesEs.map((i) => i.code));
    expect(issuesEs.find((i) => i.code === 'JOINT_SIZE_MISMATCH')?.title).toBe(
      'Esmerilados incompatibles',
    );
    expect(issuesEn.find((i) => i.code === 'JOINT_SIZE_MISMATCH')?.title).toBe(
      'Incompatible ground-glass joints',
    );

    const bomEn = buildBom(challenge.scene.nodes, getCatalogDef, {}, 'en');
    expect(bomToMarkdown(bomEn, 'Lab 1', 'en')).toContain('| Qty. | Equipment | Category |');
    expect(bomToCsv(bomEn, 'en')).toContain('"Quantity","Equipment","Category"');

    // Toggle locale in store
    const initial = useCanvasStore.getState().locale;
    useCanvasStore.getState().toggleLocale();
    expect(useCanvasStore.getState().locale).toBe(initial === 'es' ? 'en' : 'es');
    useCanvasStore.getState().setLocale('es');
    expect(useCanvasStore.getState().locale).toBe('es');
  });
});
