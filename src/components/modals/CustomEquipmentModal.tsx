import React, { useRef, useState } from 'react';
import { Crosshair, Plus, Trash2, Upload, X } from 'lucide-react';
import { sanitizeSvgMarkup } from '../../catalog/registry';
import { SharedSvgDefs } from '../../catalog/svgPrimitives';
import { useI18n } from '../../i18n';
import type {
  CustomEquipmentDef,
  JointSize,
  PortDefinition,
  PortKind,
} from '../../types/scene';

interface CustomEquipmentModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (def: Omit<CustomEquipmentDef, 'id' | 'createdAt'>, insertNow: boolean) => void;
}

const STARTER_SHAPES: {
  id: string;
  label: string;
  width: number;
  height: number;
  svgMarkup: string;
  defaultPorts: PortDefinition[];
}[] = [
  {
    id: 'glass-vessel',
    label: 'Recipiente de vidrio',
    width: 120,
    height: 140,
    svgMarkup:
      '<path d="M 46 14 L 74 14 L 74 42 Q 106 54 106 94 Q 106 128 60 128 Q 14 128 14 94 Q 14 54 46 42 Z" fill="url(#lab-glass)" stroke="#1e293b" stroke-width="1.8" stroke-linejoin="round" /><line x1="28" y1="74" x2="28" y2="108" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-opacity="0.7" />',
    defaultPorts: [
      { id: 'p1', label: 'Boca superior', x: 60, y: 14, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: '24/40' },
    ],
  },
  {
    id: 'process-module',
    label: 'Equipo / Módulo técnico',
    width: 140,
    height: 100,
    svgMarkup:
      '<rect x="14" y="14" width="112" height="72" rx="10" fill="url(#lab-metal)" stroke="#1e293b" stroke-width="1.8" /><rect x="26" y="26" width="88" height="48" rx="5" fill="#ffffff" fill-opacity="0.65" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4 3" /><text x="70" y="54" text-anchor="middle" font-size="11" font-weight="700" fill="#1e293b">EQUIPO</text>',
    defaultPorts: [
      { id: 'in', label: 'Entrada', x: 14, y: 50, angle: 180, kind: 'process-in', role: 'process' },
      { id: 'out', label: 'Salida', x: 126, y: 50, angle: 0, kind: 'process-out', role: 'process' },
    ],
  },
  {
    id: 'special-column',
    label: 'Columna / Cartucho',
    width: 84,
    height: 164,
    svgMarkup:
      '<rect x="20" y="18" width="44" height="128" rx="14" fill="url(#lab-glass)" stroke="#1e293b" stroke-width="1.8" /><rect x="25" y="42" width="34" height="80" fill="url(#lab-packing)" stroke="#475569" stroke-width="1" />',
    defaultPorts: [
      { id: 'top', label: 'Tope', x: 42, y: 18, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: '24/40' },
      { id: 'bot', label: 'Fondo', x: 42, y: 146, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: '24/40' },
    ],
  },
];

