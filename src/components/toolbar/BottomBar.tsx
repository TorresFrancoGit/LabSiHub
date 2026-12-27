import React from 'react';
import {
  Activity,
  CircleDot,
  Grid2x2,
  Magnet,
  Maximize2,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCanvasStore } from '../../store/useCanvasStore';

interface BottomBarProps {
  onFitView: () => void;
}

export const BottomBar: React.FC<BottomBarProps> = ({ onFitView }) => {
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
  const clearScene = useCanvasStore((s) => s.clearScene);
  const nodeCount = useCanvasStore((s) => s.nodes.length);

  const cycleGrid = () => {
    setGridStyle(gridStyle === 'dots' ? 'lines' : gridStyle === 'lines' ? 'none' : 'dots');
  };

  return (
    <footer className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex items-center justify-between px-3">
      {/* Zoom & Fit Controls */}
      <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/95 p-1 shadow-sm backdrop-blur">
        <button
          type="button"
          onClick={() => setViewport({ zoom: Math.max(0.25, viewport.zoom - 0.15) })}
          title="Alejar"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setViewport({ zoom: 1 })}
          title="Restablecer zoom a 100 %"
          className="min-w-[46px] rounded-lg px-1.5 py-1 text-center font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
        >
          {Math.round(viewport.zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => setViewport({ zoom: Math.min(3, viewport.zoom + 0.15) })}
          title="Acercar"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <div className="mx-0.5 h-4 w-px bg-slate-200" />
        <button
          type="button"
          onClick={onFitView}
          title="Encuadrar montaje en pantalla"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* View & Snapping toggles */}
      <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/95 p-1 shadow-sm backdrop-blur">
        <button
          type="button"
          onClick={toggleMagneticSnap}
          title="Encastre magnético de esmerilados y puertos (Alt desactiva temporalmente)"
          className={`flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium transition ${
            magneticSnap ? 'bg-sky-50 text-sky-700' : 'text-slate-500 hover:bg-slate-100'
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
            showPorts ? 'bg-sky-50 text-sky-700' : 'text-slate-500 hover:bg-slate-100'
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
            animateFlow ? 'bg-teal-50 text-teal-700' : 'text-slate-500 hover:bg-slate-100'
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
            gridStyle !== 'none' ? 'bg-slate-100 text-slate-700' : 'text-slate-400 hover:bg-slate-100'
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
            snapToGrid ? 'bg-sky-50 text-sky-700' : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          Snap
        </button>

        {nodeCount > 0 && (
          <>
            <div className="mx-0.5 h-4 w-px bg-slate-200" />
            <button
              type="button"
              onClick={() => {
                if (window.confirm('¿Limpiar todos los elementos del lienzo? (Podés deshacer con Ctrl+Z)')) {
                  clearScene();
                }
              }}
              title="Limpiar lienzo"
              className="flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-slate-500 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </div>
    </footer>
  );
};
