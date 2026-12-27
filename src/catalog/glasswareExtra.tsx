import type { JointSize } from '../types/scene';
import type { EquipmentRendererEntry } from './glassware';
import { JOINT_OPTIONS_WITH_PLAIN, VOLUME_OPTIONS_LAB } from './jointOptions';
import {
  ClippedLiquid,
  GLASS_STROKE,
  GraduationMarks,
  GroundJoint,
  HoseBarb,
} from './svgPrimitives';

function volScale(vol = 250): number {
  if (vol <= 50) return 0.84;
  if (vol <= 100) return 0.92;
  if (vol <= 250) return 1.0;
  if (vol <= 500) return 1.12;
  return 1.24;
}

// 1. Matraz aforado (Volumetric flask)
const volumetricFlask: EquipmentRendererEntry = {
  def: {
    type: 'volumetric-flask',
    name: 'Matraz aforado',
    shortName: 'Matraz aforado',
    category: 'glassware',
    tags: ['aforado', 'matraz', 'volumetrico', 'solucion', 'enrase', 'dilucion', 'analitica'],
    description: 'Matraz volumétrico calibrado (TC 20 °C) con cuello estrecho, marca de aforo y tapón opcional.',
    defaultParams: {
      volumeMl: 250,
      jointSize: '14/23',
      liquidLevel: 76,
      liquidColor: '#0ea5e9',
      hasStopper: true,
      substanceName: '',
    },
    paramSchema: [
      { key: 'volumeMl', label: 'Capacidad', control: 'select', options: VOLUME_OPTIONS_LAB },
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS_WITH_PLAIN },
      { key: 'hasStopper', label: 'Tapón colocado', control: 'toggle' },
      { key: 'liquidLevel', label: 'Nivel (76 % = aforo)', control: 'range', min: 0, max: 92, step: 2, unit: '%' },
      { key: 'liquidColor', label: 'Color solución', control: 'color' },
      { key: 'substanceName', label: 'Solución / Concentración', control: 'text' },
    ],
    getSize: (p) => {
      const f = volScale(p.volumeMl);
      return { width: Math.round(96 * f), height: Math.round(176 * f) };
    },
    getPorts: (p) => {
      const f = volScale(p.volumeMl);
      const w = Math.round(96 * f);
      return [
        {
          id: 'top',
          label: 'Boca superior',
          x: w / 2,
          y: Math.round(18 * f),
          angle: 270,
          kind: 'ground-joint-female',
          role: 'liquid',
          jointSize: (p.jointSize ?? '14/23') as JointSize,
        },
      ];
    },
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, uid, prefix) => {
    const f = volScale(p.volumeMl);
    const w = Math.round(96 * f);
    const h = Math.round(176 * f);
    const cx = w / 2;
    const nw = 6.5 * f;
    const topY = 18 * f;
    const bulbTopY = 92 * f;
    const baseY = h - 8 * f;
    const rX = 36 * f;

    const outline = `
      M ${cx - nw} ${topY}
      L ${cx - nw} ${bulbTopY}
      C ${cx - rX * 1.15} ${bulbTopY + 14 * f}, ${cx - rX * 1.1} ${baseY - 4 * f}, ${cx - rX * 0.55} ${baseY}
      L ${cx + rX * 0.55} ${baseY}
      C ${cx + rX * 1.1} ${baseY - 4 * f}, ${cx + rX * 1.15} ${bulbTopY + 14 * f}, ${cx + nw} ${bulbTopY}
      L ${cx + nw} ${topY}
      Z
    `;
    const markY = 56 * f;

    return (
      <g>
        {p.hasStopper && (
          <path
            d={`M ${cx - nw - 2} ${topY - 12 * f} L ${cx + nw + 2} ${topY - 12 * f} L ${cx + nw - 1} ${topY + 4 * f} L ${cx - nw + 1} ${topY + 4 * f} Z`}
            fill="#e2e8f0"
            stroke={GLASS_STROKE}
            strokeWidth={1.4}
          />
        )}
        <ClippedLiquid
          clipId={`vf-liq-${uid}`}
          clipPathD={outline}
          yTop={topY + 14 * f}
          yBottom={baseY - 1}
          level={p.liquidLevel ?? 76}
          color={p.liquidColor ?? '#0ea5e9'}
          width={w}
        />
        <path
          d={outline}
          fill={`url(#${prefix}-glass-bulb)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        {/* Calibration meniscus ring */}
        <line x1={cx - nw - 2} y1={markY} x2={cx + nw + 2} y2={markY} stroke="#0369a1" strokeWidth={1.6} />
        <GroundJoint
          cx={cx}
          y={topY}
          topWidth={nw * 2}
          height={11 * f}
          direction="female-up"
          jointSize={(p.jointSize ?? '14/23') as JointSize}
          prefix={prefix}
        />
        <text x={cx} y={baseY - 18 * f} textAnchor="middle" fontSize={9 * f} fontWeight={700} fill="#334155">
          {p.volumeMl ?? 250} mL
        </text>
        <text x={cx} y={baseY - 8 * f} textAnchor="middle" fontSize={7 * f} fill="#64748b">
          TC 20°C
        </text>
      </g>
    );
  },
};

// 2. Pipeta (Volumétrica / Graduada Mohr / Pasteur / Micropipeta)
const pipette: EquipmentRendererEntry = {
  def: {
    type: 'pipette',
    name: 'Pipeta (Aforada / Graduada / Micropipeta)',
    shortName: 'Pipeta',
    category: 'glassware',
    tags: ['pipeta', 'aforada', 'graduada', 'mohr', 'pasteur', 'micropipeta', 'alicuota', 'volumetria'],
    description: 'Instrumento para transferencia precisa de alícuotas: aforada, graduada, Pasteur o micropipeta digital.',
    defaultParams: {
      variant: 'volumetric',
      volumeMl: 10,
      liquidLevel: 65,
      liquidColor: '#0284c7',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de pipeta',
        control: 'select',
        options: [
          { value: 'volumetric', label: 'Pipeta aforada (doble aforo)' },
          { value: 'graduated', label: 'Pipeta graduada (Mohr)' },
          { value: 'pasteur', label: 'Pipeta Pasteur con bulbo' },
          { value: 'micropipette', label: 'Micropipeta digital (µL)' },
        ],
      },
      { key: 'liquidLevel', label: 'Nivel de líquido', control: 'range', min: 0, max: 90, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color de líquido', control: 'color' },
    ],
    getSize: (p) => (p.variant === 'micropipette' ? { width: 46, height: 174 } : { width: 32, height: 184 }),
    getPorts: (p) => {
      const cx = p.variant === 'micropipette' ? 23 : 16;
      const h = p.variant === 'micropipette' ? 174 : 184;
      return [
        { id: 'tip', label: 'Punta de descarga', x: cx, y: h - 6, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: 'liso' },
      ];
    },
  },
  render: (p, uid, prefix) => {
    if (p.variant === 'micropipette') {
      return (
        <g>
          {/* Plunger button */}
          <rect x={18} y={6} width={10} height={14} rx={3} fill="#0284c7" stroke={GLASS_STROKE} strokeWidth={1.3} />
          {/* Ergonomic handle + finger hook */}
          <path
            d="M 12 20 L 34 20 L 34 28 Q 42 30 42 36 Q 36 38 32 36 L 31 94 L 15 94 L 14 28 Z"
            fill={`url(#${prefix}-ceramic)`}
            stroke={GLASS_STROKE}
            strokeWidth={1.6}
          />
          <rect x={17} y={42} width={12} height={24} rx={2} fill="#0f172a" />
          <text x={23} y={56} textAnchor="middle" fontSize={6.5} fontWeight={700} fill="#38bdf8">
            100
          </text>
          {/* Shaft + disposable tip */}
          <path d="M 18 94 L 28 94 L 26 134 L 20 134 Z" fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.4} />
          <path d="M 19 134 L 27 134 L 24 168 L 22 168 Z" fill="#fef08a" fillOpacity={0.78} stroke={GLASS_STROKE} strokeWidth={1.3} />
        </g>
      );
    }

    if (p.variant === 'pasteur') {
      const stem = 'M 12 42 L 20 42 L 20 120 L 17.5 178 L 14.5 178 L 12 120 Z';
      return (
        <g>
          <path d="M 10 42 C 6 20, 10 8, 16 8 C 22 8, 26 20, 22 42 Z" fill="#dc2626" fillOpacity={0.85} stroke={GLASS_STROKE} strokeWidth={1.5} />
          <ClippedLiquid clipId={`pas-liq-${uid}`} clipPathD={stem} yTop={54} yBottom={176} level={p.liquidLevel ?? 50} color={p.liquidColor ?? '#0284c7'} width={32} />
          <path d={stem} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
        </g>
      );
    }

    if (p.variant === 'graduated') {
      const tube = 'M 12 10 L 20 10 L 20 154 L 17.5 178 L 14.5 178 L 12 154 Z';
      return (
        <g>
          <ClippedLiquid clipId={`gp-liq-${uid}`} clipPathD={tube} yTop={22} yBottom={174} level={p.liquidLevel ?? 65} color={p.liquidColor ?? '#0284c7'} width={32} />
          <path d={tube} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
          <GraduationMarks x={12} yTop={26} yBottom={146} ticks={10} />
        </g>
      );
    }

    // Volumetric pipette with central bulb
    const volD = 'M 13 10 L 19 10 L 19 62 C 27 72, 27 104, 19 114 L 19 156 L 17.5 178 L 14.5 178 L 13 156 L 13 114 C 5 104, 5 72, 13 62 Z';
    return (
      <g>
        <ClippedLiquid clipId={`vp-liq-${uid}`} clipPathD={volD} yTop={26} yBottom={176} level={p.liquidLevel ?? 65} color={p.liquidColor ?? '#0284c7'} width={32} />
        <path d={volD} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.55} />
        <line x1={11} y1={34} x2={21} y2={34} stroke="#0369a1" strokeWidth={1.6} />
      </g>
    );
  },
};

