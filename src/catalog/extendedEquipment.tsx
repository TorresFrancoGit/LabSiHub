import React from 'react';
import type { JointSize } from '../types/scene';
import type { EquipmentRendererEntry } from './glassware';
import { JOINT_OPTIONS_STD, JOINT_OPTIONS_WITH_PLAIN, VOLUME_OPTIONS_LAB } from './jointOptions';
import {
  ClippedLiquid,
  GLASS_STROKE,
  GroundJoint,
  HoseBarb,
  METAL_STROKE,
} from './svgPrimitives';

function volFactor(vol = 250): number {
  if (vol <= 50) return 0.8;
  if (vol <= 100) return 0.9;
  if (vol <= 250) return 1.0;
  if (vol <= 500) return 1.14;
  if (vol <= 1000) return 1.26;
  return 1.38;
}

// 1. Matraz de fondo plano (Florencia)
const flatBottomFlask: EquipmentRendererEntry = {
  def: {
    type: 'flat-bottom-flask',
    name: 'Matraz de fondo plano (Florencia)',
    shortName: 'Matraz fondo plano',
    category: 'glassware',
    tags: ['matraz', 'florencia', 'fondo plano', 'balon', 'vidrio', 'calentamiento', 'solucion'],
    description:
      'Matraz de borosilicato de fondo plano estable sobre mesada o plancha, ideal para calentar y almacenar soluciones.',
    defaultParams: {
      volumeMl: 250,
      jointSize: '24/40',
      liquidLevel: 45,
      liquidColor: '#38bdf8',
      substanceName: '',
    },
    paramSchema: [
      { key: 'volumeMl', label: 'Capacidad', control: 'select', options: VOLUME_OPTIONS_LAB },
      { key: 'jointSize', label: 'Boca / Esmerilado', control: 'select', options: JOINT_OPTIONS_WITH_PLAIN },
      { key: 'liquidLevel', label: 'Nivel de líquido', control: 'range', min: 0, max: 90, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color de líquido', control: 'color' },
      { key: 'substanceName', label: 'Sustancia', control: 'text' },
    ],
    getSize: (p) => {
      const f = volFactor(p.volumeMl);
      return { width: Math.round(112 * f), height: Math.round(134 * f) };
    },
    getPorts: (p) => {
      const f = volFactor(p.volumeMl);
      const w = Math.round(112 * f);
      const cx = w / 2;
      const joint = (p.jointSize ?? '24/40') as JointSize;
      return [
        { id: 'top', label: 'Boca superior', x: cx, y: 12 * f, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: joint },
        { id: 'clamp', label: 'Cuello (pinza)', x: cx, y: 32 * f, angle: 180, kind: 'clamp' },
      ];
    },
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, uid, prefix) => {
    const f = volFactor(p.volumeMl);
    const w = Math.round(112 * f);
    const h = Math.round(134 * f);
    const cx = w / 2;
    const nw = 10 * f;
    const r = 42 * f;
    const bodyCy = 86 * f;
    const flatY = h - 8 * f;
    const flatHalf = 22 * f;

    const bodyD = [
      `M ${cx - nw} ${12 * f}`,
      `L ${cx - nw} ${44 * f}`,
      `C ${cx - nw - 2 * f} ${50 * f} ${cx - r} ${62 * f} ${cx - r} ${bodyCy}`,
      `C ${cx - r} ${108 * f} ${cx - flatHalf - 8 * f} ${flatY} ${cx - flatHalf} ${flatY}`,
      `L ${cx + flatHalf} ${flatY}`,
      `C ${cx + flatHalf + 8 * f} ${flatY} ${cx + r} ${108 * f} ${cx + r} ${bodyCy}`,
      `C ${cx + r} ${62 * f} ${cx + nw + 2 * f} ${50 * f} ${cx + nw} ${44 * f}`,
      `L ${cx + nw} ${12 * f} Z`,
    ].join(' ');

    return (
      <g>
        <ClippedLiquid
          clipId={`fbf-${uid}`}
          clipPathD={bodyD}
          yTop={48 * f}
          yBottom={flatY}
          level={p.liquidLevel ?? 45}
          color={p.liquidColor ?? '#38bdf8'}
          width={w}
        />
        <path d={bodyD} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.8} strokeLinejoin="round" />
        <GroundJoint cx={cx} y={12 * f} topWidth={nw * 2} height={14 * f} direction="female-up" jointSize={p.jointSize} prefix={prefix} />
        <path d={`M ${cx - r * 0.62} ${bodyCy - 14 * f} Q ${cx - r * 0.78} ${bodyCy + 2 * f} ${cx - r * 0.45} ${bodyCy + 20 * f}`} fill="none" stroke="#ffffff" strokeWidth={2.5} strokeOpacity={0.62} strokeLinecap="round" />
        <text x={cx} y={flatY - 12 * f} textAnchor="middle" fontSize={Math.max(8, 9 * f)} fontWeight={600} fill="var(--lab-text, #334155)">
          {p.volumeMl ?? 250} mL
        </text>
      </g>
    );
  },
};

// 2. Balón periforme (fondo en pera)
const pearFlask: EquipmentRendererEntry = {
  def: {
    type: 'pear-flask',
    name: 'Balón periforme (fondo en pera)',
    shortName: 'Balón periforme',
    category: 'glassware',
    tags: ['balon', 'periforme', 'pera', 'vidrio', 'microescala', 'rotavapor', 'recuperacion'],
    description:
      'Balón de recuperación en forma de pera que facilita la extracción con jeringa o pipeta de pequeños volúmenes.',
    defaultParams: {
      volumeMl: 100,
      jointSize: '24/40',
      liquidLevel: 40,
      liquidColor: '#06b6d4',
      substanceName: '',
    },
    paramSchema: [
      {
        key: 'volumeMl',
        label: 'Capacidad',
        control: 'select',
        options: [
          { value: 25, label: '25 mL' },
          { value: 50, label: '50 mL' },
          { value: 100, label: '100 mL' },
          { value: 250, label: '250 mL' },
          { value: 500, label: '500 mL' },
        ],
      },
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS_STD },
      { key: 'liquidLevel', label: 'Nivel de líquido', control: 'range', min: 0, max: 85, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color de líquido', control: 'color' },
    ],
    getSize: (p) => {
      const f = volFactor(p.volumeMl);
      return { width: Math.round(88 * f), height: Math.round(126 * f) };
    },
    getPorts: (p) => {
      const f = volFactor(p.volumeMl);
      const w = Math.round(88 * f);
      const cx = w / 2;
      return [
        { id: 'top', label: 'Boca esmerilada', x: cx, y: 10 * f, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: (p.jointSize ?? '24/40') as JointSize },
        { id: 'clamp', label: 'Cuello (pinza)', x: cx, y: 28 * f, angle: 180, kind: 'clamp' },
      ];
    },
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, uid, prefix) => {
    const f = volFactor(p.volumeMl);
    const w = Math.round(88 * f);
    const h = Math.round(126 * f);
    const cx = w / 2;
    const nw = 9 * f;

    const bodyD = [
      `M ${cx - nw} ${10 * f}`,
      `L ${cx - nw} ${34 * f}`,
      `C ${cx - nw - 6 * f} ${50 * f} ${cx - 34 * f} ${64 * f} ${cx - 32 * f} ${82 * f}`,
      `C ${cx - 30 * f} ${104 * f} ${cx - 10 * f} ${h - 10 * f} ${cx} ${h - 6 * f}`,
      `C ${cx + 10 * f} ${h - 10 * f} ${cx + 30 * f} ${104 * f} ${cx + 32 * f} ${82 * f}`,
      `C ${cx + 34 * f} ${64 * f} ${cx + nw + 6 * f} ${50 * f} ${cx + nw} ${34 * f}`,
      `L ${cx + nw} ${10 * f} Z`,
    ].join(' ');

    return (
      <g>
        <ClippedLiquid
          clipId={`pear-${uid}`}
          clipPathD={bodyD}
          yTop={44 * f}
          yBottom={h - 6 * f}
          level={p.liquidLevel ?? 40}
          color={p.liquidColor ?? '#06b6d4'}
          width={w}
        />
        <path d={bodyD} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.75} strokeLinejoin="round" />
        <GroundJoint cx={cx} y={10 * f} topWidth={nw * 2} height={13 * f} direction="female-up" jointSize={p.jointSize} prefix={prefix} />
        <path d={`M ${cx - 20 * f} ${68 * f} Q ${cx - 24 * f} ${84 * f} ${cx - 12 * f} ${98 * f}`} fill="none" stroke="#ffffff" strokeWidth={2.2} strokeOpacity={0.62} strokeLinecap="round" />
      </g>
    );
  },
};

