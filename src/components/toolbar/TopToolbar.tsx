import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  BoxSelect,
  CheckCircle2,
  Circle,
  ClipboardList,
  Download,
  FlaskConical,
  FolderKanban,
  GitCommitHorizontal,
  GraduationCap,
  Hand,
  LayoutTemplate,
  Minus,
  Moon,
  MousePointer2,
  PanelLeft,
  Redo2,
  Share2,
  Square,
  Sun,
  Type,
  Undo2,
} from 'lucide-react';
import { useI18n } from '../../i18n';
import { useCanvasStore } from '../../store/useCanvasStore';
import type { ToolMode, ValidationIssue } from '../../types/scene';

interface TopToolbarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  validationOpen: boolean;
  onToggleValidation: () => void;
  issues: ValidationIssue[];
  onOpenProjects: () => void;
  onOpenTemplates: () => void;
  onOpenAssessment: () => void;
  onQuickShare: () => void;
  onOpenBom: () => void;
  onOpenExport: () => void;
}

const TOOL_ICONS: {
  mode: ToolMode;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { mode: 'select', icon: MousePointer2 },
  { mode: 'pan', icon: Hand },
  { mode: 'connect', icon: GitCommitHorizontal },
  { mode: 'text', icon: Type },
  { mode: 'arrow', icon: ArrowUpRight },
  { mode: 'line', icon: Minus },
  { mode: 'rect', icon: Square },
  { mode: 'ellipse', icon: Circle },
  { mode: 'zone', icon: BoxSelect },
];

