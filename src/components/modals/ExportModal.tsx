import React, { useRef, useState } from 'react';
import {
  Check,
  Download,
  FileCode2,
  FileImage,
  FileJson,
  FolderOpen,
  Link2,
  X,
} from 'lucide-react';
import { getCatalogDef } from '../../catalog/registry';
import {
  buildStandaloneSvgString,
  parseProject,
  serializeProject,
  svgStringToPngBlob,
  triggerFileDownload,
} from '../../engine/exporter';
import { getSceneBounds } from '../../engine/geometry';
import {
  buildShareUrl,
  collectUsedCustomEquipment,
  encodeSharePayload,
} from '../../engine/share';
import { useI18n } from '../../i18n';
import { useCanvasStore } from '../../store/useCanvasStore';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  svgRef: React.RefObject<SVGSVGElement | null>;
}

export const ExportModal: React.FC<ExportModalProps> = ({ open, onClose, svgRef }) => {
  const { locale, t } = useI18n();
  const [background, setBackground] = useState<'white' | 'paper' | 'dark' | 'transparent'>('white');
  const [includeGrid, setIncludeGrid] = useState(false);
  const [pngScale, setPngScale] = useState<1 | 2 | 3>(2);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const projectName = useCanvasStore((s) => s.projectName);
  const nodes = useCanvasStore((s) => s.nodes);
  const connections = useCanvasStore((s) => s.connections);
  const annotations = useCanvasStore((s) => s.annotations);
  const customEquipment = useCanvasStore((s) => s.customEquipment);
  const sharedCustomEquipment = useCanvasStore((s) => s.sharedCustomEquipment);
  const loadProjectFile = useCanvasStore((s) => s.loadProjectFile);

  if (!open) return null;

  const allCustom = [...customEquipment, ...sharedCustomEquipment];

  const safeFileName =
    (projectName || 'montaje-labsihub')
      .toLowerCase()
      .replace(/[^a-z0-9áéíóúñ_-]+/gi, '-')
      .replace(/^-|-$/g, '') || 'montaje-labsihub';

  const getExportSvg = () => {
    const svgEl = svgRef.current;
    if (!svgEl) throw new Error(t.exportModal.errNoSvg);
    const customMap = Object.fromEntries(allCustom.map((c) => [c.id, c]));
    const bounds = getSceneBounds(nodes, annotations, getCatalogDef, customMap, connections);
    if (!bounds) throw new Error(t.exportModal.errEmpty);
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
      setStatusMsg(t.exportModal.svgDone);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.exportModal.errNoSvg);
    }
  };

  const handleExportPng = async () => {
    try {
      setErrorMsg(null);
      const { svgString, width, height } = getExportSvg();
      const blob = await svgStringToPngBlob(svgString, width, height, pngScale);
      triggerFileDownload(blob, `${safeFileName}_${pngScale}x.png`);
      setStatusMsg(t.exportModal.pngDone(pngScale));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.exportModal.errNoSvg);
    }
  };

  const handleCopyShareLink = async () => {
    try {
      setErrorMsg(null);
      if (nodes.length === 0 && annotations.length === 0) {
        setErrorMsg(t.shareBanner.emptySceneError);
        return;
      }
      const scene = { nodes, connections, annotations };
      const usedCustom = collectUsedCustomEquipment(scene, allCustom);
      const encoded = await encodeSharePayload({
        v: 1,
        name: projectName,
        scene,
        customEquipment: usedCustom,
      });
      const url = buildShareUrl(window.location.href, encoded.token);
      setShareUrl(url);
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        // Clipboard permission fallback: URL is still shown in input below
      }
      setShareCopied(true);
      setStatusMsg(t.exportModal.shareCopied);
      setTimeout(() => setShareCopied(false), 2200);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.shareBanner.invalidLinkError);
    }
  };

  const handleSaveJson = () => {
    const json = serializeProject(
      projectName,
      { nodes, connections, annotations },
      allCustom,
      locale,
    );
    triggerFileDownload(
      new Blob([json], { type: 'application/json;charset=utf-8' }),
      `${safeFileName}.labsihub.json`,
    );
    setStatusMsg(t.exportModal.jsonDone);
  };

  const handleOpenJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setErrorMsg(null);
      const text = await file.text();
      const parsed = parseProject(text, locale);
      loadProjectFile(parsed);
      setStatusMsg(t.exportModal.loadedMsg(parsed.name));
      setTimeout(onClose, 500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.exportModal.errNoSvg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.exportModal.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.exportModal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Vector / Image Export */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/50">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {t.exportModal.imageSection}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(
                [
                  { id: 'white', label: t.exportModal.bgWhite },
                  { id: 'paper', label: t.exportModal.bgPaper },
                  { id: 'dark', label: t.exportModal.bgDark },
                  { id: 'transparent', label: t.exportModal.bgTransparent },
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
              <span className="text-xs text-slate-600 dark:text-slate-300">
                {t.exportModal.pngResolution}
              </span>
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
              {t.exportModal.includeGrid}
            </label>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleExportSvg}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-sky-700"
              >
                <FileCode2 className="h-4 w-4" />
                {t.exportModal.downloadSvg}
              </button>
              <button
                type="button"
                onClick={handleExportPng}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
              >
                <FileImage className="h-4 w-4" />
                {t.exportModal.downloadPng} ({pngScale}x)
              </button>
            </div>
          </div>

          {/* Shareable Link (serverless gzip + base64url) */}
          <div className="space-y-2.5 rounded-xl border border-sky-200/80 bg-sky-50/40 p-4 dark:border-sky-900 dark:bg-sky-950/30">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {t.exportModal.shareSection}
            </p>
            <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              {t.exportModal.shareDesc}
            </p>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-sky-600 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-sky-700"
            >
              {shareCopied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
              {shareCopied ? t.exportModal.shareCopied : t.exportModal.copyShareLink}
            </button>
            {shareUrl && (
              <div className="space-y-1">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="w-full rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 font-mono text-[10.5px] text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                />
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                  {shareUrl.length} {t.exportModal.shareUrlChars}
                  {shareUrl.length > 8000 ? ` · ${t.exportModal.shareLongWarning}` : ''}
                </p>
              </div>
            )}
          </div>

          {/* JSON Project File */}
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {t.exportModal.projectFileSection}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t.exportModal.projectFileDesc}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleSaveJson}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:border-sky-400 hover:bg-sky-50 hover:text-sky-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <FileJson className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                {t.exportModal.saveJson}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <FolderOpen className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                {t.exportModal.openJson}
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
