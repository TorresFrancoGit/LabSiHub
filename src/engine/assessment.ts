import type {
  Connection,
  EquipmentNode,
  Locale,
  ValidationIssue,
} from '../types/scene';
import type { BomItem } from './exporter';

export type AssessmentCriterionId = 'joints' | 'safety' | 'orientation' | 'flow';

export interface AssessmentCriterion {
  id: AssessmentCriterionId;
  label: string;
  maxScore: number;
  score: number;
  errorCount: number;
  warningCount: number;
  infoCount: number;
  issues: ValidationIssue[];
}

export type AssessmentGrade = 'excellent' | 'good' | 'needs-review' | 'incomplete';

export interface AssessmentResult {
  totalScore: number;
  maxScore: 100;
  grade: AssessmentGrade;
  statusLabel: string;
  summary: string;
  isEmpty: boolean;
  nodeCount: number;
  connectionCount: number;
  errorCount: number;
  warningCount: number;
  infoCount: number;
  criteria: AssessmentCriterion[];
}

export interface AssessmentMeta {
  studentName: string;
  assignmentTitle: string;
  commission: string;
  projectName: string;
  dateIso?: string;
}

const CRITERION_MAX = 25;
const ERROR_PENALTY = 15;
const WARNING_PENALTY = 8;
const INFO_PENALTY = 2;

const CRITERION_BY_CODE: Record<string, AssessmentCriterionId> = {
  // Joints & physical mates
  JOINT_SIZE_MISMATCH: 'joints',
  JOINT_STANDARD_MISMATCH: 'joints',
  SAME_GENDER_JOINT: 'joints',
  JOINT_ANGLE_MISMATCH: 'joints',
  INCOMPATIBLE_PORT: 'joints',

  // Thermal, pressure & vacuum safety
  CLOSED_HEATED_SYSTEM: 'safety',
  HEATED_OPEN_NECK: 'safety',
  GAS_CYLINDER_NO_REGULATOR: 'safety',
  ADDITION_FUNNEL_VACUUM_LOCK: 'safety',
  VACUUM_NO_COLD_TRAP: 'safety',

  // Orientation & gravity physics
  VESSEL_INVERTED_SPILL: 'orientation',
  CONDENSER_SLOPE_REVERSED: 'orientation',

  // Fluid flow & counter-current cooling
  CONDENSER_COUNTERCURRENT: 'flow',
  CONDENSER_NO_COOLANT: 'flow',
  UNCONNECTED_LINE: 'flow',
  BLOCKED_PUMP_FLOW: 'flow',
};

const CRITERION_LABELS: Record<Locale, Record<AssessmentCriterionId, string>> = {
  es: {
    joints: 'Acoples y esmerilados',
    safety: 'Seguridad térmica y vacío',
    orientation: 'Orientación y gravedad',
    flow: 'Flujo y contracorriente',
  },
  en: {
    joints: 'Joints & physical mates',
    safety: 'Thermal & vacuum safety',
    orientation: 'Orientation & gravity',
    flow: 'Flow & counter-current',
  },
};

export function classifyIssueCriterion(code: string): AssessmentCriterionId {
  return CRITERION_BY_CODE[code] ?? 'flow';
}

/**
 * Evaluates the current laboratory setup using `validateScene` issues
 * and computes an automatic 0–100 score broken down across 4 engineering criteria.
 */