// 3. Frasco de reactivo Duran GL45 / Ámbar / Piseta
const reagentBottle: EquipmentRendererEntry = {
  def: {
    type: 'reagent-bottle',
    name: 'Frasco de reactivo / Piseta',
    shortName: 'Frasco / Piseta',
    category: 'glassware',
    tags: ['frasco', 'reactivo', 'duran', 'ambar', 'gl45', 'piseta', 'lavador', 'solvente', 'almacen'],
    description: 'Frasco borosilicato GL45 transparente o ámbar fotosensible, o piseta lavadora con tubo dispensador.',
    defaultParams: {
      variant: 'clear',
      volumeMl: 500,
      liquidLevel: 65,
      liquidColor: '#38bdf8',
      substanceName: 'H₂O dest.',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Presentación',
        control: 'select',
        options: [
          { value: 'clear', label: 'Frasco Duran GL45 (transparente)' },
          { value: 'amber', label: 'Frasco ámbar (fotosensible)' },
          { value: 'wash', label: 'Piseta lavadora (LDPE)' },
        ],
      },
      { key: 'volumeMl', label: 'Capacidad', control: 'select', options: VOLUME_OPTIONS_LAB },
      { key: 'liquidLevel', label: 'Nivel', control: 'range', min: 0, max: 90, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color líquido', control: 'color' },
      { key: 'substanceName', label: 'Etiqueta reactivo', control: 'text' },
    ],
    getSize: () => ({ width: 88, height: 136 }),
    getPorts: (p) =>
      p.variant === 'wash'
        ? [{ id: 'nozzle', label: 'Pico dispensador', x: 82, y: 18, angle: 0, kind: 'hose-barb', role: 'liquid' }]
        : [{ id: 'top', label: 'Tapa / Toma solvente', x: 44, y: 12, angle: 270, kind: 'hose-barb', role: 'liquid' }],
    meta: { isVessel: true },
  },
  render: (p, uid, prefix) => {
    const bodyD = 'M 28 28 L 60 28 L 60 40 Q 74 48 74 62 L 74 122 Q 74 128 66 128 L 22 128 Q 14 128 14 122 L 14 62 Q 14 48 28 40 Z';
    const isAmber = p.variant === 'amber';
    const isWash = p.variant === 'wash';

    return (
      <g>
        {isWash && (
          <path d="M 44 118 L 44 18 Q 44 10 56 12 L 82 18" fill="none" stroke={GLASS_STROKE} strokeWidth={3.5} strokeLinecap="round" />
        )}
        <ClippedLiquid
          clipId={`rb-liq-${uid}`}
          clipPathD={bodyD}
          yTop={44}
          yBottom={127}
          level={p.liquidLevel ?? 65}
          color={p.liquidColor ?? '#38bdf8'}
          width={88}
        />
        <path
          d={bodyD}
          fill={isAmber ? '#b45309' : isWash ? '#f8fafc' : `url(#${prefix}-glass)`}
          fillOpacity={isAmber ? 0.52 : isWash ? 0.65 : 1}
          stroke={GLASS_STROKE}
          strokeWidth={1.8}
        />
        {/* Screw cap GL45 */}
        <rect
          x={26}
          y={12}
          width={36}
          height={16}
          rx={3}
          fill={isWash ? '#0284c7' : '#2563eb'}
          stroke={GLASS_STROKE}
          strokeWidth={1.5}
        />
        {/* Reagent label patch */}
        <rect x={21} y={70} width={46} height={30} rx={3} fill="#ffffff" fillOpacity={0.92} stroke="#94a3b8" strokeWidth={1} />
        <text x={44} y={84} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#0f172a">
          {(p.substanceName || 'Reactivo').slice(0, 10)}
        </text>
        <text x={44} y={95} textAnchor="middle" fontSize={7.5} fill="#64748b">
          {p.volumeMl ?? 500} mL
        </text>
      </g>
    );
  },
};