// 3. Codo adaptador de vidrio (75° / 90° / 105°)
const elbowAdapter: EquipmentRendererEntry = {
  def: {
    type: 'elbow-adapter',
    name: 'Codo adaptador de vidrio (75° / 90° / 105°)',
    shortName: 'Codo de vidrio',
    category: 'distillation',
    tags: ['codo', 'adaptador', 'vidrio', 'destilacion', '75', '90', '105', 'alargadera', 'esmerilado'],
    description:
      'Codo de vidrio esmerilado para desviar líneas de vapor o condensado en ángulos normalizados (75°, 90° o 105°).',
    defaultParams: { variant: '90-deg', jointSize: '24/40' },
    paramSchema: [
      {
        key: 'variant',
        label: 'Ángulo / Geometría',
        control: 'select',
        options: [
          { value: '90-deg', label: 'Codo 90° (vertical → horizontal)' },
          { value: '75-deg', label: 'Codo destilación 75°' },
          { value: '105-deg', label: 'Codo receptor 105° (alargadera)' },
        ],
      },
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS_STD },
    ],
    getSize: () => ({ width: 92, height: 86 }),
    getPorts: (p) => {
      const joint = (p.jointSize ?? '24/40') as JointSize;
      if (p.variant === '105-deg') {
        return [
          { id: 'in', label: 'Entrada inclinada (hembra)', x: 20, y: 18, angle: 210, kind: 'ground-joint-female', role: 'liquid', jointSize: joint },
          { id: 'out', label: 'Descarga vertical (macho)', x: 60, y: 78, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: joint },
        ];
      }
      if (p.variant === '75-deg') {
        return [
          { id: 'bottom', label: 'Base macho', x: 26, y: 78, angle: 90, kind: 'ground-joint-male', role: 'vapor', jointSize: joint },
          { id: 'side', label: 'Salida 75°', x: 82, y: 38, angle: 15, kind: 'ground-joint-male', role: 'vapor', jointSize: joint },
        ];
      }
      return [
        { id: 'bottom', label: 'Base macho', x: 26, y: 78, angle: 90, kind: 'ground-joint-male', role: 'vapor', jointSize: joint },
        { id: 'side', label: 'Salida 90° (hembra)', x: 84, y: 28, angle: 0, kind: 'ground-joint-female', role: 'vapor', jointSize: joint },
      ];
    },
  },
  render: (p, _uid, prefix) => {
    const joint = p.jointSize ?? '24/40';
    if (p.variant === '105-deg') {
      return (
        <g>
          <path d="M 18 22 L 50 40 Q 60 46 60 60 L 60 72" fill="none" stroke={`url(#${prefix}-glass)`} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 18 22 L 50 40 Q 60 46 60 60 L 60 72" fill="none" stroke={GLASS_STROKE} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          <g transform="translate(20, 18) rotate(-60)">
            <GroundJoint cx={0} y={0} topWidth={16} height={12} direction="female-up" jointSize={joint} prefix={prefix} />
          </g>
          <GroundJoint cx={60} y={78} topWidth={16} height={12} direction="male-down" jointSize={joint} prefix={prefix} />
        </g>
      );
    }
    if (p.variant === '75-deg') {
      return (
        <g>
          <path d="M 26 70 L 26 30 Q 26 16 40 20 L 76 36" fill="none" stroke={`url(#${prefix}-glass)`} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 26 70 L 26 30 Q 26 16 40 20 L 76 36" fill="none" stroke={GLASS_STROKE} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          <GroundJoint cx={26} y={78} topWidth={16} height={12} direction="male-down" jointSize={joint} prefix={prefix} />
          <g transform="translate(82, 38) rotate(-75)">
            <GroundJoint cx={0} y={0} topWidth={15} height={12} direction="male-down" jointSize={joint} prefix={prefix} />
          </g>
        </g>
      );
    }
    return (
      <g>
        <path d="M 26 70 L 26 36 Q 26 28 36 28 L 76 28" fill="none" stroke={`url(#${prefix}-glass)`} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 26 70 L 26 36 Q 26 28 36 28 L 76 28" fill="none" stroke={GLASS_STROKE} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        <GroundJoint cx={26} y={78} topWidth={16} height={12} direction="male-down" jointSize={joint} prefix={prefix} />
        <g transform="translate(84, 28) rotate(90)">
          <GroundJoint cx={0} y={0} topWidth={16} height={12} direction="female-up" jointSize={joint} prefix={prefix} />
        </g>
      </g>
    );
  },
};

// 4. Colector múltiple "Vaca" (3 fracciones al vacío)
const cowReceiver: EquipmentRendererEntry = {
  def: {
    type: 'cow-receiver',
    name: 'Colector múltiple "Vaca" (3 fracciones)',
    shortName: 'Colector "Vaca"',
    category: 'distillation',
    tags: ['vaca', 'colector', 'fracciones', 'vacio', 'destilacion', 'vidrio', 'rotatorio', 'adaptador'],
    description:
      'Adaptador receptor giratorio con 3 salidas macho y oliva de vacío para recoger varias fracciones sin romper el vacío.',
    defaultParams: { jointSize: '24/40' },
    paramSchema: [
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS_STD },
    ],
    getSize: () => ({ width: 140, height: 112 }),
    getPorts: (p) => {
      const joint = (p.jointSize ?? '24/40') as JointSize;
      return [
        { id: 'in', label: 'Entrada desde refrigerante', x: 36, y: 18, angle: 210, kind: 'ground-joint-female', role: 'liquid', jointSize: joint },
        { id: 'vacuum', label: 'Oliva de vacío', x: 128, y: 36, angle: 0, kind: 'hose-barb', role: 'vacuum' },
        { id: 'out-1', label: 'Fracción 1', x: 26, y: 104, angle: 112, kind: 'ground-joint-male', role: 'liquid', jointSize: joint },
        { id: 'out-2', label: 'Fracción 2', x: 70, y: 106, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: joint },
        { id: 'out-3', label: 'Fracción 3', x: 114, y: 104, angle: 68, kind: 'ground-joint-male', role: 'liquid', jointSize: joint },
      ];
    },
  },
  render: (p, _uid, prefix) => {
    const joint = p.jointSize ?? '24/40';
    return (
      <g>
        {/* Central manifold dome */}
        <path
          d="M 38 22 L 56 36 C 44 48 30 68 28 92 M 66 56 L 70 94 M 80 42 C 98 54 108 72 112 92"
          fill="none"
          stroke={`url(#${prefix}-glass)`}
          strokeWidth={11}
          strokeLinecap="round"
        />
        <ellipse cx={70} cy={52} rx={36} ry={20} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.75} />
        {/* 3 legs */}
        <line x1={48} y1={66} x2={30} y2={96} stroke={GLASS_STROKE} strokeWidth={1.75} />
        <line x1={38} y1={60} x2={22} y2={92} stroke={GLASS_STROKE} strokeWidth={1.75} />
        <line x1={65} y1={72} x2={65} y2={96} stroke={GLASS_STROKE} strokeWidth={1.75} />
        <line x1={75} y1={72} x2={75} y2={96} stroke={GLASS_STROKE} strokeWidth={1.75} />
        <line x1={92} y1={66} x2={110} y2={96} stroke={GLASS_STROKE} strokeWidth={1.75} />
        <line x1={102} y1={60} x2={118} y2={92} stroke={GLASS_STROKE} strokeWidth={1.75} />

        {/* Inlet neck + female joint */}
        <g transform="translate(36, 18) rotate(-60)">
          <GroundJoint cx={0} y={0} topWidth={15} height={12} direction="female-up" jointSize={joint} prefix={prefix} />
        </g>
        {/* Vacuum barb */}
        <line x1={102} y1={42} x2={116} y2={36} stroke={GLASS_STROKE} strokeWidth={3.5} />
        <HoseBarb x={116} y={36} angle={0} length={12} />

        {/* 3 lower male joints */}
        <g transform="translate(26, 104) rotate(22)">
          <GroundJoint cx={0} y={0} topWidth={14} height={11} direction="male-down" jointSize={joint} prefix={prefix} />
        </g>
        <GroundJoint cx={70} y={106} topWidth={14} height={11} direction="male-down" jointSize={joint} prefix={prefix} />
        <g transform="translate(114, 104) rotate(-22)">
          <GroundJoint cx={0} y={0} topWidth={14} height={11} direction="male-down" jointSize={joint} prefix={prefix} />
        </g>
      </g>
    );
  },
};

