import React, { useMemo } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpToLine,
  CheckCircle2,
  Copy,
  FlipHorizontal2,
  FlipVertical2,
  Group,
  Info,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Ungroup,
  Wrench,
  X,
} from 'lucide-react';
import { getCatalogDef } from '../../catalog/registry';
import { getNodeWorldBounds } from '../../engine/geometry';
import { useI18n } from '../../i18n';
import { useCanvasStore } from '../../store/useCanvasStore';
import type {
  EquipmentNode,
  FluidType,
  ParamSchemaField,
  RouteStyle,
  ValidationIssue,
} from '../../types/scene';

interface RightPanelProps {
  activeTab: 'inspector' | 'validation' | null;
  onChangeTab: (tab: 'inspector' | 'validation' | null) => void;
  issues: ValidationIssue[];
  onFocusIssue: (issue: ValidationIssue) => void;
  onEditIssueTarget: (issue: ValidationIssue) => void;
  onSaveSelectionAsCustom: () => void;
}

const LIQUID_SWATCHES = [
  '#38bdf8',
  '#0284c7',
  '#06b6d4',
  '#14b8a6',
  '#22c55e',
  '#eab308',
  '#f97316',
  '#ef4444',
  '#ec4899',
  '#a855f7',
  '#e2e8f0',
];

const FLUID_KEYS: FluidType[] = [
  'water-cold',
  'water-hot',
  'vapor',
  'condensate',
  'vacuum',
  'process',
  'gas',
  'generic',
];

