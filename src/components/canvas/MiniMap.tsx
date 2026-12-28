import React, { useMemo, useRef } from 'react';
import { getCatalogDef } from '../../catalog/registry';
import { getNodeWorldBounds, getSceneBounds } from '../../engine/geometry';
import { useI18n } from '../../i18n';
import { useCanvasStore } from '../../store/useCanvasStore';

interface MiniMapProps {
  rightOffsetPx: number;
}

export const MiniMap: React.FC<MiniMapProps> = ({ rightOffsetPx }) => {
  const { t } = useI18n();
  const nodes = useCanvasStore((s) => s.nodes);
  const annotations = useCanvasStore((s) => s.annotations);
  const connections = useCanvasStore((s) => s.connections);
  const customEquipment = useCanvasStore((s) => s.customEquipment);
  const sharedCustomEquipment = useCanvasStore((s) => s.sharedCustomEquipment);
  const selectedNodeIds = useCanvasStore((s) => s.selectedNodeIds);
  const viewport = useCanvasStore((s) => s.viewport);
  const setViewport = useCanvasStore((s) => s.setViewport);
  const showMinimap = useCanvasStore((s) => s.showMinimap);

  const svgRef = useRef<SVGSVGElement>(null);

  const customMap = useMemo(
    () =>
      Object.fromEntries(
        [...customEquipment, ...sharedCustomEquipment].map((c) => [c.id, c]),
      ),
    [customEquipment, sharedCustomEquipment],
  );

  const mapData = useMemo(() => {
    const sceneBounds = getSceneBounds(nodes, annotations, getCatalogDef, customMap, connections);
    const vpWorldX = -viewport.x / viewport.zoom;
    const vpWorldY = -viewport.y / viewport.zoom;
    const vpWorldW = (typeof window !== 'undefined' ? window.innerWidth : 1280) / viewport.zoom;
    const vpWorldH = (typeof window !== 'undefined' ? window.innerHeight : 720) / viewport.zoom;

    const minX = Math.min(sceneBounds ? sceneBounds.x - 80 : vpWorldX, vpWorldX - 40);
    const minY = Math.min(sceneBounds ? sceneBounds.y - 80 : vpWorldY, vpWorldY - 40);
    const maxX = Math.max(
      sceneBounds ? sceneBounds.x + sceneBounds.width + 80 : vpWorldX + vpWorldW,
      vpWorldX + vpWorldW + 40,
    );
    const maxY = Math.max(
      sceneBounds ? sceneBounds.y + sceneBounds.height + 80 : vpWorldY + vpWorldH,
      vpWorldY + vpWorldH + 40,
    );

    const nodeRects = nodes.map((n) => ({
      id: n.id,
      rect: getNodeWorldBounds(n, getCatalogDef, customMap),
      selected: selectedNodeIds.includes(n.id),
    }));

    return {
      minX,
      minY,
      width: Math.max(200, maxX - minX),
      height: Math.max(140, maxY - minY),
      vpRect: { x: vpWorldX, y: vpWorldY, width: vpWorldW, height: vpWorldH },
      nodeRects,
    };
  }, [nodes, annotations, connections, customMap, viewport, selectedNodeIds]);

  if (!showMinimap) return null;

  const panToClient = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const relX = (e.clientX - r.left) / r.width;
    const relY = (e.clientY - r.top) / r.height;
    const targetWorldX = mapData.minX + relX * mapData.width;
    const targetWorldY = mapData.minY + relY * mapData.height;
    const w = window.innerWidth;
    const h = window.innerHeight;
    setViewport({
      x: w / 2 - targetWorldX * viewport.zoom,
      y: h / 2 - targetWorldY * viewport.zoom,
    });
  };

  return (
    <div
      style={{ right: rightOffsetPx }}
      className="fixed bottom-16 z-20 overflow-hidden rounded-xl border border-slate-200/90 bg-white/92 shadow-lg backdrop-blur transition-all dark:border-slate-700/90 dark:bg-slate-900/92"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span>{t.minimap.title}</span>
        <span className="font-mono">
          {nodes.length} {t.minimap.eqSuffix}
        </span>
      </div>
      <svg
        ref={svgRef}
        viewBox={`${mapData.minX} ${mapData.minY} ${mapData.width} ${mapData.height}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          panToClient(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) panToClient(e);
        }}
        className="h-28 w-44 cursor-crosshair bg-slate-50/70 dark:bg-slate-950/70"
      >
        {mapData.nodeRects.map(({ id, rect, selected }) => (
          <rect
            key={id}
            x={rect.x}
            y={rect.y}
            width={Math.max(18, rect.width)}
            height={Math.max(18, rect.height)}
            rx={6}
            fill={selected ? '#0284c7' : '#64748b'}
            fillOpacity={selected ? 0.85 : 0.45}
          />
        ))}
        {/* Live viewport frame */}
        <rect
          x={mapData.vpRect.x}
          y={mapData.vpRect.y}
          width={mapData.vpRect.width}
          height={mapData.vpRect.height}
          fill="rgba(14, 165, 233, 0.12)"
          stroke="#0284c7"
          strokeWidth={Math.max(3, mapData.width * 0.012)}
        />
      </svg>
    </div>
  );
};