// 5. Adaptador de entrada de gas con llave PTFE
const gasInletAdapter: EquipmentRendererEntry = {
  def: {
    type: 'gas-inlet-adapter',
    name: 'Adaptador entrada de gas (con llave PTFE)',
    shortName: 'Entrada de gas',
    category: 'distillation',
    tags: ['adaptador', 'gas', 'vacio', 'ptfe', 'llave', 'schlenk', 'nitrogeno', 'argon', 'esmerilado'],
    description:
      'Adaptador esmerilado con llave de paso de PTFE y oliva lateral para purga de gas inerte o toma de vacío.',
    defaultParams: { jointSize: '24/40', valveOpen: 100 },
    paramSchema: [
      { key: 'jointSize', label: 'Esmerilado macho', control: 'select', options: JOINT_OPTIONS_STD },
      {
        key: 'valveOpen',
        label: 'Llave PTFE',
        control: 'select',
        options: [
          { value: 100, label: 'Abierta' },
          { value: 0, label: 'Cerrada' },
        ],
      },
    ],
    getSize: () => ({ width: 74, height: 84 }),
    getPorts: (p) => [
      { id: 'bottom', label: 'Cono macho', x: 28, y: 76, angle: 90, kind: 'ground-joint-male', role: 'gas', jointSize: (p.jointSize ?? '24/40') as JointSize },
      { id: 'side', label: 'Oliva gas / vacío', x: 66, y: 24, angle: 0, kind: 'hose-barb', role: 'gas' },
    ],
    meta: { isValve: true },
  },
  render: (p, _uid, prefix) => {
    const open = (p.valveOpen ?? 100) > 0;
    return (
      <g>
        <path d="M 22 66 L 22 24 Q 22 18 30 18 L 54 18 L 54 30 L 34 30 L 34 66 Z" fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.6} strokeLinejoin="round" />
        <HoseBarb x={54} y={24} angle={0} length={12} />
        {/* PTFE stopcock body */}
        <circle cx={28} cy={46} r={8} fill="#f8fafc" stroke={GLASS_STROKE} strokeWidth={1.4} />
        <rect
          x={open ? 25.5 : 17}
          y={open ? 35 : 43.5}
          width={open ? 5 : 22}
          height={open ? 22 : 5}
          rx={2.5}
          fill={open ? '#0284c7' : '#ef4444'}
          stroke={GLASS_STROKE}
          strokeWidth={1.1}
        />
        <GroundJoint cx={28} y={76} topWidth={16} height={13} direction="male-down" jointSize={p.jointSize} prefix={prefix} />
      </g>
    );
  },
};

// 6. Rampa de filtración múltiple (3 puestos)
const filterFlaskManifold: EquipmentRendererEntry = {
  def: {
    type: 'filter-flask-manifold',
    name: 'Rampa de filtración múltiple (3 puestos)',
    shortName: 'Rampa filtración 3x',
    category: 'separation',
    tags: ['filtracion', 'rampa', 'manifold', 'microbiologia', 'membrana', 'vacio', 'acero', 'esteril'],
    description:
      'Colector de acero inoxidable de 3 embudos con válvulas individuales para filtración microbiológica o analítica por membrana.',
    defaultParams: { liquidLevel: 35, liquidColor: '#38bdf8', valveOpen: 100 },
    paramSchema: [
      { key: 'liquidLevel', label: 'Nivel en copas', control: 'range', min: 0, max: 85, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color de muestra', control: 'color' },
      {
        key: 'valveOpen',
        label: 'Llaves de puestos',
        control: 'select',
        options: [
          { value: 100, label: 'Todas abiertas' },
          { value: 50, label: 'Parcial' },
          { value: 0, label: 'Cerradas' },
        ],
      },
    ],
    getSize: () => ({ width: 196, height: 114 }),
    getPorts: () => [
      { id: 'cup-1', label: 'Copa 1', x: 48, y: 14, angle: 270, kind: 'process-in', role: 'liquid' },
      { id: 'cup-2', label: 'Copa 2', x: 98, y: 14, angle: 270, kind: 'process-in', role: 'liquid' },
      { id: 'cup-3', label: 'Copa 3', x: 148, y: 14, angle: 270, kind: 'process-in', role: 'liquid' },
      { id: 'vacuum', label: 'Salida a bomba vacío', x: 188, y: 78, angle: 0, kind: 'hose-barb', role: 'vacuum' },
      { id: 'drain', label: 'Purga / Venteo', x: 8, y: 78, angle: 180, kind: 'hose-barb', role: 'vent' },
    ],
    meta: { isVessel: true },
  },
  render: (p, _uid, prefix) => {
    const level = p.liquidLevel ?? 35;
    const col = p.liquidColor ?? '#38bdf8';
    const open = (p.valveOpen ?? 100) > 0;
    const xs = [48, 98, 148];
    const liqH = (30 * level) / 100;
    return (
      <g>
        {/* Horizontal stainless manifold rail */}
        <rect x={20} y={70} width={156} height={16} rx={5} fill={`url(#${prefix}-metal-v)`} stroke={METAL_STROKE} strokeWidth={1.6} />
        {/* Legs */}
        <rect x={30} y={86} width={10} height={18} rx={2} fill="#475569" stroke={METAL_STROKE} strokeWidth={1.2} />
        <rect x={156} y={86} width={10} height={18} rx={2} fill="#475569" stroke={METAL_STROKE} strokeWidth={1.2} />
        <line x1={22} y1={104} x2={174} y2={104} stroke={METAL_STROKE} strokeWidth={2.2} strokeLinecap="round" />

        <HoseBarb x={176} y={78} angle={0} length={12} />
        <HoseBarb x={20} y={78} angle={180} length={12} />

        {/* 3 filtration cups */}
        {xs.map((cx, i) => (
          <g key={i}>
            {liqH > 0 && (
              <rect x={cx - 14} y={46 - liqH} width={28} height={liqH} fill={col} fillOpacity={0.55} />
            )}
            <path d={`M ${cx - 16} 14 L ${cx + 16} 14 L ${cx + 13} 48 L ${cx - 13} 48 Z`} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
            {/* Membrane filter disc */}
            <rect x={cx - 15} y={48} width={30} height={4} rx={1.5} fill="#e2e8f0" stroke={METAL_STROKE} strokeWidth={1.1} />
            <rect x={cx - 4} y={52} width={8} height={18} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.2} />
            {/* Individual valve handle */}
            <circle cx={cx} cy={62} r={4} fill={open ? '#0ea5e9' : '#ef4444'} stroke={METAL_STROKE} strokeWidth={1} />
          </g>
        ))}
      </g>
    );
  },
};