export const TopToolbar: React.FC<TopToolbarProps> = ({
  sidebarOpen,
  onToggleSidebar,
  validationOpen,
  onToggleValidation,
  issues,
  onOpenProjects,
  onOpenTemplates,
  onOpenAssessment,
  onQuickShare,
  onOpenBom,
  onOpenExport,
}) => {
  const { locale, t } = useI18n();
  const projectName = useCanvasStore((s) => s.projectName);
  const setProjectName = useCanvasStore((s) => s.setProjectName);
  const projectCount = useCanvasStore((s) => s.projects.length);
  const tool = useCanvasStore((s) => s.tool);
  const setTool = useCanvasStore((s) => s.setTool);
  const theme = useCanvasStore((s) => s.theme);
  const toggleTheme = useCanvasStore((s) => s.toggleTheme);
  const toggleLocale = useCanvasStore((s) => s.toggleLocale);
  const pastLen = useCanvasStore((s) => s.past.length);
  const futureLen = useCanvasStore((s) => s.future.length);
  const undo = useCanvasStore((s) => s.undo);
  const redo = useCanvasStore((s) => s.redo);

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warnCount = issues.filter((i) => i.severity === 'warning').length;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-30 flex items-center justify-between gap-2 px-3">
      {/* Top-Left Brand + Sidebar toggle + Projects + Project title */}
      <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/95 px-2 py-1.5 shadow-sm backdrop-blur dark:border-slate-700/90 dark:bg-slate-900/95">
        <button
          type="button"
          onClick={onToggleSidebar}
          title={sidebarOpen ? t.toolbar.hideCatalog : t.toolbar.showCatalog}
          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
            sidebarOpen
              ? 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1.5 pl-0.5 pr-1">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-teal-500 text-white shadow-xs">
            <FlaskConical className="h-4 w-4" />
          </div>
          <span className="hidden text-sm font-bold tracking-tight text-slate-900 xl:inline dark:text-white">
            LabSiHub
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenProjects}
          title={t.toolbar.projectsTip}
          className="flex h-8 items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-50/70 px-2 text-xs font-semibold text-slate-700 transition hover:border-sky-400 hover:bg-sky-50 hover:text-sky-800 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-sky-300"
        >
          <FolderKanban className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
          <span className="hidden lg:inline">{t.toolbar.projectsLabel}</span>
          <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold leading-none text-slate-600 dark:bg-slate-700 dark:text-slate-300">
            {projectCount}
          </span>
        </button>

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-700" />

        <input
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          aria-label={t.toolbar.projectNameAria}
          className="w-24 rounded-md border border-transparent bg-transparent px-1.5 py-1 text-xs font-medium text-slate-700 transition hover:border-slate-200 focus:border-sky-400 focus:bg-white focus:outline-none sm:w-36 dark:text-slate-200 dark:hover:border-slate-700 dark:focus:bg-slate-800"
        />
      </div>

      {/* Top-Center Excalidraw-inspired Floating Tool Strip */}
      <div className="pointer-events-auto flex items-center gap-0.5 rounded-xl border border-slate-200/90 bg-white/95 p-1 shadow-md backdrop-blur dark:border-slate-700/90 dark:bg-slate-900/95">
        {TOOL_ICONS.map(({ mode, icon: Icon }) => {
          const active = tool === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => setTool(mode)}
              title={t.tools[mode]}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all ${
                active
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
            </button>
          );
        })}

        <div className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" />

        <button
          type="button"
          onClick={undo}
          disabled={pastLen === 0}
          title={`${t.actions.undo} (Ctrl+Z)`}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-35 disabled:hover:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={futureLen === 0}
          title={`${t.actions.redo} (Ctrl+Y)`}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-35 disabled:hover:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Redo2 className="h-4 w-4" />
        </button>
      </div>

      {/* Top-Right Actions: Locale, Theme, Templates, Validation, Assessment, BOM, Share, Export */}
      <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/95 p-1.5 shadow-sm backdrop-blur dark:border-slate-700/90 dark:bg-slate-900/95">
        <button
          type="button"
          onClick={toggleLocale}
          title={t.toolbar.langTip}
          className="flex h-8 items-center rounded-lg border border-slate-200 bg-slate-50 px-2 font-mono text-[11px] font-bold text-slate-700 transition hover:border-sky-400 hover:text-sky-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-sky-300"
        >
          <span className={locale === 'es' ? 'text-sky-600 dark:text-sky-400' : 'opacity-45'}>ES</span>
          <span className="mx-0.5 opacity-35">/</span>
          <span className={locale === 'en' ? 'text-sky-600 dark:text-sky-400' : 'opacity-45'}>EN</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? t.toolbar.switchLight : t.toolbar.switchDark}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-amber-300 dark:hover:bg-slate-800"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onOpenTemplates}
          title={t.toolbar.templatesTip}
          className="flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <LayoutTemplate className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
          <span className="hidden 2xl:inline">{t.actions.templates}</span>
        </button>

        <button
          type="button"
          onClick={onToggleValidation}
          title={t.toolbar.validateTip}
          className={`flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium transition ${
            validationOpen
              ? 'bg-slate-900 text-white dark:bg-sky-600'
              : errorCount > 0
                ? 'bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950/70 dark:text-red-300 dark:hover:bg-red-950'
                : warnCount > 0
                  ? 'bg-amber-50 text-amber-800 hover:bg-amber-100 dark:bg-amber-950/70 dark:text-amber-300 dark:hover:bg-amber-950'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300'
          }`}
        >
          {errorCount > 0 ? (
            <AlertCircle className="h-3.5 w-3.5" />
          ) : warnCount > 0 ? (
            <AlertTriangle className="h-3.5 w-3.5" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5" />
          )}
          <span className="hidden xl:inline">{t.toolbar.validateLabel}</span>
          {issues.length > 0 && (
            <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] font-bold leading-none dark:bg-white/15">
              {issues.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenAssessment}
          title={t.toolbar.assessmentTip}
          className="flex h-8 items-center gap-1 rounded-lg bg-violet-50 px-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 dark:bg-violet-950/70 dark:text-violet-300 dark:hover:bg-violet-900/70"
        >
          <GraduationCap className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">{t.toolbar.assessmentLabel}</span>
        </button>

        <button
          type="button"
          onClick={onOpenBom}
          title={t.toolbar.bomTip}
          className="flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ClipboardList className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          <span className="hidden 2xl:inline">{t.actions.bom}</span>
        </button>

        <button
          type="button"
          onClick={onQuickShare}
          title={t.toolbar.shareTip}
          className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700 transition hover:border-sky-400 hover:bg-sky-50 hover:text-sky-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500"
        >
          <Share2 className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
          <span className="hidden xl:inline">{t.toolbar.shareLabel}</span>
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          title={t.toolbar.exportTip}
          className="flex h-8 items-center gap-1.5 rounded-lg bg-sky-600 px-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-sky-700"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.actions.export}</span>
        </button>
      </div>
    </header>
  );
};
