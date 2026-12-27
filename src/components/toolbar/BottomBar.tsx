import React, { useState } from 'react';
import {
  Activity,
  ChevronUp,
  CircleDot,
  Focus,
  Grid2x2,
  Magnet,
  Map as MapIcon,
  Maximize2,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  MAX_ZOOM,
  MIN_ZOOM,
  ZOOM_PRESETS,
  stepZoomCentered,
  zoomAroundPoint,
} from '../../engine/zoom';
import { useCanvasStore } from '../../store/useCanvasStore';

interface BottomBarProps {
  onFitView: () => void;
  onFitSelection: () => void;
}

export const BottomBar: React.FC<BottomBarProps> = ({ onFitView, onFitSelection }) => {
  const [zoomMenuOpen, setZoomMenuOpen] = useState(false);

  const viewport = useCanvasStore((s) => s.viewport);
  const setViewport = useCanvasStore((s) => s.setViewport);
  const gridStyle = useCanvasStore((s) => s.gridStyle);
  const setGridStyle = useCanvasStore((s) => s.setGridStyle);
  const snapToGrid = useCanvasStore((s) => s.snapToGrid);
  const toggleSnapToGrid = useCanvasStore((s) => s.toggleSnapToGrid);
  const magneticSnap = useCanvasStore((s) => s.magneticSnap);
  const toggleMagneticSnap = useCanvasStore((s) => s.toggleMagneticSnap);
  const showPorts = useCanvasStore((s) => s.showPorts);
  const toggleShowPorts = useCanvasStore((s) => s.toggleShowPorts);
  const animateFlow = useCanvasStore((s) => s.animateFlow);
  const toggleAnimateFlow = useCanvasStore((s) => s.toggleAnimateFlow);
  const showMinimap = useCanvasStore((s) => s.showMinimap);
  const toggleMinimap = useCanvasStore((s) => s.toggleMinimap);
  const clearScene = useCanvasStore((s) => s.clearScene);
  const nodeCount = useCanvasStore((s) => s.nodes.length);
  const hasSelection = useCanvasStore(
    (s) => s.selectedNodeIds.length + s.selectedAnnotationIds.length > 0,
  );

  const cycleGrid = () => {
    setGridStyle(gridStyle === 'dots' ? 'lines' : gridStyle === 'lines' ? 'none' : 'dots');
  };

  const handleZoomStep = (dir: 'in' | 'out') => {
    const next = stepZoomCentered(viewport, dir, window.innerWidth, window.innerHeight);
    setViewport(next);
  };

  const handleSetZoomCentered = (targetZoom: number) => {
    const next = zoomAroundPoint(
      viewport,
      targetZoom,
      window.innerWidth / 2,
      window.innerHeight / 2,
    );
    setViewport(next);
  };

  return (
    <footer className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex items-center justify-between px-3">
      {/* Pro Zoom & Fit Controls */}
      <div className="pointer-events-auto relative flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/95 p-1 shadow-sm backdrop-blur dark:border-slate-700/90 dark:bg-slate-900/95">
        {zoomMenuOpen && (
          <div className="absolute bottom-11 left-0 w-60 rounded-xl border border-slate-200 bg-white/98 p-3 shadow-xl backdrop-blur dark:border-slate-700 dark:bg-slate-900/98">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-200">
              <span>Nivel de zoom</span>
              <span className="font-mono text-sky-600 dark:text-sky-400">
                {Math.round(viewport.zoom * 100)} %
              </span>
            </div>
            <input
              type="range"
              min={Math.round(MIN_ZOOM * 100)}
              max={Math.round(MAX_ZOOM * 100)}
              step={5}
              value={Math.round(viewport.zoom * 100)}
              onChange={(e) => handleSetZoomCentered(Number(e.target.value) / 100)}
              className="mt-2 h-1.5 w-full cursor-pointer accent-sky-600"
            />
            <div className="mt-2.5 grid grid-cols-4 gap-1">
              {ZOOM_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    handleSetZoomCentered(preset);
                    setZoomMenuOpen(false);
                  }}
                  className={`rounded-md py-1 font-mono text-[10.5px] font-semibold transition ${
                    Math.abs(viewport.zoom - preset) < 0.03
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {Math.round(preset * 100)}%
                </button>
              ))}
            </div>
            <div className="mt-2.5 space-y-1 border-t border-slate-100 pt-2 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  onFitView();
                  setZoomMenuOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span className="flex items-center gap-1.5">
                  <Maximize2 className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                  Encuadrar todo
                </span>
                <kbd className="font-mono text-[10px] text-slate-400">Shift+1</kbd>
              </button>
              <button
                type="button"
                disabled={!hasSelection}
                onClick={() => {
                  onFitSelection();
                  setZoomMenuOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span className="flex items-center gap-1.5">
                  <Focus className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                  Encuadrar selección
                </span>
                <kbd className="font-mono text-[10px] text-slate-400">Shift+2</kbd>
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => handleZoomStep('out')}
          title="Alejar (Ctrl -)"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoomMenuOpen((v) => !v)}
          title="Controles y preajustes de zoom (Ctrl 0 para 100 %)"
          className="flex min-w-[58px] items-center justify-center gap-0.5 rounded-lg px-1.5 py-1 font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <span>{Math.round(viewport.zoom * 100)}%</span>
          <ChevronUp className={`h-3 w-3 text-slate-400 transition ${zoomMenuOpen ? 'rotate-180' : ''}`} />
        </button>
        <button
          type="button"
          onClick={() => handleZoomStep('in')}
          title="Acercar (Ctrl +)"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <div className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-slate-700" />
        <button
          type="button"
          onClick={onFitView}
          title="Encuadrar montaje completo (Shift+1)"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={toggleMinimap}
          title="Mostrar u ocultar mini-mapa de navegación"
          className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
            showMinimap
              ? 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <MapIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* View & Snapping toggles */}
      <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/95 p-1 shadow-sm backdrop-blur dark:border-slate-700/90 dark:bg-slate-900/95">
        <button
          type="button"
          onClick={toggleMagneticSnap}
          title="Encastre magnético de esmerilados y puertos (Alt desactiva temporalmente)"
          className={`flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium transition ${
            magneticSnap
              ? 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
              : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
        >
          <Magnet className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Imán</span>
        </button>

        <button
          type="button"
          onClick={toggleShowPorts}
          title="Mostrar u ocultar todos los puertos de conexión"
          className={`flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium transition ${
            showPorts
              ? 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
              : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
        >
          <CircleDot className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Puertos</span>
        </button>

        <button
          type="button"
          onClick={toggleAnimateFlow}
          title="Activar o pausar animación de flujos"
          className={`flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium transition ${
            animateFlow
              ? 'bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300'
              : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Flujo</span>
        </button>

        <button
          type="button"
          onClick={cycleGrid}
          title={`Cambiar grilla (actual: ${gridStyle})`}
          className={`flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium transition ${
            gridStyle !== 'none'
              ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Grid2x2 className="h-3.5 w-3.5" />
          <span className="hidden md:inline">
            {gridStyle === 'dots' ? 'Puntos' : gridStyle === 'lines' ? 'Cuadrícula' : 'Sin grilla'}
          </span>
        </button>

        <button
          type="button"
          onClick={toggleSnapToGrid}
          title="Ajustar posiciones a la grilla de 20 px"
          className={`flex h-7 items-center rounded-lg px-2 text-[11px] font-medium transition ${
            snapToGrid
              ? 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
              : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
        >
          Snap
        </button>

        {nodeCount > 0 && (
          <>
            <div className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-slate-700" />
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    '¿Limpiar todos los elementos del lienzo? (Podés deshacer con Ctrl+Z)',
                  )
                ) {
                  clearScene();
                }
              }}
              title="Limpiar lienzo"
              className="flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/60 dark:hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </div>
    </footer>
  );
};
