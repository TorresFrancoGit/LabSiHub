import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { getCatalogDef } from '../../catalog/registry';
import { bomToCsv, bomToMarkdown, buildBom, triggerFileDownload } from '../../engine/exporter';
import { useI18n } from '../../i18n';
import { useCanvasStore } from '../../store/useCanvasStore';

interface BomModalProps {
  open: boolean;
  onClose: () => void;
}

export const BomModal: React.FC<BomModalProps> = ({ open, onClose }) => {
  const { locale, t } = useI18n();
  const [copied, setCopied] = useState(false);
  const projectName = useCanvasStore((s) => s.projectName);
  const nodes = useCanvasStore((s) => s.nodes);
  const customEquipment = useCanvasStore((s) => s.customEquipment);
  const sharedCustomEquipment = useCanvasStore((s) => s.sharedCustomEquipment);

  const items = useMemo(() => {
    const customMap = Object.fromEntries(
      [...customEquipment, ...sharedCustomEquipment].map((c) => [c.id, c]),
    );
    return buildBom(nodes, getCatalogDef, customMap, locale);
  }, [nodes, customEquipment, sharedCustomEquipment, locale]);

  if (!open) return null;

  const totalUnits = items.reduce((acc, it) => acc + it.count, 0);

  const handleCopyMarkdown = async () => {
    const md = bomToMarkdown(items, projectName, locale);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadCsv = () => {
    const csv = bomToCsv(items, locale);
    triggerFileDownload(
      new Blob([csv], { type: 'text/csv;charset=utf-8' }),
      `${projectName.toLowerCase().replace(/[^a-z0-9]+/gi, '-') || 'materials'}-bom.csv`,
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.bomModal.title} ({totalUnits}{' '}
              {totalUnits === 1 ? t.bomModal.unitSingular : t.bomModal.unitPlural})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.bomModal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 py-8 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
              {t.bomModal.empty}
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="w-16 px-3 py-2 text-center">{t.bomModal.colQty}</th>
                    <th className="px-3 py-2">{t.bomModal.colEquipment}</th>
                    <th className="px-3 py-2">{t.bomModal.colCategory}</th>
                    <th className="px-3 py-2">{t.bomModal.colSpec}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {items.map((it) => (
                    <tr key={it.key} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                      <td className="px-3 py-2 text-center font-mono font-bold text-sky-700 dark:text-sky-400">
                        {it.count}×
                      </td>
                      <td className="px-3 py-2 font-semibold text-slate-800 dark:text-slate-100">
                        {it.name}
                      </td>
                      <td className="px-3 py-2 text-slate-500 dark:text-slate-400">{it.category}</td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{it.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
          <button
            type="button"
            disabled={items.length === 0}
            onClick={handleCopyMarkdown}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? t.bomModal.copiedMd : t.bomModal.copyMd}
          </button>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={handleDownloadCsv}
            className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-45"
          >
            <Download className="h-3.5 w-3.5" />
            {t.bomModal.downloadCsv}
          </button>
        </div>
      </div>
    </div>
  );
};
