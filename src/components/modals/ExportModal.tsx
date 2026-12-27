import React, { useRef, useState } from 'react';
import { Download, FileCode2, FileImage, FileJson, FolderOpen, X } from 'lucide-react';
import { getCatalogDef } from '../../catalog/registry';
import {
  buildStandaloneSvgString,
  parseProject,
  serializeProject,
  svgStringToPngBlob,
  triggerFileDownload,
} from '../../engine/exporter';
import { getSceneBounds } from '../../engine/geometry';
import { useCanvasStore } from '../../store/useCanvasStore';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  svgRef: React.RefObject<SVGSVGElement | null>;
}

export const ExportModal: React.FC<ExportModalProps> = ({ open, onClose, svgRef }) => {
  const [background, setBackground] = useState<'white' | 'paper' | 'dark' | 'transparent'>('white');
  const [includeGrid, setIncludeGrid] = useState(false);
  const [pngScale, setPngScale] = useState<1 | 2 | 3>(2);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const projectName = useCanvasStore((s) => s.projectName);
  const nodes = useCanvasStore((s) => s.nodes);
  const connections = useCanvasStore((s) => s.connections);
  const annotations = useCanvasStore((s) => s.annotations);
  const customEquipment = useCanvasStore((s) => s.customEquipment);
  const loadProjectFile = useCanvasStore((s) => s.loadProjectFile);

  if (!open) return null;

  const safeFileName =
    (projectName || 'montaje-labsihub')
      .toLowerCase()
      .replace(/[^a-z0-9áéíóúñ_-]+/gi, '-')
      .replace(/^-|-$/g, '') || 'montaje-labsihub';

  const getExportSvg = () => {
    const svgEl = svgRef.current;
    if (!svgEl) throw new Error('Lienzo SVG no disponible.');
    const customMap = Object.fromEntries(customEquipment.map((c) => [c.id, c]));
    const bounds = getSceneBounds(nodes, annotations, getCatalogDef, customMap, connections);
    if (!bounds) throw new Error('Agregá al menos un equipo o anotación antes de exportar.');
    return buildStandaloneSvgString(svgEl, bounds, {
      background,
      includeGrid,
      padding: 44,
    });
  };

  const handleExportSvg = () => {
    try {
      setErrorMsg(null);
      const { svgString } = getExportSvg();
      triggerFileDownload(
        new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' }),
        `${safeFileName}.svg`,
      );
      setStatusMsg('Archivo SVG descargado correctamente.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al exportar SVG.');
    }
  };

  const handleExportPng = async () => {
    try {
      setErrorMsg(null);
      const { svgString, width, height } = getExportSvg();
      const blob = await svgStringToPngBlob(svgString, width, height, pngScale);
      triggerFileDownload(blob, `${safeFileName}_${pngScale}x.png`);
      setStatusMsg(`Imagen PNG (${pngScale}x) descargada correctamente.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al exportar PNG.');
    }
  };

  const handleSaveJson = () => {
    const json = serializeProject(
      projectName,
      { nodes, connections, annotations },
      customEquipment,
    );
    triggerFileDownload(
      new Blob([json], { type: 'application/json;charset=utf-8' }),
      `${safeFileName}.labsihub.json`,
    );
    setStatusMsg('Proyecto .labsihub.json guardado.');
  };

  const handleOpenJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setErrorMsg(null);
      const text = await file.text();
      const parsed = parseProject(text);
      loadProjectFile(parsed);
      setStatusMsg(`Proyecto "${parsed.name}" cargado.`);
      setTimeout(onClose, 500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo abrir el archivo.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Exportar y Proyecto</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Descargá tu montaje para informes, guías, presentaciones o para compartir con estudiantes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/50">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
              Imagen / Vectorial (SVG y PNG)
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(
                [
                  { id: 'white', label: 'Blanco' },
                  { id: 'paper', label: 'Papel' },
                  { id: 'dark', label: 'Oscuro' },
                  { id: 'transparent', label: 'Transparente' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBackground(opt.id)}
                  className={`rounded-lg border py-1.5 text-xs font-medium transition ${
                    background === opt.id
                      ? 'border-sky-500 bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600 dark:text-slate-300">Resolución PNG</span>
              <div className="flex gap-1.5">
                {([1, 2, 3] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPngScale(s)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      pngScale === s
                        ? 'border-sky-500 bg-sky-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={includeGrid}
                onChange={(e) => setIncludeGrid(e.target.checked)}
                className="accent-sky-600"
              />
              Incluir grilla técnica de fondo
            </label>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleExportSvg}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-sky-700"
              >
                <FileCode2 className="h-4 w-4" />
                Descargar SVG
              </button>
              <button
                type="button"
                onClick={handleExportPng}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
              >
                <FileImage className="h-4 w-4" />
                Descargar PNG ({pngScale}x)
              </button>
            </div>
          </div>

          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
              Archivo editable de proyecto (.labsihub.json)
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Guarda el montaje completo y tus piezas personalizadas para seguir editando o compartir consignas en clase.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleSaveJson}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:border-sky-400 hover:bg-sky-50 hover:text-sky-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <FileJson className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                Guardar proyecto
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <FolderOpen className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                Abrir archivo...
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.labsihub.json"
                onChange={handleOpenJson}
                className="hidden"
              />
            </div>
          </div>

          {statusMsg && (
            <p className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
              <Download className="h-3.5 w-3.5" />
              {statusMsg}
            </p>
          )}
          {errorMsg && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/70 dark:text-red-300">
              {errorMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