// 7. Agitador de mesada (Magnético / Vórtex / Shaker orbital)
const magneticStirrer: EquipmentRendererEntry = {
  def: {
    type: 'magnetic-stirrer',
    name: 'Agitador de mesada (Magnético / Vórtex / Orbital)',
    shortName: 'Agitador mesada',
    category: 'support',
    tags: ['agitador', 'magnetico', 'vortex', 'shaker', 'orbital', 'mezcla', 'soporte', 'laboratorio'],
    description:
      'Equipo de agitación sin calentamiento: agitador magnético compacto, agitador vórtex para tubos o shaker orbital.',
    defaultParams: { variant: 'magnetic', isOn: true, rpm: 600 },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de agitador',
        control: 'select',
        options: [
          { value: 'magnetic', label: 'Agitador magnético compacto' },
          { value: 'vortex', label: 'Agitador Vórtex (tubos)' },
          { value: 'orbital', label: 'Shaker orbital (Erlenmeyers)' },
        ],
      },
      { key: 'isOn', label: 'Encendido', control: 'toggle' },
      { key: 'rpm', label: 'Velocidad (RPM)', control: 'range', min: 50, max: 2500, step: 50, unit: ' RPM' },
    ],
    getSize: (p) => {
      if (p.variant === 'orbital') return { width: 140, height: 78 };
      if (p.variant === 'vortex') return { width: 92, height: 86 };
      return { width: 118, height: 64 };
    },
    getPorts: (p) => {
      if (p.variant === 'orbital') return [{ id: 'platform', label: 'Plataforma orbital', x: 70, y: 14, angle: 270, kind: 'clamp' }];
      if (p.variant === 'vortex') return [{ id: 'cup', label: 'Copa de goma', x: 46, y: 14, angle: 270, kind: 'clamp' }];
      return [{ id: 'top', label: 'Superficie de agitación', x: 59, y: 12, angle: 270, kind: 'clamp' }];
    },
    meta: { isSupport: true },
  },
  render: (p, _uid, prefix) => {
    const on = p.isOn !== false;
    if (p.variant === 'vortex') {
      return (
        <g>
          {/* Rubber cup head */}
          <path d="M 32 14 Q 46 22 60 14 L 56 30 L 36 30 Z" fill={`url(#${prefix}-rubber)`} stroke={METAL_STROKE} strokeWidth={1.5} />
          <path d="M 20 34 L 72 34 L 84 74 Q 84 80 76 80 L 16 80 Q 8 80 8 74 Z" fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.6} />
          <rect x={26} y={48} width={40} height={16} rx={4} fill="#0f172a" />
          <text x={46} y={59} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={on ? '#38bdf8' : '#64748b'}>
            {on ? `${p.rpm ?? 1800}` : 'OFF'}
          </text>
          <circle cx={72} cy={68} r={4.5} fill={on ? '#22c55e' : '#64748b'} />
        </g>
      );
    }
    if (p.variant === 'orbital') {
      return (
        <g>
          {/* Orbital shaker tray */}
          <rect x={12} y={14} width={116} height={10} rx={3} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.5} />
          <line x1={26} y1={24} x2={26} y2={34} stroke={METAL_STROKE} strokeWidth={2.5} />
          <line x1={114} y1={24} x2={114} y2={34} stroke={METAL_STROKE} strokeWidth={2.5} />
          <rect x={18} y={34} width={104} height={36} rx={7} fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.6} />
          <rect x={28} y={44} width={52} height={16} rx={3} fill="#0f172a" />
          <text x={54} y={55} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={on ? '#34d399' : '#64748b'}>
            {on ? `${p.rpm ?? 180} RPM` : 'STOP'}
          </text>
          <circle cx={96} cy={52} r={6} fill="#cbd5e1" stroke={METAL_STROKE} strokeWidth={1.2} />
          <circle cx={112} cy={52} r={3.5} fill={on ? '#22c55e' : '#64748b'} />
        </g>
      );
    }
    return (
      <g>
        <rect x={16} y={10} width={86} height={10} rx={4} fill={`url(#${prefix}-ceramic)`} stroke={METAL_STROKE} strokeWidth={1.5} />
        <path d="M 12 20 L 106 20 L 112 52 Q 112 58 104 58 L 14 58 Q 6 58 6 52 Z" fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.6} />
        <rect x={22} y={30} width={44} height={16} rx={3} fill="#0f172a" />
        <text x={44} y={41} textAnchor="middle" fontSize={8} fontWeight={700} fill={on ? '#38bdf8' : '#64748b'}>
          {on ? `${p.rpm ?? 600}` : 'OFF'}
        </text>
        <circle cx={84} cy={38} r={7} fill="#cbd5e1" stroke={METAL_STROKE} strokeWidth={1.3} />
        <line x1={84} y1={38} x2={88} y2={33} stroke="#0f172a" strokeWidth={1.5} strokeLinecap="round" />
        <circle cx={100} cy={38} r={3} fill={on ? '#22c55e' : '#64748b'} />
      </g>
    );
  },
};

// 8. Baño ultrasónico / Sonicador
const ultrasonicBath: EquipmentRendererEntry = {
  def: {
    type: 'ultrasonic-bath',
    name: 'Baño ultrasónico / Sonicador',
    shortName: 'Baño ultrasónico',
    category: 'support',
    tags: ['ultrasonico', 'sonicador', 'desgasificado', 'hplc', 'limpieza', 'cavitacion', 'acero'],
    description:
      'Baño de ultrasonido 40 kHz para desgasificación de solventes (HPLC), dispersión de muestras y limpieza de material.',
    defaultParams: { isOn: true, temperatureC: 30, liquidLevel: 70, liquidColor: '#bae6fd' },
    paramSchema: [
      { key: 'isOn', label: 'Ultrasonido activo', control: 'toggle' },
      { key: 'temperatureC', label: 'Temperatura baño (°C)', control: 'number', min: 15, max: 80, step: 5, unit: '°C' },
      { key: 'liquidLevel', label: 'Nivel agua', control: 'range', min: 20, max: 90, step: 5, unit: '%' },
    ],
    getSize: () => ({ width: 156, height: 96 }),
    getPorts: () => [
      { id: 'top', label: 'Cesta / Cuba', x: 78, y: 16, angle: 270, kind: 'clamp' },
      { id: 'drain', label: 'Drenaje', x: 148, y: 68, angle: 0, kind: 'hose-barb', role: 'liquid' },
    ],
    meta: { isSupport: true },
  },
  render: (p, _uid, prefix) => {
    const on = p.isOn !== false;
    return (
      <g>
        {/* Outer stainless body */}
        <rect x={10} y={18} width={130} height={70} rx={8} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.7} />
        {/* Inner bath cavity opening */}
        <rect x={20} y={12} width={110} height={12} rx={4} fill="#e0f2fe" stroke={METAL_STROKE} strokeWidth={1.4} />
        {/* Ultrasonic wave ripples when on */}
        {on && (
          <g stroke="#0284c7" strokeWidth={1.3} fill="none" strokeOpacity={0.8}>
            <path d="M 46 18 Q 54 14 62 18 T 78 18 T 94 18 T 110 18" />
          </g>
        )}
        {/* Digital control panel */}
        <rect x={24} y={38} width={102} height={38} rx={6} fill="#1e293b" stroke="#475569" strokeWidth={1.2} />
        <rect x={32} y={46} width={56} height={22} rx={3} fill="#0f172a" />
        <text x={60} y={56} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={on ? '#38bdf8' : '#64748b'}>
          {on ? '40 kHz ON' : 'STANDBY'}
        </text>
        <text x={60} y={65} textAnchor="middle" fontSize={7.5} fill="#94a3b8">
          {p.temperatureC ?? 30} °C
        </text>
        <circle cx={108} cy={57} r={7} fill={on ? '#0ea5e9' : '#475569'} />
        <HoseBarb x={140} y={68} angle={0} length={8} />
      </g>
    );
  },
};

