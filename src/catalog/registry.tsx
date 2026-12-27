import React from 'react';
import type { CatalogEquipmentDef, CustomEquipmentDef, EquipmentNode } from '../types/scene';
import { GLASSWARE_ENTRIES, type EquipmentRendererEntry } from './glassware';
import { GLASSWARE_EXTRA_ENTRIES } from './glasswareExtra';
import { SPECIAL_GLASSWARE_ENTRIES } from './specialGlassware';
import { PLASTIC_CERAMIC_ENTRIES } from './plasticCeramic';
import { DISTILLATION_ENTRIES } from './distillation';
import { SYNTHESIS_EXTRA_ENTRIES } from './synthesisExtra';
import { SEPARATION_ENTRIES } from './separation';
import { SUPPORT_HEAT_ENTRIES } from './supportHeat';
import { SUPPORT_HEAT_EXTRA_ENTRIES } from './supportHeatExtra';
import { MEASUREMENT_ENTRIES } from './measurement';
import { PROCESS_OPS_ENTRIES } from './processOps';
import { PROCESS_OPS_EXTRA_ENTRIES } from './processOpsExtra';
import { BIOPROCESS_OPS_ENTRIES } from './bioprocessOps';
import { EXTENDED_EQUIPMENT_ENTRIES } from './extendedEquipment';
import { GLASS_STROKE } from './svgPrimitives';

export const ALL_CATALOG_ENTRIES: EquipmentRendererEntry[] = [
  ...GLASSWARE_ENTRIES,
  ...GLASSWARE_EXTRA_ENTRIES,
  ...SPECIAL_GLASSWARE_ENTRIES,
  ...PLASTIC_CERAMIC_ENTRIES,
  ...DISTILLATION_ENTRIES,
  ...SYNTHESIS_EXTRA_ENTRIES,
  ...SEPARATION_ENTRIES,
  ...SUPPORT_HEAT_ENTRIES,
  ...SUPPORT_HEAT_EXTRA_ENTRIES,
  ...MEASUREMENT_ENTRIES,
  ...PROCESS_OPS_ENTRIES,
  ...PROCESS_OPS_EXTRA_ENTRIES,
  ...BIOPROCESS_OPS_ENTRIES,
  ...EXTENDED_EQUIPMENT_ENTRIES,
];

const ENTRY_MAP = new Map<string, EquipmentRendererEntry>(
  ALL_CATALOG_ENTRIES.map((entry) => [entry.def.type, entry]),
);

export const CATALOG_DEFS: CatalogEquipmentDef[] = ALL_CATALOG_ENTRIES.map((e) => e.def);

export function getCatalogDef(type: string): CatalogEquipmentDef | undefined {
  return ENTRY_MAP.get(type)?.def;
}

export function getCatalogEntry(type: string): EquipmentRendererEntry | undefined {
  return ENTRY_MAP.get(type);
}

export function sanitizeSvgMarkup(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '')
    .replace(/javascript:/gi, '');
}

export function renderEquipmentGraphics(
  node: EquipmentNode,
  customMap: Record<string, CustomEquipmentDef>,
  prefix = 'lab',
): React.ReactNode {
  if (node.type.startsWith('custom:')) {
    const cid = node.type.slice('custom:'.length);
    const custom = customMap[cid];
    if (!custom) {
      return (
        <g>
          <rect x={4} y={4} width={92} height={92} rx={8} fill="#f1f5f9" stroke="#94a3b8" strokeDasharray="4 4" strokeWidth={1.5} />
          <text x={50} y={54} textAnchor="middle" fontSize={10} fill="#64748b">
            Pieza?
          </text>
        </g>
      );
    }

    if (custom.sourceKind === 'composite' && custom.compositeNodes) {
      return (
        <g>
          {custom.compositeNodes.map((child) => {
            const cEntry = getCatalogEntry(child.type);
            if (!cEntry) return null;
            const size = cEntry.def.getSize(child.params);
            const cx = (size.width * child.scale) / 2;
            const cy = (size.height * child.scale) / 2;
            const sx = child.flipX ? -child.scale : child.scale;
            const sy = child.flipY ? -child.scale : child.scale;
            const tx = child.flipX ? size.width * child.scale : 0;
            const ty = child.flipY ? size.height * child.scale : 0;
            const transform = [
              `translate(${child.x}, ${child.y})`,
              `rotate(${child.rotation}, ${cx}, ${cy})`,
              `translate(${tx}, ${ty}) scale(${sx}, ${sy})`,
            ].join(' ');
            return (
              <g key={child.id} transform={transform}>
                {cEntry.render(child.params, `${node.id}_${child.id}`, prefix)}
              </g>
            );
          })}
        </g>
      );
    }

    return (
      <g
        dangerouslySetInnerHTML={{
          __html: sanitizeSvgMarkup(custom.svgMarkup || '').replace(/url\(#lab-/g, `url(#${prefix}-`),
        }}
      />
    );
  }

  const entry = ENTRY_MAP.get(node.type);
  if (!entry) {
    return (
      <rect
        x={4}
        y={4}
        width={92}
        height={92}
        rx={8}
        fill="#f8fafc"
        stroke={GLASS_STROKE}
        strokeWidth={1.5}
      />
    );
  }
  return entry.render(node.params, node.id, prefix);
}
