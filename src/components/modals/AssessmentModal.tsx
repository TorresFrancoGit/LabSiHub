import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  GraduationCap,
  Info,
  Printer,
  Wrench,
  X,
} from 'lucide-react';
import { getCatalogDef } from '../../catalog/registry';
import {
  buildAssessmentReportHtml,
  evaluateSceneAssessment,
} from '../../engine/assessment';
import {
  buildBom,
  buildStandaloneSvgString,
  triggerFileDownload,
} from '../../engine/exporter';
import { getSceneBounds } from '../../engine/geometry';
import { useI18n } from '../../i18n';
import { useCanvasStore } from '../../store/useCanvasStore';
import type { ValidationIssue } from '../../types/scene';

interface AssessmentModalProps {
  open: boolean;
  onClose: () => void;
  svgRef: React.RefObject<SVGSVGElement | null>;
  issues: ValidationIssue[];
  onFocusIssue: (issue: ValidationIssue) => void;
  onLoadDidacticChallenge: () => void;
}

export const AssessmentModal: React.FC<AssessmentModalProps> = ({
  open,
  onClose,
  svgRef,
  issues,
  onFocusIssue,
  onLoadDidacticChallenge,
}) => {
  const { locale, t } = useI18n();
  const projectName = useCanvasStore((s) => s.projectName);
  const nodes = useCanvasStore((s) => s.nodes);
  const connections = useCanvasStore((s) => s.connections);
  const annotations = useCanvasStore((s) => s.annotations);
  const customEquipment = useCanvasStore((s) => s.customEquipment);
  const sharedCustomEquipment = useCanvasStore((s) => s.sharedCustomEquipment);

  const [studentName, setStudentName] = useState('');
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [commission, setCommission] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const allCustomMap = useMemo(
    () =>
      Object.fromEntries(
        [...customEquipment, ...sharedCustomEquipment].map((c) => [c.id, c]),
      ),
    [customEquipment, sharedCustomEquipment],
  );

  const assessment = useMemo(
    () => evaluateSceneAssessment(nodes, connections, issues, locale),
    [nodes, connections, issues, locale],
  );

  const bomItems = useMemo(
    () => buildBom(nodes, getCatalogDef, allCustomMap, locale),
    [nodes, allCustomMap, locale],
  );

  if (!open) return null;

  const generateReportHtml = (): string => {
    let svgString = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60"><text x="100" y="34" text-anchor="middle" font-size="12" fill="#64748b">Empty</text></svg>';
    const svgEl = svgRef.current;
    if (svgEl) {
      const bounds = getSceneBounds(
        nodes,
        annotations,
        getCatalogDef,
        allCustomMap,
        connections,
      );
      if (bounds) {
        svgString = buildStandaloneSvgString(svgEl, bounds, {
          background: 'white',
          includeGrid: false,
          padding: 40,
        }).svgString;
      }
    }

    return buildAssessmentReportHtml({
      meta: {
        studentName: studentName.trim(),
        assignmentTitle: assignmentTitle.trim() || projectName,
        commission: commission.trim(),
        projectName,
      },
      assessment,
      svgString,
      bomItems,
      locale,
    });
  };

  const safeSlug =
    (assignmentTitle.trim() || projectName || 'informe-labsihub')
      .toLowerCase()
      .replace(/[^a-z0-9áéíóúñ_-]+/gi, '-')
      .replace(/^-|-$/g, '') || 'informe-labsihub';

  const handleDownloadHtml = () => {
    const html = generateReportHtml();
    triggerFileDownload(
      new Blob([html], { type: 'text/html;charset=utf-8' }),
      `${safeSlug}-evaluacion.html`,
    );
    setStatusMsg(t.assessmentModal.downloadedMsg);
  };

  const handlePrintPdf = () => {
    const html = generateReportHtml();
    const win = window.open('', '_blank', 'width=980,height=780');
    if (!win) {
      handleDownloadHtml();
      setStatusMsg(t.assessmentModal.popupBlockedMsg);
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => {
      try {
        win.print();
      } catch {
        // Ignore if user closed print window
      }
    }, 300);
  };

  const scoreAccent =
    assessment.grade === 'excellent'
      ? 'border-emerald-300 bg-emerald-50/70 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
      : assessment.grade === 'good'
        ? 'border-amber-300 bg-amber-50/70 text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
        : assessment.grade === 'incomplete'
          ? 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300'
          : 'border-red-300 bg-red-50/70 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {t.assessmentModal.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.assessmentModal.subtitle}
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

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Score Hero */}
          <div
            className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center ${scoreAccent}`}
          >
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider opacity-85">
                {assessment.statusLabel}
              </p>
              <p className="text-xs leading-relaxed opacity-90">{assessment.summary}</p>
              {!assessment.isEmpty && (
                <p className="text-[11px] font-medium opacity-80">
                  {assessment.errorCount} {t.assessmentModal.errorsWord} ·{' '}
                  {assessment.warningCount} {t.assessmentModal.warningsWord} ·{' '}
                  {assessment.infoCount} {t.assessmentModal.tipsWord}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-baseline gap-1 self-start rounded-xl bg-white/85 px-4 py-2.5 shadow-xs sm:self-center dark:bg-slate-900/80">
              <span className="font-mono text-3xl font-extrabold leading-none">
                {assessment.totalScore}
              </span>
              <span className="font-mono text-xs font-semibold opacity-70">/100</span>
            </div>
          </div>

          {assessment.isEmpty && (
            <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-dashed border-amber-300 bg-amber-50/60 p-4 sm:flex-row dark:border-amber-800 dark:bg-amber-950/40">
              <p className="text-xs text-amber-900 dark:text-amber-200">
                {t.assessmentModal.emptyHint}
              </p>
              <button
                type="button"
                onClick={() => {
                  onLoadDidacticChallenge();
                  onClose();
                }}
                className="shrink-0 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
              >
                {t.assessmentModal.loadChallenge}
              </button>
            </div>
          )}

          {/* 4 Criteria Breakdown */}
          <div>
            <p className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-100">
              {t.assessmentModal.criteriaTitle}
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {assessment.criteria.map((c) => {
                const pct = Math.round((c.score / c.maxScore) * 100);
                const barClass =
                  assessment.isEmpty
                    ? 'bg-slate-300 dark:bg-slate-600'
                    : pct >= 85
                      ? 'bg-emerald-500'
                      : pct >= 60
                        ? 'bg-amber-500'
                        : 'bg-red-500';
                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/60"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {c.label}
                      </span>
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                        {c.score}/{c.maxScore}
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <div
                        className={`h-full rounded-full transition-all ${barClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[10.5px] text-slate-500 dark:text-slate-400">
                      {c.errorCount} {t.assessmentModal.errorsWord} · {c.warningCount}{' '}
                      {t.assessmentModal.warningsWord} · {c.infoCount} {t.assessmentModal.tipsWord}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Deliverable Metadata Fields */}
          <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 sm:grid-cols-3 dark:border-slate-700 dark:bg-slate-800/40">
            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {t.assessmentModal.studentName}
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder={t.assessmentModal.studentPlaceholder}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-sky-400 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {t.assessmentModal.assignment}
              </label>
              <input
                type="text"
                value={assignmentTitle}
                onChange={(e) => setAssignmentTitle(e.target.value)}
                placeholder={t.assessmentModal.assignmentPlaceholder}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-sky-400 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {t.assessmentModal.commission}
              </label>
              <input
                type="text"
                value={commission}
                onChange={(e) => setCommission(e.target.value)}
                placeholder={t.assessmentModal.commissionPlaceholder}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-sky-400 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Observations list */}
          <div>
            <p className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-100">
              {t.assessmentModal.observationsTitle} ({issues.length})
            </p>
            {issues.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {t.assessmentModal.noObservations}
              </div>
            ) : (
              <div className="space-y-2">
                {issues.map((issue) => {
                  const Icon =
                    issue.severity === 'error'
                      ? AlertCircle
                      : issue.severity === 'warning'
                        ? AlertTriangle
                        : Info;
                  const boxCls =
                    issue.severity === 'error'
                      ? 'border-red-200 bg-red-50/70 dark:border-red-900 dark:bg-red-950/40'
                      : issue.severity === 'warning'
                        ? 'border-amber-200 bg-amber-50/70 dark:border-amber-900 dark:bg-amber-950/40'
                        : 'border-sky-200 bg-sky-50/70 dark:border-sky-900 dark:bg-sky-950/40';
                  const iconCls =
                    issue.severity === 'error'
                      ? 'text-red-600 dark:text-red-400'
                      : issue.severity === 'warning'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-sky-600 dark:text-sky-400';

                  return (
                    <div key={issue.id} className={`rounded-xl border p-3 text-xs ${boxCls}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconCls}`} />
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">
                              {issue.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-700 dark:text-slate-300">
                              {issue.message}
                            </p>
                            {issue.tip && (
                              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                                <strong>{t.inspector.suggestion}</strong>
                                {issue.tip}
                              </p>
                            )}
                          </div>
                        </div>
                        {(issue.nodeIds.length > 0 || issue.connectionIds.length > 0) && (
                          <button
                            type="button"
                            onClick={() => {
                              onFocusIssue(issue);
                              onClose();
                            }}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2 py-1 text-[10.5px] font-semibold text-sky-700 ring-1 ring-slate-200 hover:bg-sky-50 dark:bg-slate-800 dark:text-sky-300 dark:ring-slate-700"
                          >
                            <Wrench className="h-3 w-3" />
                            {t.assessmentModal.locateOnCanvas}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {statusMsg && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              {statusMsg}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {t.actions.close}
          </button>
          <button
            type="button"
            disabled={assessment.isEmpty}
            onClick={handleDownloadHtml}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <Download className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            {t.assessmentModal.downloadHtml}
          </button>
          <button
            type="button"
            disabled={assessment.isEmpty}
            onClick={handlePrintPdf}
            className="flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-violet-700 disabled:opacity-45"
          >
            <Printer className="h-3.5 w-3.5" />
            {t.assessmentModal.printPdf}
          </button>
        </div>
      </div>
    </div>
  );
};