export function evaluateSceneAssessment(
  nodes: EquipmentNode[],
  connections: Connection[],
  issues: ValidationIssue[],
  locale: Locale = 'es',
): AssessmentResult {
  const order: AssessmentCriterionId[] = ['joints', 'safety', 'orientation', 'flow'];
  const labels = CRITERION_LABELS[locale];

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;
  const infoCount = issues.filter((i) => i.severity === 'info').length;

  if (nodes.length === 0) {
    return {
      totalScore: 0,
      maxScore: 100,
      grade: 'incomplete',
      statusLabel: locale === 'en' ? 'Empty setup' : 'Montaje vacío',
      summary:
        locale === 'en'
          ? 'Add equipment or load a template to evaluate the setup.'
          : 'Agregá equipos o cargá una plantilla para evaluar el montaje.',
      isEmpty: true,
      nodeCount: 0,
      connectionCount: connections.length,
      errorCount: 0,
      warningCount: 0,
      infoCount: 0,
      criteria: order.map((id) => ({
        id,
        label: labels[id],
        maxScore: CRITERION_MAX,
        score: 0,
        errorCount: 0,
        warningCount: 0,
        infoCount: 0,
        issues: [],
      })),
    };
  }

  const buckets: Record<AssessmentCriterionId, ValidationIssue[]> = {
    joints: [],
    safety: [],
    orientation: [],
    flow: [],
  };

  for (const issue of issues) {
    const cid = classifyIssueCriterion(issue.code);
    buckets[cid].push(issue);
  }

  const criteria: AssessmentCriterion[] = order.map((id) => {
    const list = buckets[id];
    const errs = list.filter((i) => i.severity === 'error').length;
    const warns = list.filter((i) => i.severity === 'warning').length;
    const infos = list.filter((i) => i.severity === 'info').length;
    const penalty = errs * ERROR_PENALTY + warns * WARNING_PENALTY + infos * INFO_PENALTY;
    const score = Math.max(0, CRITERION_MAX - penalty);
    return {
      id,
      label: labels[id],
      maxScore: CRITERION_MAX,
      score,
      errorCount: errs,
      warningCount: warns,
      infoCount: infos,
      issues: list,
    };
  });

  const totalScore = criteria.reduce((sum, c) => sum + c.score, 0);

  let grade: AssessmentGrade;
  let statusLabel: string;
  let summary: string;

  if (totalScore >= 90 && errorCount === 0) {
    grade = 'excellent';
    statusLabel = locale === 'en' ? 'Passed — Excellent' : 'Aprobado — Excelente';
    summary =
      locale === 'en'
        ? 'All physical joints, safety rules, orientation, and flows meet laboratory standards.'
        : 'El montaje cumple con los estándares de acoples, seguridad, orientación y flujos.';
  } else if (totalScore >= 70 && errorCount === 0) {
    grade = 'good';
    statusLabel = locale === 'en' ? 'Passed with observations' : 'Aprobado con observaciones';
    summary =
      locale === 'en'
        ? 'No critical errors were detected, though minor technical warnings should be reviewed.'
        : 'Sin errores críticos, aunque conviene revisar las advertencias técnicas señaladas.';
  } else {
    grade = 'needs-review';
    statusLabel = locale === 'en' ? 'Needs corrections' : 'Requiere correcciones';
    summary =
      locale === 'en'
        ? 'Critical setup or safety issues were detected. Fix highlighted items before lab execution.'
        : 'Se detectaron errores o desvíos relevantes. Corregí los puntos señalados antes de operar.';
  }

  return {
    totalScore,
    maxScore: 100,
    grade,
    statusLabel,
    summary,
    isEmpty: false,
    nodeCount: nodes.length,
    connectionCount: connections.length,
    errorCount,
    warningCount,
    infoCount,
    criteria,
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface BuildReportOptions {
  meta: AssessmentMeta;
  assessment: AssessmentResult;
  svgString: string;
  bomItems: BomItem[];
  locale?: Locale;
}

/**
 * Generates a self-contained, print-ready HTML deliverable report with embedded SVG diagram,
 * score breakdown, Bill of Materials (BOM), and detailed technical observations.
 */
export function buildAssessmentReportHtml({
  meta,
  assessment,
  svgString,
  bomItems,
  locale = 'es',
}: BuildReportOptions): string {
  const isEn = locale === 'en';
  const dateObj = meta.dateIso ? new Date(meta.dateIso) : new Date();
  const formattedDate = dateObj.toLocaleString(isEn ? 'en-US' : 'es-AR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  // Strip XML declaration so SVG embeds cleanly inside HTML5
  const inlineSvg = svgString.replace(/^<\?xml[^>]*\?>\s*/i, '');

  const scoreColor =
    assessment.grade === 'excellent'
      ? '#059669'
      : assessment.grade === 'good'
        ? '#d97706'
        : '#dc2626';

  const allIssues = assessment.criteria.flatMap((c) => c.issues);
  const totalUnits = bomItems.reduce((acc, it) => acc + it.count, 0);

  const criteriaRows = assessment.criteria
    .map((c) => {
      const pct = Math.round((c.score / c.maxScore) * 100);
      const barColor = pct >= 85 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#ef4444';
      return `
        <div class="crit-card">
          <div class="crit-head">
            <span>${escapeHtml(c.label)}</span>
            <strong>${c.score} / ${c.maxScore}</strong>
          </div>
          <div class="bar-bg"><div class="bar-fill" style="width:${pct}%;background:${barColor}"></div></div>
          <div class="crit-meta">
            ${c.errorCount} ${isEn ? 'error(s)' : 'error(es)'} · ${c.warningCount} ${isEn ? 'warning(s)' : 'adv.'} · ${c.infoCount} ${isEn ? 'tip(s)' : 'tip(s)'}
          </div>
        </div>
      `;
    })
    .join('');

  const bomRows =
    bomItems.length === 0
      ? `<tr><td colspan="4" class="muted center">${isEn ? 'No equipment in diagram.' : 'Sin equipos en el diagrama.'}</td></tr>`
      : bomItems
          .map(
            (it) => `
        <tr>
          <td class="center mono"><strong>${it.count}×</strong></td>
          <td><strong>${escapeHtml(it.name)}</strong></td>
          <td class="muted">${escapeHtml(it.category)}</td>
          <td>${escapeHtml(it.detail)}</td>
        </tr>
      `,
          )
          .join('');

  const issuesHtml =
    allIssues.length === 0
      ? `<div class="ok-box">✓ ${
          isEn
            ? 'No technical errors or safety observations detected.'
            : 'No se detectaron errores ni observaciones técnicas en el montaje.'
        }</div>`
      : allIssues
          .map((iss) => {
            const cls =
              iss.severity === 'error'
                ? 'iss-error'
                : iss.severity === 'warning'
                  ? 'iss-warn'
                  : 'iss-info';
            const badge =
              iss.severity === 'error'
                ? isEn
                  ? 'ERROR'
                  : 'ERROR'
                : iss.severity === 'warning'
                  ? isEn
                    ? 'WARNING'
                    : 'ADVERTENCIA'
                  : isEn
                    ? 'TIP'
                    : 'RECOMENDACIÓN';
            return `
          <div class="iss-card ${cls}">
            <div class="iss-title"><span class="iss-badge">${badge}</span> ${escapeHtml(iss.title)}</div>
            <p>${escapeHtml(iss.message)}</p>
            ${iss.tip ? `<p class="iss-tip"><strong>${isEn ? 'Suggestion:' : 'Sugerencia:'}</strong> ${escapeHtml(iss.tip)}</p>` : ''}
          </div>
        `;
          })
          .join('');

  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(meta.assignmentTitle || meta.projectName || 'LabSiHub')} — ${isEn ? 'Lab Assessment Report' : 'Informe de Entrega'}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 28px;
      font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
      color: #0f172a;
      background: #f8fafc;
      line-height: 1.45;
    }
    .page {
      max-width: 900px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 28px 32px;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 16px;
      margin-bottom: 20px;
    }
    .brand { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #0284c7; }
    h1 { margin: 4px 0 6px; font-size: 20px; color: #0f172a; }
    .meta-grid { display: flex; flex-wrap: wrap; gap: 10px 20px; font-size: 12px; color: #475569; }
    .score-box {
      min-width: 132px;
      text-align: center;
      padding: 12px 16px;
      border-radius: 12px;
      border: 2px solid ${scoreColor};
      background: #f8fafc;
    }
    .score-num { font-size: 30px; font-weight: 800; color: ${scoreColor}; line-height: 1; }
    .score-sub { font-size: 11px; font-weight: 700; color: ${scoreColor}; margin-top: 4px; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; color: #334155; margin: 22px 0 10px; }
    .diagram-box {
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 14px;
      background: #ffffff;
      text-align: center;
      overflow: hidden;
    }
    .diagram-box svg { max-width: 100%; height: auto; max-height: 420px; }
    .crit-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .crit-card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 12px; background: #f8fafc; }
    .crit-head { display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 6px; }
    .bar-bg { height: 7px; border-radius: 99px; background: #e2e8f0; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 99px; }
    .crit-meta { font-size: 11px; color: #64748b; margin-top: 5px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; }
    th { background: #f1f5f9; color: #475569; text-align: left; padding: 8px 10px; font-size: 11px; text-transform: uppercase; }
    td { padding: 7px 10px; border-top: 1px solid #e2e8f0; }
    .center { text-align: center; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .muted { color: #64748b; }
    .ok-box { padding: 12px 14px; border-radius: 10px; background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; font-weight: 600; font-size: 12.5px; }
    .iss-card { border-radius: 10px; padding: 10px 12px; margin-bottom: 8px; font-size: 12px; border: 1px solid #e2e8f0; }
    .iss-error { background: #fef2f2; border-color: #fecaca; }
    .iss-warn { background: #fffbeb; border-color: #fde68a; }
    .iss-info { background: #f0f9ff; border-color: #bae6fd; }
    .iss-title { font-weight: 700; margin-bottom: 4px; }
    .iss-badge { display: inline-block; font-size: 9.5px; padding: 1px 6px; border-radius: 99px; background: rgba(15, 23, 42, 0.08); margin-right: 6px; }
    .iss-card p { margin: 3px 0; }
    .iss-tip { color: #334155; background: rgba(255,255,255,0.75); padding: 5px 8px; border-radius: 6px; margin-top: 6px !important; }
    .footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .page { box-shadow: none; border: none; padding: 10px 14px; }
      .crit-card, .iss-card, .diagram-box { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div>
        <div class="brand">LabSiHub · ${isEn ? 'Laboratory Setup Assessment Report' : 'Informe de Entrega y Evaluación'}</div>
        <h1>${escapeHtml(meta.assignmentTitle || meta.projectName || 'LabSiHub')}</h1>
        <div class="meta-grid">
          ${meta.studentName ? `<span><strong>${isEn ? 'Student:' : 'Alumno/a:'}</strong> ${escapeHtml(meta.studentName)}</span>` : ''}
          ${meta.commission ? `<span><strong>${isEn ? 'Section / Group:' : 'Comisión:'}</strong> ${escapeHtml(meta.commission)}</span>` : ''}
          <span><strong>${isEn ? 'Setup:' : 'Montaje:'}</strong> ${escapeHtml(meta.projectName)}</span>
          <span><strong>${isEn ? 'Date:' : 'Fecha:'}</strong> ${escapeHtml(formattedDate)}</span>
        </div>
      </div>
      <div class="score-box">
        <div class="score-num">${assessment.totalScore}<span style="font-size:14px;font-weight:600;color:#64748b">/100</span></div>
        <div class="score-sub">${escapeHtml(assessment.statusLabel)}</div>
      </div>
    </div>

    <h2>${isEn ? '1. Laboratory Setup Diagram' : '1. Esquema del Montaje'}</h2>
    <div class="diagram-box">${inlineSvg}</div>

    <h2>${isEn ? '2. Automated Evaluation Breakdown' : '2. Desglose de Evaluación Automática'}</h2>
    <div class="crit-grid">${criteriaRows}</div>

    <h2>${isEn ? `3. Technical Observations (${allIssues.length})` : `3. Observaciones Técnicas (${allIssues.length})`}</h2>
    ${issuesHtml}

    <h2>${isEn ? `4. Bill of Materials (${totalUnits} items)` : `4. Lista de Materiales (${totalUnits} unidades)`}</h2>
    <table>
      <thead>
        <tr>
          <th class="center" style="width:68px">${isEn ? 'Qty.' : 'Cant.'}</th>
          <th>${isEn ? 'Equipment' : 'Equipo'}</th>
          <th>${isEn ? 'Category' : 'Categoría'}</th>
          <th>${isEn ? 'Specification' : 'Especificación'}</th>
        </tr>
      </thead>
      <tbody>${bomRows}</tbody>
    </table>

    <div class="footer">
      <span>${isEn ? 'Generated locally with LabSiHub' : 'Generado localmente con LabSiHub'}</span>
      <span>${assessment.nodeCount} ${isEn ? 'equipment' : 'equipos'} · ${assessment.connectionCount} ${isEn ? 'connections' : 'conexiones'}</span>
    </div>
  </div>
</body>
</html>`;
}