// 4. Cápsula / Cristalizador / Vidrio de reloj / Crisol / Placa de Petri
const watchDish: EquipmentRendererEntry = {
  def: {
    type: 'watch-dish',
    name: 'Cápsula / Crisol / Cristalizador / Petri',
    shortName: 'Cápsula / Crisol',
    category: 'glassware',
    tags: ['capsula', 'porcelana', 'crisol', 'cristalizador', 'vidrio reloj', 'petri', 'evaporacion', 'calcinacion'],
    description: 'Recipientes abiertos para evaporación, cristalización, calcinación o cultivo.',
    defaultParams: {
      variant: 'crystallizer',
      liquidLevel: 45,
      liquidColor: '#38bdf8',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo',
        control: 'select',
        options: [
          { value: 'crystallizer', label: 'Cristalizador de vidrio' },
          { value: 'evap-dish', label: 'Cápsula de porcelana' },
          { value: 'crucible', label: 'Crisol con tapa (calcinación)' },
          { value: 'watch-glass', label: 'Vidrio de reloj' },
          { value: 'petri', label: 'Placa de Petri' },
        ],
      },
      { key: 'liquidLevel', label: 'Nivel contenido', control: 'range', min: 0, max: 85, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color contenido', control: 'color' },
    ],
    getSize: (p) => {
      if (p.variant === 'crucible') return { width: 68, height: 74 };
      if (p.variant === 'watch-glass') return { width: 96, height: 34 };
      return { width: 108, height: 58 };
    },
    getPorts: () => [],
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, uid, prefix) => {
    if (p.variant === 'crucible') {
      return (
        <g>
          {/* Lid */}
          <path d="M 10 20 Q 34 8 58 20 Z" fill={`url(#${prefix}-ceramic)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
          <circle cx={34} cy={12} r={3.5} fill="#e2e8f0" stroke={GLASS_STROKE} strokeWidth={1.3} />
          {/* Porcelain crucible body */}
          <path d="M 14 22 L 54 22 L 46 66 L 22 66 Z" fill={`url(#${prefix}-ceramic)`} stroke={GLASS_STROKE} strokeWidth={1.75} strokeLinejoin="round" />
        </g>
      );
    }

    if (p.variant === 'watch-glass') {
      return (
        <g>
          <path d="M 6 10 Q 48 34 90 10 Q 48 22 6 10 Z" fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
          {(p.liquidLevel ?? 0) > 0 && (
            <ellipse cx={48} cy={17} rx={16} ry={4} fill={p.liquidColor ?? '#38bdf8'} fillOpacity={0.7} />
          )}
        </g>
      );
    }

    if (p.variant === 'evap-dish') {
      return (
        <g>
          <path d="M 8 16 Q 16 50 54 50 Q 92 50 100 16 Z" fill={`url(#${prefix}-ceramic)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
          {(p.liquidLevel ?? 0) > 0 && (
            <ellipse cx={54} cy={22} rx={36} ry={6} fill={p.liquidColor ?? '#38bdf8'} fillOpacity={0.55} />
          )}
        </g>
      );
    }

    if (p.variant === 'petri') {
      return (
        <g>
          <ellipse cx={54} cy={38} rx={44} ry={12} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
          <ellipse cx={54} cy={36} rx={38} ry={9} fill={p.liquidColor ?? '#fde047'} fillOpacity={0.45} />
          <ellipse cx={54} cy={24} rx={46} ry={12} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
        </g>
      );
    }

    // Crystallizer dish
    const d = 'M 10 12 L 98 12 L 98 46 Q 98 52 90 52 L 18 52 Q 10 52 10 46 Z';
    return (
      <g>
        <ClippedLiquid clipId={`cry-liq-${uid}`} clipPathD={d} yTop={14} yBottom={51} level={p.liquidLevel ?? 45} color={p.liquidColor ?? '#38bdf8'} width={108} />
        <path d={d} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.75} />
      </g>
    );
  },
};

// 5. Desecador (clásico o al vacío)
const desiccator: EquipmentRendererEntry = {
  def: {
    type: 'desiccator',
    name: 'Desecador (Estándar / Al vacío)',
    shortName: 'Desecador',
    category: 'glassware',
    tags: ['desecador', 'silica', 'secado', 'humedad', 'vacio', 'cristales', 'porcelana'],
    description: 'Recipiente hermético con placa perforada, sílica gel desecante y toma opcional de vacío.',
    defaultParams: {
      variant: 'vacuum',
      liquidColor: '#3b82f6',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo',
        control: 'select',
        options: [
          { value: 'vacuum', label: 'Desecador al vacío (con llave)' },
          { value: 'standard', label: 'Desecador atmosférico' },
        ],
      },
      { key: 'liquidColor', label: 'Color sílica gel', control: 'color' },
    ],
    getSize: () => ({ width: 132, height: 146 }),
    getPorts: (p) =>
      p.variant === 'vacuum'
        ? [{ id: 'vacuum', label: 'Llave de vacío', x: 112, y: 20, angle: 0, kind: 'hose-barb', role: 'vacuum' }]
        : [],
    meta: { isVessel: true },
  },
  render: (p, _uid, prefix) => {
    const isVac = p.variant === 'vacuum';
    return (
      <g>
        {/* Vacuum stopcock on dome */}
        {isVac ? (
          <g>
            <rect x={60} y={12} width={12} height={18} rx={2} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
            <HoseBarb x={72} y={20} angle={0} length={40} />
          </g>
        ) : (
          <circle cx={66} cy={18} r={8} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
        )}
        {/* Ground flange dome lid */}
        <path d="M 16 62 Q 66 12 116 62 Z" fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
        <rect x={10} y={60} width={112} height={8} rx={3} fill={`url(#${prefix}-frosted)`} stroke={GLASS_STROKE} strokeWidth={1.5} />

        {/* Lower glass body */}
        <path
          d="M 16 68 L 116 68 L 112 104 L 94 114 L 96 134 Q 96 140 88 140 L 44 140 Q 36 140 36 134 L 38 114 L 20 104 Z"
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        {/* Desiccant bed at bottom */}
        <path d="M 38 124 L 94 124 L 94 136 Q 94 139 88 139 L 44 139 Q 38 139 38 136 Z" fill={p.liquidColor ?? '#3b82f6'} fillOpacity={0.55} />
        {/* Perforated porcelain shelf */}
        <line x1={22} y1={102} x2={110} y2={102} stroke="#475569" strokeWidth={3} strokeDasharray="6 3" />
        {/* Crucible resting on shelf */}
        <path d="M 52 80 L 80 80 L 76 100 L 56 100 Z" fill={`url(#${prefix}-ceramic)`} stroke={GLASS_STROKE} strokeWidth={1.3} />
      </g>
    );
  },
};

export const GLASSWARE_EXTRA_ENTRIES: EquipmentRendererEntry[] = [
  volumetricFlask,
  pipette,
  reagentBottle,
  watchDish,
  desiccator,
];