// 9. Instrumento óptico / térmico (Refractómetro Abbe / Polarímetro / Punto de fusión)
const refractometer: EquipmentRendererEntry = {
  def: {
    type: 'refractometer',
    name: 'Instrumento analítico (Refractómetro / Polarímetro / P. Fusión)',
    shortName: 'Refractómetro / P.F.',
    category: 'measurement',
    tags: ['refractometro', 'abbe', 'polarimetro', 'punto de fusion', 'optico', 'indice refraccion', 'medicion'],
    description:
      'Equipo de caracterización física: refractómetro de Abbe, polarímetro digital o determinador de punto de fusión capilar.',
    defaultParams: { variant: 'abbe', temperatureC: 20, isOn: true },
    paramSchema: [
      {
        key: 'variant',
        label: 'Instrumento',
        control: 'select',
        options: [
          { value: 'abbe', label: 'Refractómetro digital / Abbe' },
          { value: 'polarimeter', label: 'Polarímetro óptico' },
          { value: 'melting-point', label: 'Aparato de punto de fusión' },
        ],
      },
      { key: 'temperatureC', label: 'Temperatura (°C)', control: 'number', min: 10, max: 350, step: 1, unit: '°C' },
      { key: 'isOn', label: 'Encendido', control: 'toggle' },
    ],
    getSize: (p) => (p.variant === 'polarimeter' ? { width: 160, height: 88 } : { width: 118, height: 104 }),
    getPorts: (p) => [
      {
        id: 'sample',
        label: p.variant === 'melting-point' ? 'Porta-capilares' : 'Celda / Prisma de muestra',
        x: p.variant === 'polarimeter' ? 80 : 59,
        y: 26,
        angle: 270,
        kind: 'probe',
        role: 'probe',
      },
    ],
    meta: { isProbe: true },
  },
  render: (p, _uid, prefix) => {
    const on = p.isOn !== false;
    if (p.variant === 'polarimeter') {
      return (
        <g>
          <rect x={10} y={56} width={140} height={24} rx={5} fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.6} />
          {/* Optical sample tube */}
          <rect x={36} y={24} width={88} height={18} rx={9} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
          <rect x={16} y={20} width={22} height={36} rx={4} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.4} />
          <rect x={122} y={20} width={22} height={36} rx={4} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.4} />
          <line x1={38} y1={33} x2={122} y2={33} stroke="#f59e0b" strokeWidth={1.4} strokeDasharray="4 2" />
          <rect x={50} y={61} width={60} height={14} rx={3} fill="#0f172a" />
          <text x={80} y={71} textAnchor="middle" fontSize={8} fontWeight={700} fill={on ? '#38bdf8' : '#64748b'}>
            {on ? '+52.7° [α]' : 'OFF'}
          </text>
        </g>
      );
    }
    if (p.variant === 'melting-point') {
      return (
        <g>
          <path d="M 16 96 L 102 96 L 96 42 L 22 42 Z" fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.6} strokeLinejoin="round" />
          {/* Viewing magnifier + capillary tubes */}
          <rect x={44} y={14} width={30} height={28} rx={4} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.4} />
          <line x1={53} y1={10} x2={53} y2={36} stroke={GLASS_STROKE} strokeWidth={1.4} />
          <line x1={59} y1={10} x2={59} y2={36} stroke={GLASS_STROKE} strokeWidth={1.4} />
          <line x1={65} y1={10} x2={65} y2={36} stroke={GLASS_STROKE} strokeWidth={1.4} />
          <rect x={28} y={54} width={62} height={22} rx={4} fill="#0f172a" />
          <text x={59} y={68} textAnchor="middle" fontSize={9.5} fontWeight={700} fill={on ? '#fb923c' : '#64748b'}>
            {on ? `${p.temperatureC ?? 122} °C` : 'OFF'}
          </text>
        </g>
      );
    }
    // Abbe / Digital Refractometer
    return (
      <g>
        <path d="M 14 96 L 104 96 L 96 44 L 22 44 Z" fill={`url(#${prefix}-ceramic)`} stroke={METAL_STROKE} strokeWidth={1.6} strokeLinejoin="round" />
        {/* Prism lid */}
        <path d="M 38 44 L 46 22 L 72 22 L 80 44 Z" fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.5} />
        <ellipse cx={59} cy={32} rx={9} ry={4} fill="#38bdf8" fillOpacity={0.55} stroke={GLASS_STROKE} strokeWidth={1.1} />
        <rect x={28} y={56} width={62} height={24} rx={4} fill="#0f172a" />
        <text x={59} y={67} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={on ? '#34d399' : '#64748b'}>
          {on ? 'nD 1.3330' : 'OFF'}
        </text>
        <text x={59} y={76} textAnchor="middle" fontSize={7} fill="#94a3b8">
          {p.temperatureC ?? 20} °C
        </text>
      </g>
    );
  },
};

// 10. Bomba dosificadora (Peristáltica / Bomba de jeringa)
const peristalticPump: EquipmentRendererEntry = {
  def: {
    type: 'peristaltic-pump',
    name: 'Bomba dosificadora (Peristáltica / Jeringa)',
    shortName: 'Bomba peristáltica',
    category: 'support',
    tags: ['bomba', 'peristaltica', 'jeringa', 'dosificacion', 'flujo', 'bioproceso', 'laboratorio'],
    description:
      'Bomba de precisión sin contacto fluido-rotor (peristáltica de rodillos) o bomba de jeringa para dosificación controlada.',
    defaultParams: { variant: 'peristaltic', isOn: true, rpm: 60 },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de bomba',
        control: 'select',
        options: [
          { value: 'peristaltic', label: 'Bomba peristáltica (rodillos)' },
          { value: 'syringe', label: 'Bomba de jeringa (dosing)' },
        ],
      },
      { key: 'isOn', label: 'Activa', control: 'toggle' },
      { key: 'rpm', label: 'Velocidad / Caudal', control: 'range', min: 1, max: 300, step: 5, unit: ' RPM' },
    ],
    getSize: (p) => (p.variant === 'syringe' ? { width: 148, height: 76 } : { width: 118, height: 98 }),
    getPorts: (p) => {
      if (p.variant === 'syringe') {
        return [{ id: 'out', label: 'Salida dosificación', x: 140, y: 24, angle: 0, kind: 'hose-barb', role: 'liquid' }];
      }
      return [
        { id: 'in', label: 'Succión (tubo)', x: 10, y: 38, angle: 180, kind: 'hose-barb', role: 'liquid' },
        { id: 'out', label: 'Descarga (tubo)', x: 108, y: 38, angle: 0, kind: 'hose-barb', role: 'liquid' },
      ];
    },
    meta: { isPump: true },
  },
  render: (p, _uid, prefix) => {
    const on = p.isOn !== false;
    if (p.variant === 'syringe') {
      return (
        <g>
          {/* Base chassis */}
          <rect x={10} y={40} width={118} height={28} rx={5} fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.6} />
          {/* Pusher block + syringe barrel */}
          <rect x={20} y={14} width={10} height={26} rx={2} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.4} />
          <line x1={30} y1={24} x2={58} y2={24} stroke={METAL_STROKE} strokeWidth={3} />
          <rect x={54} y={14} width={66} height={20} rx={3} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
          <rect x={60} y={16} width={44} height={16} fill="#38bdf8" fillOpacity={0.55} />
          <line x1={120} y1={24} x2={132} y2={24} stroke={GLASS_STROKE} strokeWidth={2.5} />
          <HoseBarb x={130} y={24} angle={0} length={10} />
          <rect x={24} y={47} width={64} height={14} rx={3} fill="#0f172a" />
          <text x={56} y={57} textAnchor="middle" fontSize={7.5} fontWeight={700} fill={on ? '#34d399' : '#64748b'}>
            {on ? `${(p.rpm ?? 60) / 10} mL/min` : 'PAUSA'}
          </text>
          <circle cx={108} cy={54} r={4} fill={on ? '#22c55e' : '#64748b'} />
        </g>
      );
    }
    return (
      <g>
        {/* Base drive */}
        <rect x={14} y={56} width={90} height={36} rx={6} fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.6} />
        <rect x={24} y={64} width={48} height={18} rx={3} fill="#0f172a" />
        <text x={48} y={76} textAnchor="middle" fontSize={8} fontWeight={700} fill={on ? '#38bdf8' : '#64748b'}>
          {on ? `${p.rpm ?? 60} RPM` : 'OFF'}
        </text>
        <circle cx={88} cy={73} r={5} fill={on ? '#22c55e' : '#64748b'} />

        {/* Peristaltic roller head */}
        <circle cx={59} cy={34} r={24} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.7} />
        <path d="M 16 38 L 36 38 A 20 20 0 0 1 82 38 L 102 38" fill="none" stroke="#0ea5e9" strokeWidth={4.2} strokeLinecap="round" />
        <circle cx={59} cy={34} r={14} fill="#1e293b" stroke={METAL_STROKE} strokeWidth={1.2} />
        {[0, 120, 240].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return <circle key={deg} cx={59 + Math.cos(rad) * 9} cy={34 + Math.sin(rad) * 9} r={3.5} fill="#e2e8f0" />;
        })}
        <HoseBarb x={20} y={38} angle={180} length={10} />
        <HoseBarb x={98} y={38} angle={0} length={10} />
      </g>
    );
  },
};

