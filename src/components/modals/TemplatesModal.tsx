import React, { useState } from 'react';
import { LayoutTemplate, X } from 'lucide-react';
import { TEMPLATES } from '../../catalog/templates';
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
  const [filter, setFilter] = useState<'all' | 'laboratorio' | 'operaciones' | 'didactico'>('all');

  if (!open) return null;

  const filtered = TEMPLATES.filter((t) => filter === 'all' || t.category === filter);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Plantillas de montajes y operaciones unitarias
            </h2>
            <p className="text-xs text-slate-500">
              Partí de un montaje armado y personalizalo libremente en el lienzo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-1.5 border-b border-slate-100 bg-slate-50/70 px-5 py-2.5">
          {(
            [
              { id: 'all', label: 'Todas' },
              { id: 'laboratorio', label: 'Laboratorio clásico' },
              { id: 'operaciones', label: 'Operaciones unitarias' },
              { id: 'didactico', label: 'Actividades didácticas' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                filter === f.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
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
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-sky-400 hover:bg-sky-50/40 hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900 group-hover:text-sky-800">
                    <LayoutTemplate className="h-4 w-4 shrink-0 text-sky-600" />
                    {tpl.name}
                  </span>
                  {tpl.badge && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        tpl.category === 'didactico'
                          ? 'bg-amber-100 text-amber-800'
                          : tpl.category === 'operaciones'
                            ? 'bg-violet-100 text-violet-700'
                            : 'bg-sky-100 text-sky-700'
                      }`}
                    >
                      {tpl.badge}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {tpl.description}
                </p>
              </div>
              <p className="mt-3 text-[11px] font-semibold text-sky-600">
                {tpl.scene.nodes.length} equipos · {tpl.scene.connections.length} conexiones →
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
