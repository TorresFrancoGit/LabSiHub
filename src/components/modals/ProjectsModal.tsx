import React, { useState } from 'react';
import {
  Check,
  Copy,
  Database,
  FolderKanban,
  FolderOpen,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useI18n } from '../../i18n';
import { useCanvasStore } from '../../store/useCanvasStore';

interface ProjectsModalProps {
  open: boolean;
  onClose: () => void;
  onProjectOpened?: () => void;
}

export const ProjectsModal: React.FC<ProjectsModalProps> = ({
  open,
  onClose,
  onProjectOpened,
}) => {
  const { locale, t } = useI18n();
  const projects = useCanvasStore((s) => s.projects);
  const activeProjectId = useCanvasStore((s) => s.activeProjectId);
  const isViewingShared = useCanvasStore((s) => s.isViewingShared);
  const customCount = useCanvasStore((s) => s.customEquipment.length);
  const migratedFromLegacy = useCanvasStore((s) => s.migratedFromLegacy);

  const createNewProject = useCanvasStore((s) => s.createNewProject);
  const openProject = useCanvasStore((s) => s.openProject);
  const duplicateProject = useCanvasStore((s) => s.duplicateProject);
  const renameProject = useCanvasStore((s) => s.renameProject);
  const deleteProject = useCanvasStore((s) => s.deleteProject);

  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  if (!open) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createNewProject(newName.trim() || undefined);
    setNewName('');
    onProjectOpened?.();
    onClose();
  };

  const handleOpen = (id: string) => {
    openProject(id);
    onProjectOpened?.();
    onClose();
  };

  const startRename = (id: string, currentName: string) => {
    setEditingId(id);
    setEditingName(currentName);
  };

  const commitRename = (id: string) => {
    if (editingName.trim()) {
      renameProject(id, editingName.trim());
    }
    setEditingId(null);
  };

  const formatUpdated = (iso: string) => {
    try {
      return new Date(iso).toLocaleString(locale === 'en' ? 'en-US' : 'es-AR', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs">
      <div className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-400">
              <FolderKanban className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t.projectsModal.title} ({projects.length})
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                  <Database className="h-2.5 w-2.5" />
                  {t.projectsModal.storageBadge}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.projectsModal.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Create new project bar */}
        <form
          onSubmit={handleCreate}
          className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/50"
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t.projectsModal.newProjectPlaceholder}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-400 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-sky-700"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.projectsModal.createBtn}
          </button>
        </form>

        {/* Project list */}
        <div className="flex-1 space-y-2 overflow-y-auto p-5">
          {migratedFromLegacy && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2 text-[11px] font-medium text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
              {t.projectsModal.migratedNotice}
            </div>
          )}

          {projects.map((proj) => {
            const isActive = proj.id === activeProjectId && !isViewingShared;
            const isEditing = editingId === proj.id;

            return (
              <div
                key={proj.id}
                className={`flex flex-col justify-between gap-2.5 rounded-xl border p-3.5 transition sm:flex-row sm:items-center ${
                  isActive
                    ? 'border-sky-400 bg-sky-50/40 dark:border-sky-500/80 dark:bg-sky-950/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-slate-600'
                }`}
              >
                <div className="min-w-0 flex-1">
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        autoFocus
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitRename(proj.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        className="w-full max-w-xs rounded-lg border border-sky-400 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:outline-none dark:bg-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => commitRename(proj.id)}
                        className="rounded-lg bg-sky-600 p-1.5 text-white hover:bg-sky-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpen(proj.id)}
                        className="truncate text-left text-xs font-bold text-slate-900 hover:text-sky-700 dark:text-white dark:hover:text-sky-300"
                      >
                        {proj.name}
                      </button>
                      {isActive && (
                        <span className="shrink-0 rounded-full bg-sky-600 px-2 py-0.5 text-[9.5px] font-bold text-white">
                          {t.projectsModal.activeBadge}
                        </span>
                      )}
                    </div>
                  )}
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {proj.scene.nodes.length} {t.projectsModal.equipmentWord} ·{' '}
                    {proj.scene.connections.length} {t.projectsModal.connectionsWord} ·{' '}
                    {t.projectsModal.updatedLabel}: {formatUpdated(proj.updatedAt)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => handleOpen(proj.id)}
                      className="flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-sky-700"
                    >
                      <FolderOpen className="h-3 w-3" />
                      {t.projectsModal.open}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => startRename(proj.id, proj.name)}
                    title={t.projectsModal.rename}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateProject(proj.id)}
                    title={t.projectsModal.duplicate}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(t.projectsModal.deleteConfirm(proj.name))) {
                        deleteProject(proj.id);
                      }
                    }}
                    title={t.projectsModal.delete}
                    className="rounded-lg border border-red-200 bg-red-50/70 p-1.5 text-red-600 hover:bg-red-100 dark:border-red-900/70 dark:bg-red-950/50 dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
          <span>{t.projectsModal.customCountBadge(customCount)}</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {t.actions.close}
          </button>
        </div>
      </div>
    </div>
  );
};
