import type {
  CustomEquipmentDef,
  EquipmentNode,
  ProjectFile,
  SceneSnapshot,
} from '../types/scene';
import { es } from '../i18n/es';
import type { CatalogLookup, Rect } from './geometry';

export interface BomItem {
  key: string;
  name: string;
  category: string;
  detail: string;
  count: number;
}

export function serializeProject(
  name: string,
  scene: SceneSnapshot,
  customEquipment: CustomEquipmentDef[],
): string {
  const payload: ProjectFile = {
    format: 'labsihub-scene',
    version: 1,
    name: name.trim() || es.app.defaultProjectName,
    savedAt: new Date().toISOString(),
    scene,
    customEquipment,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseProject(jsonText: string): ProjectFile {
  const parsed = JSON.parse(jsonText) as Partial<ProjectFile>;
  if (parsed.format !== 'labsihub-scene' || parsed.version !== 1 || !parsed.scene) {
    throw new Error('El archivo no corresponde a un proyecto válido de LabSiHub (.labsihub.json).');
  }
  return {
    format: 'labsihub-scene',
    version: 1,
    name: typeof parsed.name === 'string' ? parsed.name : es.app.defaultProjectName,
    savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
    scene: {
      nodes: Array.isArray(parsed.scene.nodes) ? parsed.scene.nodes : [],
      connections: Array.isArray(parsed.scene.connections) ? parsed.scene.connections : [],
      annotations: Array.isArray(parsed.scene.annotations) ? parsed.scene.annotations : [],
    },
    customEquipment: Array.isArray(parsed.customEquipment) ? parsed.customEquipment : [],
  };
}

function summarizeNodeDetail(node: EquipmentNode): string {
  const parts: string[] = [];
  if (node.params.volumeMl) parts.push(`${node.params.volumeMl} mL`);
  if (node.params.necks && node.params.necks > 1) parts.push(`${node.params.necks} bocas`);
  if (node.params.variant) parts.push(node.params.variant);
  if (node.params.topJointSize && node.params.bottomJointSize) {
    parts.push(`${node.params.topJointSize} → ${node.params.bottomJointSize}`);
  } else if (node.params.jointSize && node.params.jointSize !== 'liso') {
    parts.push(`esmerilado ${node.params.jointSize}`);
  }
  if (node.params.substanceName) parts.push(`contiene: ${node.params.substanceName}`);
  return parts.join(' · ') || 'Estándar';
}

export function buildBom(
  nodes: EquipmentNode[],
  lookup: CatalogLookup,
  customMap: Record<string, CustomEquipmentDef>,
): BomItem[] {
  const map = new Map<string, BomItem>();
  for (const node of nodes) {
    let name = node.type;
    let category: string = es.categories.custom;
    if (node.type.startsWith('custom:')) {
      const def = customMap[node.type.slice('custom:'.length)];
      name = def?.name ?? 'Pieza personalizada';
    } else {
      const def = lookup(node.type);
      if (def) {
        name = def.name;
        category = es.categories[def.category];
      }
    }
    const detail = summarizeNodeDetail(node);
    const key = `${node.type}::${detail}`;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, { key, name, category, detail, count: 1 });
    }
  }
  return Array.from(map.values()).sort((a, b) =>
    a.category.localeCompare(b.category, 'es') || a.name.localeCompare(b.name, 'es'),
  );
}

export function bomToMarkdown(items: BomItem[], projectName: string): string {
  const lines = [
    `# Lista de materiales — ${projectName}`,
    '',
    '| Cant. | Equipo | Categoría | Especificación |',
    '| :---: | :--- | :--- | :--- |',
    ...items.map((it) => `| ${it.count} | ${it.name} | ${it.category} | ${it.detail} |`),
  ];
  return lines.join('\n');
}

export function bomToCsv(items: BomItem[]): string {
  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [
    ['Cantidad', 'Equipo', 'Categoria', 'Especificacion'],
    ...items.map((it) => [it.count, it.name, it.category, it.detail]),
  ];
  return rows.map((r) => r.map(escape).join(',')).join('\n');
}

export interface ExportSvgOptions {
  padding?: number;
  background: 'white' | 'transparent' | 'paper' | 'dark';
  includeGrid?: boolean;
}

export function buildStandaloneSvgString(
  svgElement: SVGSVGElement,
  bounds: Rect,
  options: ExportSvgOptions,
): { svgString: string; width: number; height: number } {
  const pad = options.padding ?? 48;
  const vx = Math.floor(bounds.x - pad);
  const vy = Math.floor(bounds.y - pad);
  const vw = Math.ceil(bounds.width + pad * 2);
  const vh = Math.ceil(bounds.height + pad * 2);

  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('viewBox', `${vx} ${vy} ${vw} ${vh}`);
  clone.setAttribute('width', String(vw));
  clone.setAttribute('height', String(vh));
  clone.removeAttribute('class');
  clone.removeAttribute('style');

  // Strip interactive/UI-only layers
  clone.querySelectorAll('[data-ui-only="true"]').forEach((el) => el.remove());
  if (!options.includeGrid) {
    clone.querySelectorAll('[data-grid-layer="true"]').forEach((el) => el.remove());
  }

  // Reset viewport transform on the world layer so export uses pure world coords
  const worldGroup = clone.querySelector('[data-world-layer="true"]');
  if (worldGroup) {
    worldGroup.setAttribute('transform', '');
  }

  // Insert clean background rect if requested
  if (options.background !== 'transparent') {
    const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bgRect.setAttribute('x', String(vx));
    bgRect.setAttribute('y', String(vy));
    bgRect.setAttribute('width', String(vw));
    bgRect.setAttribute('height', String(vh));
    const fill =
      options.background === 'dark'
        ? '#0b1120'
        : options.background === 'paper'
          ? '#f8fafc'
          : '#ffffff';
    bgRect.setAttribute('fill', fill);
    const defs = clone.querySelector('defs');
    if (defs && defs.nextSibling) {
      clone.insertBefore(bgRect, defs.nextSibling);
    } else {
      clone.insertBefore(bgRect, clone.firstChild);
    }
  }

  // Embed clean font & theme variables so standalone SVG/PNG export renders crisp regardless of UI dark mode
  const isDarkExport = options.background === 'dark';
  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.textContent = `
    :root {
      --lab-stroke: ${isDarkExport ? '#e2e8f0' : '#1e293b'};
      --lab-metal-stroke: ${isDarkExport ? '#cbd5e1' : '#334155'};
      --lab-text: ${isDarkExport ? '#f1f5f9' : '#1e293b'};
      --lab-label-bg: ${isDarkExport ? 'rgba(15, 23, 42, 0.92)' : 'rgba(255, 255, 255, 0.9)'};
      --lab-label-border: ${isDarkExport ? '#334155' : '#cbd5e1'};
    }
    text { font-family: 'Inter', system-ui, -apple-system, sans-serif; }
  `;
  const defs = clone.querySelector('defs');
  if (defs) {
    defs.appendChild(styleEl);
  } else {
    clone.insertBefore(styleEl, clone.firstChild);
  }

  const serializer = new XMLSerializer();
  const svgString = '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(clone);
  return { svgString, width: vw, height: vh };
}

export async function svgStringToPngBlob(
  svgString: string,
  width: number,
  height: number,
  scale = 2,
): Promise<Blob> {
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('No se pudo renderizar el SVG a imagen PNG.'));
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Contexto 2D no disponible.');
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('No se pudo generar el archivo PNG.'));
      }, 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