// 11. Estación de seguridad (Ducha y lavaojos / Extintor / Kit derrames)
const safetyStation: EquipmentRendererEntry = {
  def: {
    type: 'safety-station',
    name: 'Estación de seguridad (Ducha / Extintor / Kit derrames)',
    shortName: 'Seguridad lab.',
    category: 'support',
    tags: ['seguridad', 'ducha', 'lavaojos', 'extintor', 'emergencia', 'derrames', 'higiene'],
    description:
      'Equipamiento de seguridad para planos y guías docentes: ducha de emergencia con lavaojos, extintor CO₂ o kit antiderrames.',
    defaultParams: { variant: 'shower-eyewash' },
    paramSchema: [
      {
        key: 'variant',
        label: 'Elemento de seguridad',
        control: 'select',
        options: [
          { value: 'shower-eyewash', label: 'Ducha + Lavaojos de emergencia' },
          { value: 'extinguisher', label: 'Extintor CO₂ / ABC' },
          { value: 'spill-kit', label: 'Kit de control de derrames' },
        ],
      },
    ],
    getSize: (p) => {
      if (p.variant === 'extinguisher') return { width: 72, height: 124 };
      if (p.variant === 'spill-kit') return { width: 96, height: 108 };
      return { width: 98, height: 190 };
    },
    getPorts: (p) =>
      p.variant === 'shower-eyewash'
        ? [{ id: 'water-in', label: 'Red de agua potable', x: 46, y: 12, angle: 270, kind: 'process-in', role: 'generic' }]
        : [],
    meta: { isSupport: true },
  },
  render: (p, _uid, prefix) => {
    if (p.variant === 'extinguisher') {
      return (
        <g>
          <rect x={20} y={34} width={32} height={78} rx={12} fill="#dc2626" stroke={METAL_STROKE} strokeWidth={1.7} />
          <rect x={24} y={54} width={24} height={26} rx={3} fill="#ffffff" fillOpacity={0.92} />
          <text x={36} y={70} textAnchor="middle" fontSize={8.5} fontWeight={800} fill="#dc2626">
            CO₂
          </text>
          {/* Valve + horn */}
          <rect x={31} y={20} width={10} height={14} rx={2} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.3} />
          <path d="M 36 22 L 54 16 M 36 26 L 14 48 L 8 72" fill="none" stroke="#1e293b" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="4,72 16,72 12,86 6,86" fill="#1e293b" />
        </g>
      );
    }
    if (p.variant === 'spill-kit') {
      return (
        <g>
          <rect x={16} y={24} width={64} height={74} rx={8} fill="#eab308" stroke={METAL_STROKE} strokeWidth={1.7} />
          <rect x={12} y={16} width={72} height={12} rx={4} fill="#ca8a04" stroke={METAL_STROKE} strokeWidth={1.5} />
          <rect x={24} y={44} width={48} height={34} rx={5} fill="#ffffff" fillOpacity={0.95} />
          <text x={48} y={59} textAnchor="middle" fontSize={8} fontWeight={800} fill="#0f172a">
            KIT
          </text>
          <text x={48} y={70} textAnchor="middle" fontSize={7} fontWeight={700} fill="#b45309">
            DERRAMES
          </text>
        </g>
      );
    }
    // Emergency shower + eyewash
    return (
      <g>
        {/* Main green safety pipe */}
        <line x1={46} y1={14} x2={46} y2={176} stroke="#16a34a" strokeWidth={6} strokeLinecap="round" />
        <rect x={28} y={174} width={36} height={8} rx={3} fill="#15803d" stroke={METAL_STROKE} strokeWidth={1.3} />
        {/* Overhead shower head */}
        <line x1={46} y1={28} x2={74} y2={28} stroke="#16a34a" strokeWidth={5} />
        <polygon points="62,36 86,36 78,28 70,28" fill="#facc15" stroke={METAL_STROKE} strokeWidth={1.3} />
        {/* Pull triangle handle */}
        <line x1={62} y1={28} x2={62} y2={70} stroke={METAL_STROKE} strokeWidth={1.8} />
        <polygon points="55,70 69,70 62,82" fill="none" stroke="#eab308" strokeWidth={2.2} />
        {/* Eyewash bowl */}
        <line x1={46} y1={116} x2={26} y2={116} stroke="#16a34a" strokeWidth={4.5} />
        <path d="M 10 106 Q 26 124 42 106 Z" fill="#facc15" stroke={METAL_STROKE} strokeWidth={1.4} />
        <circle cx={21} cy={104} r={2.2} fill="#0ea5e9" />
        <circle cx={31} cy={104} r={2.2} fill="#0ea5e9" />
      </g>
    );
  },
};

// 12. Microplaca 96 pocillos (ELISA / PCR / Cultivo)
const microplate: EquipmentRendererEntry = {
  def: {
    type: 'microplate',
    name: 'Microplaca 96 pocillos (ELISA / PCR)',
    shortName: 'Microplaca 96',
    category: 'glassware',
    tags: ['microplaca', '96 pocillos', 'elisa', 'pcr', 'plastico', 'bioquimica', 'ensayo', 'placa'],
    description:
      'Microplaca estándar SBS de 96 pocillos (8×12) para ensayos colorimétricos ELISA, PCR o cultivo celular.',
    defaultParams: { variant: 'elisa', liquidColor: '#38bdf8' },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de ensayo',
        control: 'select',
        options: [
          { value: 'elisa', label: 'ELISA (gradiente colorimétrico)' },
          { value: 'pcr', label: 'Placa PCR 96 pocillos' },
          { value: 'cell-culture', label: 'Cultivo celular (rojo fenol)' },
        ],
      },
      { key: 'liquidColor', label: 'Color de reactivo', control: 'color' },
    ],
    getSize: () => ({ width: 132, height: 88 }),
    getPorts: () => [
      { id: 'top', label: 'Pocillos (pipeteo)', x: 66, y: 44, angle: 270, kind: 'probe', role: 'liquid' },
    ],
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p) => {
    const baseColor =
      p.variant === 'cell-culture' ? '#ec4899' : p.variant === 'pcr' ? '#8b5cf6' : p.liquidColor ?? '#38bdf8';
    const wells: React.ReactNode[] = [];
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 10; c++) {
        const op = p.variant === 'elisa' ? Math.max(0.15, 0.9 - c * 0.08) : 0.6;
        wells.push(
          <circle
            key={`${r}-${c}`}
            cx={22 + c * 9.8}
            cy={20 + r * 9.5}
            r={3.2}
            fill={baseColor}
            fillOpacity={op}
            stroke={GLASS_STROKE}
            strokeWidth={0.7}
          />,
        );
      }
    }
    return (
      <g>
        <rect x={8} y={8} width={116} height={72} rx={6} fill="#f8fafc" fillOpacity={0.9} stroke={GLASS_STROKE} strokeWidth={1.6} />
        <polygon points="8,18 18,8 8,8" fill="#cbd5e1" stroke={GLASS_STROKE} strokeWidth={1} />
        {wells}
      </g>
    );
  },
};

// 13. Purificador / Destilador de agua (Milli-Q / Destilador vidrio)
const waterPurifier: EquipmentRendererEntry = {
  def: {
    type: 'water-purifier',
    name: 'Purificador de agua (Ultrapura Milli-Q / Destilador)',
    shortName: 'Purificador agua',
    category: 'separation',
    tags: ['agua', 'destilador', 'ultrapura', 'milliq', 'desionizador', 'osmosis', 'purificador'],
    description:
      'Sistema de obtención de agua destilada o ultrapura Tipo I (18,2 MΩ·cm) para preparación de reactivos y HPLC.',
    defaultParams: { variant: 'ultrapure', isOn: true },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tecnología',
        control: 'select',
        options: [
          { value: 'ultrapure', label: 'Purificador Ultrapura (Tipo I)' },
          { value: 'glass-distiller', label: 'Destilador de agua de mesada' },
        ],
      },
      { key: 'isOn', label: 'En servicio', control: 'toggle' },
    ],
    getSize: () => ({ width: 132, height: 146 }),
    getPorts: () => [
      { id: 'feed', label: 'Entrada agua de red', x: 8, y: 112, angle: 180, kind: 'hose-barb', role: 'generic' },
      { id: 'pure-out', label: 'Salida agua purificada', x: 124, y: 84, angle: 0, kind: 'hose-barb', role: 'liquid' },
      { id: 'drain', label: 'Rechazo / Drenaje', x: 8, y: 130, angle: 180, kind: 'hose-barb', role: 'liquid' },
    ],
    meta: { isWaterSource: true },
  },
  render: (p, _uid, prefix) => {
    const on = p.isOn !== false;
    return (
      <g>
        <rect x={18} y={14} width={78} height={124} rx={8} fill={`url(#${prefix}-ceramic)`} stroke={METAL_STROKE} strokeWidth={1.7} />
        {/* Front display */}
        <rect x={28} y={26} width={58} height={32} rx={5} fill="#0f172a" />
        <text x={57} y={40} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={on ? '#38bdf8' : '#64748b'}>
          {p.variant === 'ultrapure' ? (on ? '18.2 MΩ' : 'OFF') : on ? 'DESTIL.' : 'OFF'}
        </text>
        <text x={57} y={51} textAnchor="middle" fontSize={7} fill="#94a3b8">
          {p.variant === 'ultrapure' ? 'TIPO I H₂O' : '4 L/h'}
        </text>
        {/* Filter cartridge window */}
        <rect x={32} y={70} width={22} height={52} rx={4} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.3} />
        <rect x={60} y={70} width={22} height={52} rx={4} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.3} />
        {/* Dispensing arm */}
        <path d="M 96 42 L 112 42 Q 116 42 116 50 L 116 84" fill="none" stroke={METAL_STROKE} strokeWidth={4} strokeLinecap="round" />
        <HoseBarb x={114} y={84} angle={0} length={10} />
        <HoseBarb x={18} y={112} angle={180} length={10} />
        <HoseBarb x={18} y={130} angle={180} length={10} />
      </g>
    );
  },
};

