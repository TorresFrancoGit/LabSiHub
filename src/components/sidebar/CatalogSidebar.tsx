import React, { useMemo, useState } from 'react';
import {
  Beaker,
  ChevronDown,
  ChevronRight,
  Factory,
  Filter,
  Flame,
  FlaskConical,
  Gauge,
  LayoutTemplate,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CATALOG_DEFS, renderEquipmentGraphics } from '../../catalog/registry';
import { SharedSvgDefs } from '../../catalog/svgPrimitives';
import { TEMPLATES } from '../../catalog/templates';
import { useI18n } from '../../i18n';
import { useCanvasStore } from '../../store/useCanvasStore';
import type {
  CatalogEquipmentDef,
  CustomEquipmentDef,
  EquipmentCategory,
  EquipmentNode,
  TemplateDef,
} from '../../types/scene';

interface CatalogSidebarProps {
  open: boolean;
  onAddEquipmentAtCenter: (type: string) => void;
  onLoadTemplate: (tpl: TemplateDef) => void;
  onOpenCustomBuilder: () => void;
  onSaveSelectionAsCustom: () => void;
}

const CATEGORY_ORDER: Exclude<EquipmentCategory, 'custom'>[] = [
  'glassware',
  'distillation',
  'separation',
  'support',
  'measurement',
  'process',
];

const CATEGORY_ICONS: Record<
  Exclude<EquipmentCategory, 'custom'>,
  React.ComponentType<{ className?: string }>
> = {
  glassware: Beaker,
  distillation: FlaskConical,
  separation: Filter,
  support: Flame,
  measurement: Gauge,
  process: Factory,
};

const EquipmentThumb: React.FC<{ def: CatalogEquipmentDef }> = React.memo(({ def }) => {
  const size = def.getSize(def.defaultParams);
  const dummyNode: EquipmentNode = {
    id: `thumb_${def.type}`,
    type: def.type,
    x: 0,
    y: 0,
    rotation: 0,
    flipX: false,
    scale: 1,
    zIndex: 0,
    label: '',
    showLabel: false,
    params: def.defaultParams,
  };
  const pad = 6;
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${size.width + pad * 2} ${size.height + pad * 2}`}
      className="h-11 w-11 shrink-0"
    >
      {renderEquipmentGraphics(dummyNode, {}, 'prev')}
    </svg>
  );
});

const CustomThumb: React.FC<{
  def: CustomEquipmentDef;
  customMap: Record<string, CustomEquipmentDef>;
}> = ({ def, customMap }) => {
  const dummyNode: EquipmentNode = {
    id: `cthumb_${def.id}`,
    type: `custom:${def.id}`,
    x: 0,
    y: 0,
    rotation: 0,
    flipX: false,
    scale: 1,
    zIndex: 0,
    label: '',
    showLabel: false,
    params: {},
  };
  const pad = 6;
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${def.width + pad * 2} ${def.height + pad * 2}`}
      className="h-11 w-11 shrink-0"
    >
      {renderEquipmentGraphics(dummyNode, customMap, 'prev')}
    </svg>
  );
};

