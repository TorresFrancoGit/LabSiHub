import React, { useMemo, useState } from 'react';
import { LayoutTemplate, Search, X } from 'lucide-react';
import { TEMPLATES } from '../../catalog/templates';
import { useI18n } from '../../i18n';
import type { TemplateDef } from '../../types/scene';

interface TemplatesModalProps {
  open: boolean;
  onClose: () => void;
  onSelectTemplate: (tpl: TemplateDef) => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  open,
  onClose,
  onSelectTemplate,
}) => {
  const { t } = useI18n();
  const [filter, setFilter] = useState<'all' | TemplateDef['category']>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | 'simple' | 'media' | 'compleja'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEMPLATES.filter((tpl) => {
      if (filter !== 'all' && tpl.category !== filter) return false;
      if (diffFilter !== 'all' && tpl.difficulty !== diffFilter) return false;
      if (!q) return true;
      return `${tpl.name} ${tpl.description} ${tpl.badge ?? ''} ${tpl.difficulty ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [filter, diffFilter, query]);

  if (!open) return null;

  const diffLabel = (d?: 'simple' | 'media' | 'compleja') =>
    d === 'simple'
      ? t.templatesModal.simple
      : d === 'media'
        ? t.templatesModal.media
        : d === 'compleja'
          ? t.templatesModal.compleja
          : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs">
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.templatesModal.title} ({TEMPLATES.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.templatesModal.subtitle}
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

        <div className="space-y-2.5 border-b border-slate-100 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/50">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.templatesModal.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-400 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `${t.templatesModal.all} (${TEMPLATES.length})` },
                { id: 'destilacion', label: t.templatesModal.dist },
                { id: 'laboratorio', label: t.templatesModal.lab },
                { id: 'bioprocesos', label: t.templatesModal.bio },
                { id: 'operaciones', label: t.templatesModal.ops },
                { id: 'didactico', label: t.templatesModal.challenge },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  filter === f.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
              {t.templatesModal.levelLabel}
            </span>
            {(
              [
                { id: 'all', label: t.templatesModal.levelAll },
                { id: 'simple', label: t.templatesModal.simple },
                { id: 'media', label: t.templatesModal.media },
                { id: 'compleja', label: t.templatesModal.compleja },
              ] as const
            ).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDiffFilter(d.id)}
                className={`rounded-lg px-2.5 py-0.5 text-[11px] font-semibold transition ${
                  diffFilter === d.id
                    ? d.id === 'simple'
                      ? 'bg-emerald-600 text-white'
                      : d.id === 'media'
                        ? 'bg-amber-600 text-white'
                        : d.id === 'compleja'
                          ? 'bg-violet-600 text-white'
                          : 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                    : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-5 sm:grid-cols-2">
          {filtered.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                onSelectTemplate(tpl);
                onClose();
              }}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-sky-400 hover:bg-sky-50/40 hover:shadow-sm dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-sky-500 dark:hover:bg-slate-800"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900 group-hover:text-sky-800 dark:text-white dark:group-hover:text-sky-300">
                    <LayoutTemplate className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                    {tpl.name}
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    {tpl.difficulty && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          tpl.difficulty === 'simple'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            : tpl.difficulty === 'media'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300'
                        }`}
                      >
                        {diffLabel(tpl.difficulty)}
                      </span>
                    )}
                    {tpl.badge && tpl.badge.toLowerCase() !== tpl.difficulty && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          tpl.category === 'didactico'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : tpl.category === 'bioprocesos'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : tpl.category === 'operaciones'
                                ? 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300'
                                : 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                        }`}
                      >
                        {tpl.badge}
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {tpl.description}
                </p>
              </div>
              <p className="mt-3 text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                {tpl.scene.nodes.length} {t.templatesModal.equipmentWord} ·{' '}
                {tpl.scene.connections.length} {t.templatesModal.connectionsWord} →
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