// 14. Rehervidor / Condensador de proceso (Kettle / Termosifón / Barométrico)
const reboilerKettle: EquipmentRendererEntry = {
  def: {
    type: 'reboiler-kettle',
    name: 'Rehervidor de proceso (Kettle / Termosifón / Barométrico)',
    shortName: 'Rehervidor Kettle',
    category: 'process',
    tags: ['rehervidor', 'kettle', 'termosifon', 'condensador', 'proceso', 'iso', 'destilacion', 'vapor'],
    description:
      'Equipo térmico ISO 10628 para fondo de columnas de destilación y vacío industrial (rehervidor tipo Kettle, termosifón o condensador barométrico).',
    defaultParams: { variant: 'kettle', temperatureC: 140 },
    paramSchema: [
      {
        key: 'variant',
        label: 'Configuración ISO',
        control: 'select',
        options: [
          { value: 'kettle', label: 'Rehervidor tipo Kettle' },
          { value: 'thermosyphon', label: 'Rehervidor termosifón vertical' },
          { value: 'barometric', label: 'Condensador barométrico (contacto directo)' },
        ],
      },
      { key: 'temperatureC', label: 'Temperatura servicio (°C)', control: 'number', min: 20, max: 450, step: 5, unit: '°C' },
    ],
    getSize: (p) => {
      if (p.variant === 'thermosyphon') return { width: 96, height: 144 };
      if (p.variant === 'barometric') return { width: 106, height: 150 };
      return { width: 162, height: 96 };
    },
    getPorts: (p) => {
      if (p.variant === 'thermosyphon') {
        return [
          { id: 'in', label: 'Líquido fondo columna', x: 48, y: 136, angle: 90, kind: 'process-in', role: 'liquid' },
          { id: 'out', label: 'Retorno bifásico vapor', x: 48, y: 8, angle: 270, kind: 'process-out', role: 'vapor' },
          { id: 'steam-in', label: 'Vapor calefacción', x: 10, y: 42, angle: 180, kind: 'process-in', role: 'vapor' },
          { id: 'cond-out', label: 'Condensado', x: 86, y: 102, angle: 0, kind: 'process-out', role: 'liquid' },
        ];
      }
      if (p.variant === 'barometric') {
        return [
          { id: 'vapor-in', label: 'Entrada vapor', x: 10, y: 88, angle: 180, kind: 'process-in', role: 'vapor' },
          { id: 'water-in', label: 'Agua aspersión', x: 10, y: 36, angle: 180, kind: 'process-in', role: 'coolant-in' },
          { id: 'vac-out', label: 'Incondensables a vacío', x: 53, y: 8, angle: 270, kind: 'process-out', role: 'vacuum' },
          { id: 'leg-out', label: 'Pierna barométrica', x: 53, y: 142, angle: 90, kind: 'process-out', role: 'liquid' },
        ];
      }
      return [
        { id: 'in', label: 'Alimentación líquido', x: 10, y: 60, angle: 180, kind: 'process-in', role: 'liquid' },
        { id: 'vapor-out', label: 'Vapor a columna', x: 94, y: 8, angle: 270, kind: 'process-out', role: 'vapor' },
        { id: 'bottoms', label: 'Producto de fondo', x: 152, y: 74, angle: 0, kind: 'process-out', role: 'liquid' },
      ];
    },
    meta: { isVessel: true },
  },
  render: (p, _uid, prefix) => {
    if (p.variant === 'thermosyphon') {
      return (
        <g>
          <rect x={24} y={24} width={48} height={96} rx={18} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.7} />
          <line x1={38} y1={38} x2={38} y2={106} stroke={METAL_STROKE} strokeWidth={1.2} />
          <line x1={48} y1={38} x2={48} y2={106} stroke={METAL_STROKE} strokeWidth={1.2} />
          <line x1={58} y1={38} x2={58} y2={106} stroke={METAL_STROKE} strokeWidth={1.2} />
          <line x1={48} y1={8} x2={48} y2={24} stroke={METAL_STROKE} strokeWidth={3} />
          <line x1={48} y1={120} x2={48} y2={136} stroke={METAL_STROKE} strokeWidth={3} />
          <line x1={10} y1={42} x2={24} y2={42} stroke="#ef4444" strokeWidth={2.6} />
          <line x1={72} y1={102} x2={86} y2={102} stroke="#0ea5e9" strokeWidth={2.6} />
        </g>
      );
    }
    if (p.variant === 'barometric') {
      return (
        <g>
          <path d="M 28 24 L 78 24 L 78 96 L 62 126 L 62 142 L 44 142 L 44 126 L 28 96 Z" fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.7} strokeLinejoin="round" />
          {/* Internal cascading baffles */}
          <line x1={28} y1={48} x2={60} y2={56} stroke={METAL_STROKE} strokeWidth={1.6} />
          <line x1={78} y1={68} x2={46} y2={76} stroke={METAL_STROKE} strokeWidth={1.6} />
          <line x1={10} y1={36} x2={36} y2={36} stroke="#0284c7" strokeWidth={2.6} />
          <line x1={10} y1={88} x2={28} y2={88} stroke="#ef4444" strokeWidth={2.6} />
          <line x1={53} y1={8} x2={53} y2={24} stroke={METAL_STROKE} strokeWidth={2.8} />
        </g>
      );
    }
    // Kettle reboiler silhouette
    return (
      <g>
        <path
          d="M 22 42 L 62 42 Q 74 22 96 22 L 132 22 A 20 30 0 0 1 132 82 L 22 82 Z"
          fill={`url(#${prefix}-metal-v)`}
          stroke={METAL_STROKE}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        {/* Internal U-tube bundle + weir */}
        <path d="M 24 54 L 96 54 A 8 8 0 0 1 96 70 L 24 70" fill="none" stroke="#ef4444" strokeWidth={2.2} />
        <line x1={116} y1={48} x2={116} y2={82} stroke={METAL_STROKE} strokeWidth={1.8} />
        <line x1={10} y1={60} x2={22} y2={60} stroke={METAL_STROKE} strokeWidth={3} />
        <line x1={94} y1={8} x2={94} y2={22} stroke={METAL_STROKE} strokeWidth={3} />
        <line x1={142} y1={74} x2={152} y2={74} stroke={METAL_STROKE} strokeWidth={3} />
      </g>
    );
  },
};