export const CatalogSidebar: React.FC<CatalogSidebarProps> = ({
  open,
  onAddEquipmentAtCenter,
  onLoadTemplate,
  onOpenCustomBuilder,
  onSaveSelectionAsCustom,
}) => {
  const { t } = useI18n();
  const [tab, setTab] = useState<'catalog' | 'templates' | 'custom'>('catalog');
  const [search, setSearch] = useState('');
  const [tplSearch, setTplSearch] = useState('');
  const [tplFilter, setTplFilter] = useState<'all' | TemplateDef['category']>('all');
  const [tplDiff, setTplDiff] = useState<'all' | 'simple' | 'media' | 'compleja'>('all');
  const [activeCategory, setActiveCategory] = useState<
    'all' | Exclude<EquipmentCategory, 'custom'>
  >('all');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const customEquipment = useCanvasStore((s) => s.customEquipment);
  const deleteCustomEquipment = useCanvasStore((s) => s.deleteCustomEquipment);
  const selectedCount = useCanvasStore(
    (s) => s.selectedNodeIds.length + s.selectedAnnotationIds.length,
  );

  const customMap = useMemo(
    () => Object.fromEntries(customEquipment.map((c) => [c.id, c])),
    [customEquipment],
  );

  const filteredByCategory = useMemo(() => {
    const q = search.trim().toLowerCase();
    const groups: Record<Exclude<EquipmentCategory, 'custom'>, CatalogEquipmentDef[]> = {
      glassware: [],
      distillation: [],
      separation: [],
      support: [],
      measurement: [],
      process: [],
    };
    for (const def of CATALOG_DEFS) {
      if (activeCategory !== 'all' && def.category !== activeCategory) continue;
      if (q) {
        const hay = `${def.name} ${def.shortName} ${def.description} ${def.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      groups[def.category].push(def);
    }
    return groups;
  }, [search, activeCategory]);

  const filteredTemplates = useMemo(() => {
    const q = tplSearch.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      if (tplFilter !== 'all' && t.category !== tplFilter) return false;
      if (tplDiff !== 'all' && t.difficulty !== tplDiff) return false;
      if (!q) return true;
      return `${t.name} ${t.description} ${t.badge ?? ''} ${t.difficulty ?? ''}`.toLowerCase().includes(q);
    });
  }, [tplSearch, tplFilter, tplDiff]);

  const totalMatches = useMemo(
    () => Object.values(filteredByCategory).reduce((sum, list) => sum + list.length, 0),
    [filteredByCategory],
  );

  if (!open) return null;

  const handleDragStart = (e: React.DragEvent, type: string) => {
    e.dataTransfer.setData('application/x-labsihub-type', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <aside className="fixed bottom-16 left-3 top-16 z-20 flex w-76 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-lg backdrop-blur dark:border-slate-700/90 dark:bg-slate-900/95">
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <SharedSvgDefs prefix="prev" />
      </svg>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1 border-b border-slate-100 bg-slate-50/70 p-1.5 dark:border-slate-800 dark:bg-slate-950/60">
        <button
          type="button"
          onClick={() => setTab('catalog')}
          className={`rounded-lg py-1.5 text-xs font-semibold transition ${
            tab === 'catalog'
              ? 'bg-white text-sky-700 shadow-xs dark:bg-slate-800 dark:text-sky-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          {t.sidebar.tabEquipment} ({CATALOG_DEFS.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('templates')}
          className={`rounded-lg py-1.5 text-xs font-semibold transition ${
            tab === 'templates'
              ? 'bg-white text-sky-700 shadow-xs dark:bg-slate-800 dark:text-sky-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          {t.sidebar.tabTemplates} ({TEMPLATES.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('custom')}
          className={`rounded-lg py-1.5 text-xs font-semibold transition ${
            tab === 'custom'
              ? 'bg-white text-sky-700 shadow-xs dark:bg-slate-800 dark:text-sky-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          {t.sidebar.tabCustom}
          {customEquipment.length > 0 && (
            <span className="ml-1 rounded-full bg-sky-100 px-1.5 text-[10px] text-sky-700 dark:bg-sky-900 dark:text-sky-300">
              {customEquipment.length}
            </span>
          )}
        </button>
      </div>

      {/* Catalog Tab */}
      {tab === 'catalog' && (
        <>
          <div className="space-y-2 border-b border-slate-100 p-2.5 dark:border-slate-800">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.sidebar.searchEquipmentPlaceholder}
                className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:bg-slate-800"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold transition ${
                  activeCategory === 'all'
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {t.sidebar.allCategories}
              </button>
              {CATEGORY_ORDER.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold transition ${
                    activeCategory === cat
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {t.categoryShort[cat]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-2.5">
            {totalMatches === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-700 dark:bg-slate-800/40">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t.sidebar.noMatchesTitle}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {t.sidebar.noMatchesBody}
                </p>
              </div>
            ) : (
              CATEGORY_ORDER.map((cat) => {
                const items = filteredByCategory[cat];
                if (items.length === 0) return null;
                const isCollapsed =
                  Boolean(collapsed[cat]) && !search.trim() && activeCategory === 'all';
                const Icon = CATEGORY_ICONS[cat];
                return (
                  <div
                    key={cat}
                    className="rounded-xl border border-slate-100 bg-slate-50/40 dark:border-slate-800 dark:bg-slate-950/40"
                  >
                    <button
                      type="button"
                      onClick={() => setCollapsed((c) => ({ ...c, [cat]: !c[cat] }))}
                      className="flex w-full items-center justify-between px-2.5 py-2 text-left text-xs font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white"
                    >
                      <span className="flex items-center gap-1.5">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                        <span className="truncate">{t.categories[cat]}</span>
                        <span className="text-[10px] font-normal text-slate-400">
                          ({items.length})
                        </span>
                      </span>
                      {isCollapsed ? (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      )}
                    </button>

                    {!isCollapsed && (
                      <div className="grid grid-cols-2 gap-1.5 px-2 pb-2">
                        {items.map((def) => (
                          <button
                            key={def.type}
                            type="button"
                            draggable
                            onDragStart={(e) => handleDragStart(e, def.type)}
                            onClick={() => onAddEquipmentAtCenter(def.type)}
                            title={`${def.name} — ${def.description}`}
                            className="group flex flex-col items-center justify-between rounded-xl border border-slate-200/80 bg-white p-2 text-center transition hover:border-sky-400 hover:bg-sky-50/40 hover:shadow-xs active:scale-[0.98] dark:border-slate-700/80 dark:bg-slate-900 dark:hover:border-sky-500 dark:hover:bg-slate-800"
                          >
                            <EquipmentThumb def={def} />
                            <span className="mt-1 line-clamp-2 text-[10.5px] font-medium leading-tight text-slate-700 group-hover:text-sky-900 dark:text-slate-200 dark:group-hover:text-sky-300">
                              {def.shortName}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* Templates Tab */}
      {tab === 'templates' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="space-y-2 border-b border-slate-100 p-2.5 dark:border-slate-800">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={tplSearch}
                onChange={(e) => setTplSearch(e.target.value)}
                placeholder={t.sidebar.searchTemplatesPlaceholder}
                className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: t.sidebar.allTemplates },
                  { id: 'destilacion', label: t.sidebar.catDist },
                  { id: 'laboratorio', label: t.sidebar.catLab },
                  { id: 'bioprocesos', label: t.sidebar.catBio },
                  { id: 'operaciones', label: t.sidebar.catOps },
                  { id: 'didactico', label: t.sidebar.catChallenge },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setTplFilter(chip.id)}
                  className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold transition ${
                    tplFilter === chip.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1 pt-0.5">
              {(
                [
                  { id: 'all', label: t.sidebar.levelAll },
                  { id: 'simple', label: t.sidebar.levelSimple },
                  { id: 'media', label: t.sidebar.levelMedia },
                  { id: 'compleja', label: t.sidebar.levelCompleja },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setTplDiff(chip.id)}
                  className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition ${
                    tplDiff === chip.id
                      ? chip.id === 'simple'
                        ? 'bg-emerald-600 text-white'
                        : chip.id === 'media'
                          ? 'bg-amber-600 text-white'
                          : chip.id === 'compleja'
                            ? 'bg-violet-600 text-white'
                            : 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-2.5">
            {filteredTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onLoadTemplate(tpl)}
                className="group w-full rounded-xl border border-slate-200/80 bg-white p-2.5 text-left transition hover:border-sky-400 hover:bg-sky-50/40 hover:shadow-xs dark:border-slate-700/80 dark:bg-slate-900 dark:hover:border-sky-500 dark:hover:bg-slate-800"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 group-hover:text-sky-800 dark:text-slate-100 dark:group-hover:text-sky-300">
                    <LayoutTemplate className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                    {tpl.name}
                  </span>
                  {tpl.difficulty && (
                    <span
                      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold ${
                        tpl.difficulty === 'simple'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : tpl.difficulty === 'media'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300'
                      }`}
                    >
                      {tpl.difficulty === 'simple'
                        ? t.sidebar.levelSimple
                        : tpl.difficulty === 'media'
                          ? t.sidebar.levelMedia
                          : t.sidebar.levelCompleja}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {tpl.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Custom Equipment Tab */}
      {tab === 'custom' && (
        <div className="flex flex-1 flex-col overflow-hidden p-2.5">
          <div className="space-y-2 pb-2.5">
            <button
              type="button"
              onClick={onOpenCustomBuilder}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-sky-700"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.actions.newCustomPiece}
            </button>
            <button
              type="button"
              onClick={onSaveSelectionAsCustom}
              disabled={selectedCount === 0}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Sparkles className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              {t.sidebar.saveSelection} ({selectedCount})
            </button>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto border-t border-slate-100 pt-2.5 dark:border-slate-800">
            {customEquipment.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center dark:border-slate-700 dark:bg-slate-800/40">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t.sidebar.emptyCustomTitle}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  {t.sidebar.emptyCustomBody}
                </p>
              </div>
            ) : (
              customEquipment.map((item) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, `custom:${item.id}`)}
                  className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2 transition hover:border-sky-400 hover:bg-sky-50/40 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-sky-500"
                >
                  <button
                    type="button"
                    onClick={() => onAddEquipmentAtCenter(`custom:${item.id}`)}
                    className="flex flex-1 items-center gap-2 text-left"
                  >
                    <CustomThumb def={item} customMap={customMap} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {item.name}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {item.ports.length} {t.sidebar.portsCount} ·{' '}
                        {item.sourceKind === 'composite' ? t.sidebar.compositeKind : 'SVG'}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCustomEquipment(item.id)}
                    title={t.sidebar.deleteCustomTip}
                    className="rounded-lg p-1.5 text-slate-400 opacity-70 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100 dark:hover:bg-red-950"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </aside>
  );
};