export const CustomEquipmentModal: React.FC<CustomEquipmentModalProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const { t } = useI18n();
  const [name, setName] = useState(t.customModal.defaultName);
  const [description, setDescription] = useState('');
  const [width, setWidth] = useState(STARTER_SHAPES[0].width);
  const [height, setHeight] = useState(STARTER_SHAPES[0].height);
  const [svgMarkup, setSvgMarkup] = useState(STARTER_SHAPES[0].svgMarkup);
  const [ports, setPorts] = useState<PortDefinition[]>(STARTER_SHAPES[0].defaultPorts);

  const [newPortKind, setNewPortKind] = useState<PortKind>('ground-joint-female');
  const [newPortJoint, setNewPortJoint] = useState<JointSize>('24/40');
  const [newPortAngle, setNewPortAngle] = useState(270);
  const [newPortLabel, setNewPortLabel] = useState(t.customModal.defaultPortLabel);

  const previewSvgRef = useRef<SVGSVGElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const applyStarter = (starterId: string) => {
    const s = STARTER_SHAPES.find((x) => x.id === starterId);
    if (!s) return;
    setWidth(s.width);
    setHeight(s.height);
    setSvgMarkup(s.svgMarkup);
    setPorts(structuredClone(s.defaultPorts));
  };

  const handleSvgFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'image/svg+xml');
    const svg = doc.querySelector('svg');
    if (!svg) return;
    const vb = svg.getAttribute('viewBox')?.split(/[\s,]+/).map(Number);
    if (vb && vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
      setWidth(Math.round(vb[2]));
      setHeight(Math.round(vb[3]));
    } else {
      const wAttr = Number(svg.getAttribute('width')?.replace(/[^\d.]/g, ''));
      const hAttr = Number(svg.getAttribute('height')?.replace(/[^\d.]/g, ''));
      if (wAttr > 0 && hAttr > 0) {
        setWidth(Math.round(wAttr));
        setHeight(Math.round(hAttr));
      }
    }
    setSvgMarkup(sanitizeSvgMarkup(svg.innerHTML));
    if (!name || name === 'Equipo personalizado') {
      setName(file.name.replace(/\.svg$/i, ''));
    }
  };

  const handlePreviewClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = previewSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const relY = ((e.clientY - rect.top) / rect.height) * height;
    const nextIdx = ports.length + 1;
    const port: PortDefinition = {
      id: `cp_${Date.now().toString(36)}_${nextIdx}`,
      label: newPortLabel.trim() || `Puerto ${nextIdx}`,
      x: Math.round(relX),
      y: Math.round(relY),
      angle: newPortAngle,
      kind: newPortKind,
      role:
        newPortKind === 'hose-barb'
          ? 'generic'
          : newPortKind === 'probe'
            ? 'probe'
            : newPortKind.startsWith('process')
              ? 'process'
              : 'vapor',
      ...(newPortKind === 'ground-joint-female' || newPortKind === 'ground-joint-male'
        ? { jointSize: newPortJoint }
        : {}),
    };
    setPorts((prev) => [...prev, port]);
  };

  const handleSubmit = (insertNow: boolean) => {
    if (!name.trim()) return;
    onCreate(
      {
        name: name.trim(),
        description: description.trim(),
        width: Math.max(32, width),
        height: Math.max(32, height),
        sourceKind: 'svg',
        svgMarkup: sanitizeSvgMarkup(svgMarkup),
        ports,
      },
      insertNow,
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.customModal.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.customModal.subtitle}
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

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 md:grid-cols-2">
          {/* Left: Interactive SVG preview + port placer */}
          <div className="flex flex-col space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {STARTER_SHAPES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => applyStarter(s.id)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-sky-400 hover:bg-sky-50"
                >
                  {s.id === 'glass-vessel'
                    ? t.customModal.starterGlass
                    : s.id === 'process-module'
                      ? t.customModal.starterModule
                      : t.customModal.starterColumn}
                </button>
              ))}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-700 hover:bg-sky-100"
              >
                <Upload className="h-3 w-3" />
                {t.customModal.importSvg}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".svg"
                onChange={handleSvgFileUpload}
                className="hidden"
              />
            </div>

            <div className="relative flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-sky-300 bg-slate-50 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-sky-700">
                <Crosshair className="h-3.5 w-3.5" />
                {t.customModal.clickToAddPort}
              </div>
              <svg
                ref={previewSvgRef}
                viewBox={`0 0 ${width} ${height}`}
                onClick={handlePreviewClick}
                className="max-h-64 w-full max-w-[260px] cursor-crosshair rounded-lg border border-slate-200 bg-white shadow-inner"
              >
                <SharedSvgDefs prefix="lab" />
                <g dangerouslySetInnerHTML={{ __html: sanitizeSvgMarkup(svgMarkup) }} />
                {ports.map((p) => (
                  <g key={p.id} transform={`translate(${p.x}, ${p.y})`}>
                    <circle r={6} fill="#0284c7" fillOpacity={0.25} stroke="#0284c7" strokeWidth={1.6} />
                    <circle r={2.2} fill="#0284c7" />
                  </g>
                ))}
              </svg>
            </div>

            {/* Port configuration for next click */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
              <p className="text-[11px] font-semibold text-slate-700">
                {t.customModal.nextPortConfig}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newPortKind}
                  onChange={(e) => setNewPortKind(e.target.value as PortKind)}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                >
                  {(Object.keys(t.ports) as PortKind[]).map((k) => (
                    <option key={k} value={k}>
                      {t.ports[k]}
                    </option>
                  ))}
                </select>
                <select
                  value={newPortAngle}
                  onChange={(e) => setNewPortAngle(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                >
                  <option value={270}>{t.customModal.dirUp}</option>
                  <option value={90}>{t.customModal.dirDown}</option>
                  <option value={180}>{t.customModal.dirLeft}</option>
                  <option value={0}>{t.customModal.dirRight}</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newPortLabel}
                  onChange={(e) => setNewPortLabel(e.target.value)}
                  placeholder={t.customModal.portLabelPlaceholder}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                />
                {(newPortKind === 'ground-joint-female' || newPortKind === 'ground-joint-male') && (
                  <select
                    value={newPortJoint}
                    onChange={(e) => setNewPortJoint(e.target.value as JointSize)}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                  >
                    <option value="14/20">14/20</option>
                    <option value="19/22">19/22</option>
                    <option value="24/40">24/40</option>
                    <option value="29/32">29/32</option>
                    <option value="liso">{t.customModal.plainRim}</option>
                  </select>
                )}
              </div>
            </div>
          </div>

          {/* Right: Metadata, SVG code & placed ports list */}
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t.customModal.pieceName}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.customModal.pieceNamePlaceholder}
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-sky-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {t.customModal.widthPx}
                </label>
                <input
                  type="number"
                  min={32}
                  max={500}
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {t.customModal.heightPx}
                </label>
                <input
                  type="number"
                  min={32}
                  max={500}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {t.customModal.shortDesc}
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t.customModal.shortDescPlaceholder}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {t.customModal.svgCode}
              </label>
              <textarea
                rows={4}
                value={svgMarkup}
                onChange={(e) => setSvgMarkup(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-[11px] text-slate-700 focus:border-sky-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t.customModal.placedPorts} ({ports.length})
                </label>
              </div>
              <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-slate-800/40">
                {ports.length === 0 ? (
                  <p className="py-2 text-center text-[11px] text-slate-400">
                    {t.customModal.noPortsYet}
                  </p>
                ) : (
                  ports.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                    >
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          {p.label}
                        </span>{' '}
                        <span className="text-slate-400">
                          · {t.ports[p.kind]} ({p.x}, {p.y})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPorts((prev) => prev.filter((x) => x.id !== p.id))}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {t.actions.cancel}
          </button>
          <button
            type="button"
            onClick={() => handleSubmit(false)}
            className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100"
          >
            {t.customModal.saveOnly}
          </button>
          <button
            type="button"
            onClick={() => handleSubmit(true)}
            className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-sky-700"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.customModal.saveAndInsert}
          </button>
        </div>
      </div>
    </div>
  );
};