// 15. Liofilizador (Freeze Dryer)
const lyophilizer: EquipmentRendererEntry = {
  def: {
    type: 'lyophilizer',
    name: 'Liofilizador (Freeze Dryer)',
    shortName: 'Liofilizador',
    category: 'process',
    tags: ['liofilizador', 'freeze dryer', 'sublimacion', 'vacio', 'biotecnologia', 'secado', 'frio'],
    description:
      'Equipo de secado por sublimación a baja temperatura (-55 °C) y alto vacío con tambor colector y puertos de balón.',
    defaultParams: { temperatureC: -55, pressureBar: 0.05, isOn: true },
    paramSchema: [
      { key: 'isOn', label: 'En operación', control: 'toggle' },
      { key: 'temperatureC', label: 'Condensador (°C)', control: 'number', min: -85, max: 0, step: 5, unit: '°C' },
      { key: 'pressureBar', label: 'Vacío (mbar)', control: 'number', min: 0.01, max: 2, step: 0.01, unit: ' mbar' },
    ],
    getSize: () => ({ width: 148, height: 152 }),
    getPorts: () => [
      { id: 'flask-1', label: 'Puerto balón 1', x: 34, y: 24, angle: 225, kind: 'ground-joint-male', role: 'vacuum', jointSize: '24/40' },
      { id: 'flask-2', label: 'Puerto balón 2', x: 114, y: 24, angle: 315, kind: 'ground-joint-male', role: 'vacuum', jointSize: '24/40' },
      { id: 'vacuum', label: 'Conexión bomba vacío', x: 140, y: 122, angle: 0, kind: 'hose-barb', role: 'vacuum' },
    ],
    meta: { isColdTrap: true, isVessel: true },
  },
  render: (p, _uid, prefix) => {
    const on = p.isOn !== false;
    return (
      <g>
        {/* Transparent acrylic manifold drum */}
        <rect x={44} y={14} width={60} height={52} rx={8} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
        <line x1={44} y1={32} x2={34} y2={24} stroke={GLASS_STROKE} strokeWidth={5} strokeLinecap="round" />
        <line x1={104} y1={32} x2={114} y2={24} stroke={GLASS_STROKE} strokeWidth={5} strokeLinecap="round" />
        {/* Condenser coil inside */}
        <path d="M 58 24 Q 74 28 90 24 M 58 36 Q 74 40 90 36 M 58 48 Q 74 52 90 48" fill="none" stroke="#38bdf8" strokeWidth={2.2} />
        {/* Main refrigerated cabinet */}
        <rect x={16} y={66} width={116} height={78} rx={8} fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.7} />
        <rect x={28} y={78} width={92} height={36} rx={5} fill="#0f172a" />
        <text x={74} y={93} textAnchor="middle" fontSize={9} fontWeight={700} fill={on ? '#38bdf8' : '#64748b'}>
          {on ? `${p.temperatureC ?? -55} °C` : 'OFF'}
        </text>
        <text x={74} y={106} textAnchor="middle" fontSize={8} fill={on ? '#34d399' : '#64748b'}>
          {on ? `${p.pressureBar ?? 0.05} mbar` : 'STANDBY'}
        </text>
        <HoseBarb x={132} y={122} angle={0} length={8} />
      </g>
    );
  },
};

// 16. Digestor anaerobio / Biorreactor de membrana (MBR)
const anaerobicDigester: EquipmentRendererEntry = {
  def: {
    type: 'anaerobic-digester',
    name: 'Digestor anaerobio / Biorreactor MBR',
    shortName: 'Digestor / MBR',
    category: 'process',
    tags: ['digestor', 'anaerobio', 'biogas', 'metano', 'mbr', 'membrana', 'efluentes', 'biorreactor', 'ambiental'],
    description:
      'Unidades de bioproceso ambiental: digestor anaerobio productor de biogás (CH₄/CO₂) o biorreactor con membranas sumergidas (MBR).',
    defaultParams: { variant: 'anaerobic', liquidLevel: 65, liquidColor: '#84cc16', temperatureC: 37 },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de unidad',
        control: 'select',
        options: [
          { value: 'anaerobic', label: 'Digestor anaerobio (Biogás)' },
          { value: 'mbr', label: 'Biorreactor de membrana (MBR)' },
        ],
      },
      { key: 'temperatureC', label: 'Temperatura (°C)', control: 'number', min: 15, max: 60, step: 1, unit: '°C' },
      { key: 'liquidLevel', label: 'Nivel biomasa', control: 'range', min: 25, max: 85, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color lodo / sustrato', control: 'color' },
    ],
    getSize: (p) => (p.variant === 'mbr' ? { width: 156, height: 132 } : { width: 148, height: 156 }),
    getPorts: (p) => {
      if (p.variant === 'mbr') {
        return [
          { id: 'feed', label: 'Entrada efluente', x: 10, y: 56, angle: 180, kind: 'process-in', role: 'process' },
          { id: 'air-in', label: 'Aireación difusor', x: 10, y: 104, angle: 180, kind: 'process-in', role: 'gas' },
          { id: 'permeate', label: 'Permeado clarificado', x: 146, y: 36, angle: 0, kind: 'process-out', role: 'liquid' },
          { id: 'sludge', label: 'Purga de lodos', x: 146, y: 106, angle: 0, kind: 'process-out', role: 'liquid' },
        ];
      }
      return [
        { id: 'feed', label: 'Sustrato orgánico', x: 10, y: 112, angle: 180, kind: 'process-in', role: 'process' },
        { id: 'biogas', label: 'Salida Biogás (CH₄/CO₂)', x: 74, y: 12, angle: 270, kind: 'process-out', role: 'gas' },
        { id: 'digestate', label: 'Salida digestato', x: 138, y: 124, angle: 0, kind: 'process-out', role: 'liquid' },
      ];
    },
    meta: { isVessel: true },
  },
  render: (p, uid, prefix) => {
    if (p.variant === 'mbr') {
      const tankD = 'M 22 30 L 134 30 L 134 118 L 22 118 Z';
      return (
        <g>
          <ClippedLiquid clipId={`mbr-${uid}`} clipPathD={tankD} yTop={32} yBottom={118} level={p.liquidLevel ?? 72} color={p.liquidColor ?? '#14b8a6'} width={156} />
          <path d={tankD} fill={`url(#${prefix}-glass)`} stroke={METAL_STROKE} strokeWidth={1.8} />
          {/* Submerged membrane cassettes */}
          {[56, 74, 92, 110].map((x) => (
            <rect key={x} x={x} y={48} width={8} height={46} rx={2} fill="#f8fafc" stroke={METAL_STROKE} strokeWidth={1.2} />
          ))}
          <path d="M 60 48 L 60 36 L 146 36" fill="none" stroke="#0284c7" strokeWidth={2.5} />
          {/* Bottom air diffuser */}
          <line x1={10} y1={104} x2={122} y2={104} stroke="#38bdf8" strokeWidth={2.4} strokeDasharray="3 3" />
          <line x1={10} y1={56} x2={22} y2={56} stroke={METAL_STROKE} strokeWidth={3} />
          <line x1={134} y1={106} x2={146} y2={106} stroke={METAL_STROKE} strokeWidth={3} />
          <text x={78} y={129} textAnchor="middle" fontSize={8} fontWeight={700} fill="var(--lab-text, #1e293b)">
            MBR · MEMBRANAS SUMERGIDAS
          </text>
        </g>
      );
    }
    // Anaerobic biogas dome digester
    const domeD = 'M 22 64 A 52 38 0 0 1 126 64 L 126 138 L 22 138 Z';
    return (
      <g>
        <ClippedLiquid clipId={`dig-${uid}`} clipPathD={domeD} yTop={44} yBottom={138} level={p.liquidLevel ?? 65} color={p.liquidColor ?? '#65a30d'} width={148} />
        <path d={domeD} fill={`url(#${prefix}-metal)`} fillOpacity={0.35} stroke={METAL_STROKE} strokeWidth={1.9} strokeLinejoin="round" />
        <line x1={74} y1={12} x2={74} y2={28} stroke="#f59e0b" strokeWidth={3.2} />
        <line x1={10} y1={112} x2={22} y2={112} stroke={METAL_STROKE} strokeWidth={3} />
        <line x1={126} y1={124} x2={138} y2={124} stroke={METAL_STROKE} strokeWidth={3} />
        <text x={74} y={52} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="var(--lab-text, #1e293b)">
          BIOGÁS CH₄
        </text>
        <text x={74} y={150} textAnchor="middle" fontSize={8} fontWeight={600} fill="var(--lab-text, #334155)">
          DIGESTOR {p.temperatureC ?? 37}°C
        </text>
      </g>
    );
  },
};

export const EXTENDED_EQUIPMENT_ENTRIES: EquipmentRendererEntry[] = [
  flatBottomFlask,
  pearFlask,
  elbowAdapter,
  cowReceiver,
  gasInletAdapter,
  filterFlaskManifold,
  magneticStirrer,
  ultrasonicBath,
  refractometer,
  peristalticPump,
  safetyStation,
  microplate,
  waterPurifier,
  reboilerKettle,
  lyophilizer,
  anaerobicDigester,
];