export const RightPanel: React.FC<RightPanelProps> = ({
  activeTab,
  onChangeTab,
  issues,
  onFocusIssue,
  onEditIssueTarget,
  onSaveSelectionAsCustom,
}) => {
  const { t } = useI18n();
  const nodes = useCanvasStore((s) => s.nodes);
  const connections = useCanvasStore((s) => s.connections);
  const annotations = useCanvasStore((s) => s.annotations);
  const customEquipment = useCanvasStore((s) => s.customEquipment);
  const sharedCustomEquipment = useCanvasStore((s) => s.sharedCustomEquipment);

  const selectedNodeIds = useCanvasStore((s) => s.selectedNodeIds);
  const selectedConnectionIds = useCanvasStore((s) => s.selectedConnectionIds);
  const selectedAnnotationIds = useCanvasStore((s) => s.selectedAnnotationIds);

  const pushHistory = useCanvasStore((s) => s.pushHistory);
  const updateNode = useCanvasStore((s) => s.updateNode);
  const updateNodeParams = useCanvasStore((s) => s.updateNodeParams);
  const updateConnection = useCanvasStore((s) => s.updateConnection);
  const updateAnnotation = useCanvasStore((s) => s.updateAnnotation);

  const rotateSelected = useCanvasStore((s) => s.rotateSelected);
  const flipSelectedX = useCanvasStore((s) => s.flipSelectedX);
  const flipSelectedY = useCanvasStore((s) => s.flipSelectedY);
  const reorderSelected = useCanvasStore((s) => s.reorderSelected);
  const duplicateSelected = useCanvasStore((s) => s.duplicateSelected);
  const deleteSelected = useCanvasStore((s) => s.deleteSelected);
  const groupSelected = useCanvasStore((s) => s.groupSelected);
  const ungroupSelected = useCanvasStore((s) => s.ungroupSelected);

  const customMap = useMemo(
    () =>
      Object.fromEntries(
        [...customEquipment, ...sharedCustomEquipment].map((c) => [c.id, c]),
      ),
    [customEquipment, sharedCustomEquipment],
  );

  const boundsLookup = (n: EquipmentNode) => getNodeWorldBounds(n, getCatalogDef, customMap);

  const totalSelected =
    selectedNodeIds.length + selectedConnectionIds.length + selectedAnnotationIds.length;

  const effectiveTab: 'inspector' | 'validation' | null =
    activeTab === 'validation'
      ? 'validation'
      : totalSelected > 0
        ? 'inspector'
        : activeTab === 'inspector'
          ? 'inspector'
          : null;

  if (!effectiveTab) return null;

  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');
  const infos = issues.filter((i) => i.severity === 'info');

  const renderHeaderTabs = () => (
    <div className="flex items-center justify-between gap-1 border-b border-slate-100 bg-slate-50/70 p-1.5 dark:border-slate-800 dark:bg-slate-950/60">
      <div className="grid flex-1 grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => onChangeTab('inspector')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
            effectiveTab === 'inspector'
              ? 'bg-white text-sky-700 shadow-xs dark:bg-slate-800 dark:text-sky-400'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {t.inspector.tabProperties}
        </button>
        <button
          type="button"
          onClick={() => onChangeTab('validation')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
            effectiveTab === 'validation'
              ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <span>{t.inspector.tabValidation}</span>
          {issues.length > 0 && (
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                errors.length > 0
                  ? 'bg-red-100 text-red-700'
                  : warnings.length > 0
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-sky-100 text-sky-700'
              }`}
            >
              {issues.length}
            </span>
          )}
        </button>
      </div>
      <button
        type="button"
        onClick={() => onChangeTab(null)}
        title={t.inspector.closePanel}
        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  // Validation Drawer View
  if (effectiveTab === 'validation') {
    return (
      <aside className="fixed bottom-16 right-3 top-16 z-20 flex w-80 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-lg backdrop-blur dark:border-slate-700/90 dark:bg-slate-900/95 dark:text-slate-100">
        {renderHeaderTabs()}
        <div className="border-b border-slate-100 px-3.5 py-2 dark:border-slate-800">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {errors.length} {t.inspector.errorsWord} · {warnings.length}{' '}
            {t.inspector.warningsWord} · {infos.length} {t.inspector.tipsWord}
          </p>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
          {nodes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-700 dark:bg-slate-800/40">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t.validation.emptyTitle}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {t.validation.emptyDescription}
              </p>
            </div>
          ) : issues.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-center dark:border-emerald-800 dark:bg-emerald-950/50">
              <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-600 dark:text-emerald-400" />
              <p className="mt-2 text-xs font-bold text-emerald-900 dark:text-emerald-200">
                {t.validation.okTitle}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-emerald-800/85 dark:text-emerald-300/85">
                {t.validation.okDescription}
              </p>
            </div>
          ) : (
            issues.map((issue) => {
              const style =
                issue.severity === 'error'
                  ? 'border-red-200 bg-red-50/70'
                  : issue.severity === 'warning'
                    ? 'border-amber-200 bg-amber-50/70'
                    : 'border-sky-200 bg-sky-50/70';
              const Icon =
                issue.severity === 'error'
                  ? AlertCircle
                  : issue.severity === 'warning'
                    ? AlertTriangle
                    : Info;
              const iconColor =
                issue.severity === 'error'
                  ? 'text-red-600'
                  : issue.severity === 'warning'
                    ? 'text-amber-600'
                    : 'text-sky-600';

              return (
                <div
                  key={issue.id}
                  onClick={() => onFocusIssue(issue)}
                  className={`cursor-pointer rounded-xl border p-3 transition hover:shadow-xs ${style}`}
                >
                  <div className="flex items-start gap-2">
                    <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900">{issue.title}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-700">
                        {issue.message}
                      </p>
                      {issue.tip && (
                        <p className="mt-1.5 rounded-lg bg-white/85 px-2 py-1.5 text-[11px] leading-relaxed text-slate-600">
                          <span className="font-semibold text-slate-800">
                            {t.inspector.suggestion}
                          </span>
                          {issue.tip}
                        </p>
                      )}
                      {(issue.nodeIds.length > 0 || issue.connectionIds.length > 0) && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditIssueTarget(issue);
                          }}
                          className="mt-2 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-sky-700 shadow-2xs ring-1 ring-slate-200 transition hover:bg-sky-50"
                        >
                          <Wrench className="h-3 w-3" />
                          {t.inspector.selectAndEdit}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    );
  }

  // Empty Inspector state (when opened manually with nothing selected)
  if (totalSelected === 0) {
    return (
      <aside className="fixed bottom-16 right-3 top-16 z-20 flex w-76 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-lg backdrop-blur dark:border-slate-700/90 dark:bg-slate-900/95 dark:text-slate-100">
        {renderHeaderTabs()}
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <SlidersHorizontal className="h-7 w-7 text-slate-300" />
          <p className="mt-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            {t.inspector.nothingSelected}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            {t.inspector.nothingSelectedHint}
          </p>
        </div>
      </aside>
    );
  }

  // Single Equipment Node Inspector
  if (
    selectedNodeIds.length === 1 &&
    selectedConnectionIds.length === 0 &&
    selectedAnnotationIds.length === 0
  ) {
    const node = nodes.find((n) => n.id === selectedNodeIds[0]);
    if (!node) return null;
    const def = node.type.startsWith('custom:') ? undefined : getCatalogDef(node.type);
    const customDef = node.type.startsWith('custom:')
      ? customMap[node.type.slice('custom:'.length)]
      : undefined;

    const renderField = (field: ParamSchemaField) => {
      if (field.showWhen && !field.showWhen(node.params)) return null;
      const val = node.params[field.key];

      if (field.control === 'select') {
        return (
          <div key={field.key} className="space-y-1">
            <label className="block text-[11px] font-medium text-slate-600">
              {field.label}
            </label>
            <select
              value={String(val ?? '')}
              onChange={(e) => {
                const raw = e.target.value;
                const matched = field.options?.find((o) => String(o.value) === raw);
                updateNodeParams(node.id, {
                  [field.key]: matched ? matched.value : raw,
                });
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-sky-400 focus:outline-none"
            >
              {field.options?.map((opt) => (
                <option key={String(opt.value)} value={String(opt.value)}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        );
      }

      if (field.control === 'range') {
        const num = typeof val === 'number' ? val : field.min ?? 0;
        return (
          <div key={field.key} className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-medium text-slate-600">{field.label}</label>
              <span className="font-mono text-[11px] font-semibold text-sky-700">
                {num}
                {field.unit ?? ''}
              </span>
            </div>
            <input
              type="range"
              min={field.min ?? 0}
              max={field.max ?? 100}
              step={field.step ?? 1}
              value={num}
              onPointerDown={() => pushHistory()}
              onChange={(e) =>
                updateNodeParams(node.id, { [field.key]: Number(e.target.value) }, false)
              }
              className="h-1.5 w-full cursor-pointer accent-sky-600"
            />
          </div>
        );
      }

      if (field.control === 'toggle') {
        const checked = Boolean(val);
        return (
          <label
            key={field.key}
            className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-1.5"
          >
            <span className="text-[11px] font-medium text-slate-700">{field.label}</span>
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => updateNodeParams(node.id, { [field.key]: e.target.checked })}
              className="h-4 w-4 accent-sky-600"
            />
          </label>
        );
      }

      if (field.control === 'color') {
        const current = typeof val === 'string' ? val : '#38bdf8';
        return (
          <div key={field.key} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-medium text-slate-600">{field.label}</label>
              <input
                type="color"
                value={current}
                onChange={(e) => updateNodeParams(node.id, { [field.key]: e.target.value })}
                className="h-5 w-8 cursor-pointer rounded border border-slate-200 bg-transparent p-0"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {LIQUID_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => updateNodeParams(node.id, { [field.key]: hex })}
                  className={`h-4 w-4 rounded-full border transition ${
                    current === hex
                      ? 'scale-110 border-slate-900 ring-2 ring-sky-300'
                      : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
            </div>
          </div>
        );
      }

      if (field.control === 'number') {
        return (
          <div key={field.key} className="space-y-1">
            <label className="block text-[11px] font-medium text-slate-600">
              {field.label}
            </label>
            <input
              type="number"
              min={field.min}
              max={field.max}
              step={field.step ?? 1}
              value={typeof val === 'number' ? val : 0}
              onChange={(e) => updateNodeParams(node.id, { [field.key]: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-sky-400 focus:outline-none"
            />
          </div>
        );
      }

      return (
        <div key={field.key} className="space-y-1">
          <label className="block text-[11px] font-medium text-slate-600">{field.label}</label>
          <input
            type="text"
            value={typeof val === 'string' ? val : ''}
            placeholder={t.inspector.textPlaceholder}
            onChange={(e) => updateNodeParams(node.id, { [field.key]: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-sky-400 focus:outline-none"
          />
        </div>
      );
    };

    return (
      <aside className="fixed bottom-16 right-3 top-16 z-20 flex w-76 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-lg backdrop-blur dark:border-slate-700/90 dark:bg-slate-900/95 dark:text-slate-100">
        {renderHeaderTabs()}
        <div className="border-b border-slate-100 px-3.5 py-2 dark:border-slate-800">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            {def ? t.categories[def.category] : t.categories.custom}
          </p>
          <h2 className="truncate text-xs font-bold text-slate-900 dark:text-white">
            {def?.name ?? customDef?.name ?? node.type}
          </h2>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-3.5">
          {/* Label */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                {t.inspector.label}
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-500">
                <input
                  type="checkbox"
                  checked={node.showLabel}
                  onChange={(e) => updateNode(node.id, { showLabel: e.target.checked })}
                  className="accent-sky-600"
                />
                {t.inspector.show}
              </label>
            </div>
            <input
              type="text"
              value={node.label}
              placeholder={t.inspector.labelPlaceholder}
              onChange={(e) =>
                updateNode(node.id, {
                  label: e.target.value,
                  showLabel: e.target.value.length > 0 ? true : node.showLabel,
                })
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-sky-400 focus:outline-none"
            />
          </div>

          {/* Parametric properties */}
          {def && def.paramSchema.length > 0 && (
            <div className="space-y-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
              <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                {t.inspector.equipmentParams}
              </p>
              {def.paramSchema.map(renderField)}
            </div>
          )}

          {/* Transform & Layers */}
          <div className="space-y-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
            <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-100">
              {t.inspector.orientationScale}
            </p>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-600 dark:text-slate-300">
                  {t.inspector.rotation}
                </span>
                <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  {node.rotation}°
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={355}
                step={5}
                value={node.rotation}
                onPointerDown={() => pushHistory()}
                onChange={(e) => updateNode(node.id, { rotation: Number(e.target.value) }, false)}
                className="h-1.5 w-full cursor-pointer accent-sky-600"
              />
              <div className="grid grid-cols-4 gap-1 pt-0.5">
                <button
                  type="button"
                  onClick={() => rotateSelected(-30)}
                  title={t.inspector.rotateLeft30}
                  className="flex items-center justify-center rounded-md border border-slate-200 py-1 text-[10px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => updateNode(node.id, { rotation: 300 })}
                  title={t.inspector.condenserAngle}
                  className="rounded-md border border-slate-200 py-1 text-[10px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  -60°
                </button>
                <button
                  type="button"
                  onClick={() => updateNode(node.id, { rotation: 0, flipX: false, flipY: false })}
                  title={t.inspector.resetOrientation}
                  className="rounded-md border border-slate-200 py-1 text-[10px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  0°
                </button>
                <button
                  type="button"
                  onClick={() => rotateSelected(30)}
                  title={t.inspector.rotateRight30}
                  className="flex items-center justify-center rounded-md border border-slate-200 py-1 text-[10px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <RotateCw className="h-3 w-3" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => flipSelectedX(boundsLookup)}
                  title={t.inspector.mirrorHTip}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                    node.flipX
                      ? 'border-sky-400 bg-sky-50 text-sky-700 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-300'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  {t.inspector.mirrorH}
                </button>
                <button
                  type="button"
                  onClick={() => flipSelectedY(boundsLookup)}
                  title={t.inspector.mirrorVTip}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                    node.flipY
                      ? 'border-sky-400 bg-sky-50 text-sky-700 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-300'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <FlipVertical2 className="h-3.5 w-3.5" />
                  {t.inspector.mirrorV}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-600 dark:text-slate-300">
                  {t.inspector.visualScale}
                </span>
                <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  {Math.round(node.scale * 100)} %
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.05}
                value={node.scale}
                onPointerDown={() => pushHistory()}
                onChange={(e) => updateNode(node.id, { scale: Number(e.target.value) }, false)}
                className="h-1.5 w-full cursor-pointer accent-sky-600"
              />
            </div>

            <div className="grid grid-cols-4 gap-1 pt-1">
              <button
                type="button"
                onClick={() => reorderSelected('front')}
                title={t.inspector.bringFront}
                className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-[10px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ArrowUpToLine className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => reorderSelected('back')}
                title={t.inspector.sendBack}
                className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-[10px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ArrowDownToLine className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={duplicateSelected}
                title={t.canvas.duplicateTip}
                className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-[10px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={deleteSelected}
                title={t.canvas.deleteTip}
                className="flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50/70 py-1.5 text-[10px] font-medium text-red-600 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  // Connection Inspector
  if (selectedConnectionIds.length === 1) {
    const conn = connections.find((c) => c.id === selectedConnectionIds[0]);
    if (!conn) return null;

    return (
      <aside className="fixed bottom-16 right-3 top-16 z-20 flex w-76 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-lg backdrop-blur dark:border-slate-700/90 dark:bg-slate-900/95 dark:text-slate-100">
        {renderHeaderTabs()}
        <div className="border-b border-slate-100 px-3.5 py-2 dark:border-slate-800">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            {t.inspector.connectionHeader}
          </p>
          <h2 className="text-xs font-bold text-slate-900 dark:text-white">
            {t.inspector.hoseOrPipe}
          </h2>
        </div>
        <div className="flex-1 space-y-3.5 overflow-y-auto p-3.5">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              {t.inspector.fluidType}
            </label>
            <div className="grid grid-cols-1 gap-1">
              {FLUID_KEYS.map((fk) => (
                <button
                  key={fk}
                  type="button"
                  onClick={() => updateConnection(conn.id, { fluid: fk })}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                    conn.fluid === fk
                      ? 'border-sky-500 bg-sky-50 font-semibold text-sky-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: t.fluids[fk].color }}
                  />
                  {t.fluids[fk].label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              {t.inspector.routeStyle}
            </label>
            <select
              value={conn.routeStyle}
              onChange={(e) =>
                updateConnection(conn.id, { routeStyle: e.target.value as RouteStyle })
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="bezier">{t.inspector.routeBezier}</option>
              <option value="orthogonal">{t.inspector.routeOrtho}</option>
              <option value="straight">{t.inspector.routeStraight}</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              {t.inspector.flowDir}
            </label>
            <select
              value={conn.flowDirection}
              onChange={(e) =>
                updateConnection(conn.id, {
                  flowDirection: e.target.value as typeof conn.flowDirection,
                })
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="forward">{t.inspector.flowForward}</option>
              <option value="reverse">{t.inspector.flowReverse}</option>
              <option value="bidirectional">{t.inspector.flowBi}</option>
              <option value="none">{t.inspector.flowNone}</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              {t.inspector.lineLabel}
            </label>
            <input
              type="text"
              value={conn.label ?? ''}
              placeholder={t.inspector.lineLabelPlaceholder}
              onChange={(e) => updateConnection(conn.id, { label: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5">
            <span className="text-[11px] font-medium text-slate-700">
              {t.inspector.animatedFlow}
            </span>
            <input
              type="checkbox"
              checked={conn.animated !== false}
              onChange={(e) => updateConnection(conn.id, { animated: e.target.checked })}
              className="accent-sky-600"
            />
          </label>

          <button
            type="button"
            onClick={deleteSelected}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t.inspector.deleteConnection}
          </button>
        </div>
      </aside>
    );
  }

  // Single Annotation Inspector
  if (selectedAnnotationIds.length === 1 && selectedNodeIds.length === 0) {
    const ann = annotations.find((a) => a.id === selectedAnnotationIds[0]);
    if (!ann) return null;

    return (
      <aside className="fixed bottom-16 right-3 top-16 z-20 flex w-76 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-lg backdrop-blur dark:border-slate-700/90 dark:bg-slate-900/95 dark:text-slate-100">
        {renderHeaderTabs()}
        <div className="border-b border-slate-100 px-3.5 py-2 dark:border-slate-800">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            {t.inspector.annotationHeader}
          </p>
          <h2 className="text-xs font-bold capitalize text-slate-900 dark:text-white">
            {ann.kind}
          </h2>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
          {(ann.kind === 'text' || ann.kind === 'zone' || ann.kind === 'rect') && (
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {t.inspector.text}
              </label>
              <textarea
                rows={3}
                value={ann.text ?? ''}
                onChange={(e) => updateAnnotation(ann.id, { text: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-sky-400 focus:outline-none"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {t.inspector.strokeColor}
              </label>
              <input
                type="color"
                value={ann.strokeColor.startsWith('#') ? ann.strokeColor : '#0f172a'}
                onChange={(e) => updateAnnotation(ann.id, { strokeColor: e.target.value })}
                className="h-7 w-full cursor-pointer rounded border border-slate-200"
              />
            </div>
            {(ann.kind === 'rect' || ann.kind === 'ellipse' || ann.kind === 'zone') && (
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {t.inspector.fillColor}
                </label>
                <select
                  value={ann.fillColor}
                  onChange={(e) => updateAnnotation(ann.id, { fillColor: e.target.value })}
                  className="h-7 w-full rounded border border-slate-200 bg-white px-1.5 text-[11px] text-slate-800"
                >
                  <option value="transparent">{t.inspector.fillTransparent}</option>
                  <option value="rgba(14, 165, 233, 0.08)">{t.inspector.fillSky}</option>
                  <option value="rgba(20, 184, 166, 0.08)">{t.inspector.fillTeal}</option>
                  <option value="rgba(245, 158, 11, 0.10)">{t.inspector.fillAmber}</option>
                  <option value="rgba(139, 92, 246, 0.08)">{t.inspector.fillViolet}</option>
                  <option value="#ffffff">{t.inspector.fillWhite}</option>
                </select>
              </div>
            )}
          </div>

          {ann.kind === 'text' && (
            <div className="space-y-1">
              <div className="flex justify-between">
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {t.inspector.fontSize}
                </label>
                <span className="font-mono text-[11px]">{ann.fontSize ?? 14} px</span>
              </div>
              <input
                type="range"
                min={10}
                max={32}
                value={ann.fontSize ?? 14}
                onPointerDown={() => pushHistory()}
                onChange={(e) =>
                  updateAnnotation(ann.id, { fontSize: Number(e.target.value) }, false)
                }
                className="w-full accent-sky-600"
              />
            </div>
          )}

          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5">
            <span className="text-[11px] font-medium text-slate-700">
              {t.inspector.dashedStroke}
            </span>
            <input
              type="checkbox"
              checked={Boolean(ann.dashed)}
              onChange={(e) => updateAnnotation(ann.id, { dashed: e.target.checked })}
              className="accent-sky-600"
            />
          </label>

          <button
            type="button"
            onClick={deleteSelected}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t.inspector.deleteAnnotation}
          </button>
        </div>
      </aside>
    );
  }

  // Multi-selection Panel
  return (
    <aside className="fixed right-3 top-16 z-20 flex w-76 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-lg backdrop-blur dark:border-slate-700/90 dark:bg-slate-900/95 dark:text-slate-100">
      {renderHeaderTabs()}
      <div className="p-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
          {t.inspector.multiSelection}
        </p>
        <h2 className="text-xs font-bold text-slate-900 dark:text-white">
          {totalSelected} {t.inspector.selectedCount}
        </h2>
        <div className="mt-3 space-y-2">
          {selectedNodeIds.length > 0 && (
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => flipSelectedX(boundsLookup)}
                title={t.canvas.mirrorGroupH}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                {t.inspector.mirrorH}
              </button>
              <button
                type="button"
                onClick={() => flipSelectedY(boundsLookup)}
                title={t.canvas.mirrorGroupV}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <FlipVertical2 className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                {t.inspector.mirrorV}
              </button>
            </div>
          )}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={groupSelected}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Group className="h-3.5 w-3.5" />
              {t.actions.group}
            </button>
            <button
              type="button"
              onClick={ungroupSelected}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Ungroup className="h-3.5 w-3.5" />
              {t.actions.ungroup}
            </button>
          </div>
          <button
            type="button"
            onClick={onSaveSelectionAsCustom}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-600 py-2 text-xs font-semibold text-white hover:bg-teal-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t.actions.saveAsCustom}
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={duplicateSelected}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Copy className="h-3.5 w-3.5" />
              {t.actions.duplicate}
            </button>
            <button
              type="button"
              onClick={deleteSelected}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t.actions.delete}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
