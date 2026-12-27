import type { EquipmentRendererEntry } from './glassware';
import { GLASS_STROKE, HoseBarb, METAL_STROKE } from './svgPrimitives';

// 1. Agitador mecánico superior (Overhead Stirrer)
const overheadStirrer: EquipmentRendererEntry = {
  def: {
    type: 'overhead-stirrer',
    name: 'Agitador mecánico superior',
    shortName: 'Agitador mecánico',
    category: 'support',
    tags: ['agitador', 'mecanico', 'helice', 'motor', 'rpm', 'mezclado', 'viscoso'],
    description: 'Motor superior con eje de acero inoxidable e impulsor intercambiable (hélice, paleta o ancla).',
    defaultParams: {
      variant: 'propeller',
      isOn: true,
      rpm: 450,
      heightScale: 1,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de impulsor',
        control: 'select',
        options: [
          { value: 'propeller', label: 'Hélice marina' },
          { value: 'paddle', label: 'Paleta plana' },
          { value: 'anchor', label: 'Ancla (alta viscosidad)' },
        ],
      },
      { key: 'isOn', label: 'Encendido', control: 'toggle' },
      { key: 'rpm', label: 'Velocidad (RPM)', control: 'number', min: 50, max: 2000, step: 50, unit: 'RPM' },
      { key: 'heightScale', label: 'Longitud de eje', control: 'range', min: 0.75, max: 1.5, step: 0.05, unit: 'x' },
    ],
    getSize: (p) => ({ width: 88, height: Math.round(210 * (p.heightScale ?? 1)) }),
    getPorts: () => [
      { id: 'clamp', label: 'Brazo a soporte universal', x: 8, y: 34, angle: 180, kind: 'clamp' },
    ],
  },
  render: (p, _uid, prefix) => {
    const h = Math.round(210 * (p.heightScale ?? 1));
    const isOn = p.isOn !== false;
    const tipY = h - 18;
    return (
      <g>
        {/* Mounting arm */}
        <rect x={8} y={30} width={22} height={8} rx={2} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.3} />
        {/* Overhead motor head */}
        <rect x={28} y={8} width={52} height={58} rx={8} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
        <rect x={35} y={16} width={38} height={18} rx={3} fill="#0f172a" />
        <text x={54} y={28.5} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={isOn ? '#38bdf8' : '#64748b'}>
          {isOn ? `${p.rpm ?? 450}` : 'OFF'}
        </text>
        <circle cx={54} cy={50} r={6} fill="#e2e8f0" stroke={GLASS_STROKE} strokeWidth={1.2} />
        {/* Chuck & vertical stainless shaft */}
        <rect x={48} y={66} width={12} height={12} rx={2} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.3} />
        <line x1={54} y1={78} x2={54} y2={tipY} stroke={METAL_STROKE} strokeWidth={3.2} strokeLinecap="round" />

        {/* Impeller geometry */}
        {p.variant === 'anchor' ? (
          <path d={`M 32 ${tipY - 22} L 32 ${tipY - 4} Q 54 ${tipY + 10} 76 ${tipY - 4} L 76 ${tipY - 22}`} fill="none" stroke={GLASS_STROKE} strokeWidth={3.2} strokeLinecap="round" />
        ) : p.variant === 'paddle' ? (
          <rect x={34} y={tipY - 12} width={40} height={12} rx={2} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
        ) : (
          <g>
            <ellipse cx={42} cy={tipY - 2} rx={12} ry={4.5} transform={`rotate(-14 42 ${tipY - 2})`} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.3} />
            <ellipse cx={66} cy={tipY - 2} rx={12} ry={4.5} transform={`rotate(14 66 ${tipY - 2})`} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.3} />
            <circle cx={54} cy={tipY - 2} r={3.5} fill={METAL_STROKE} />
          </g>
        )}
      </g>
    );
  },
};

// 2. Cilindro / Tubo de gas a presión (N2, Ar, O2, H2, CO2, Aire)
const GAS_COLORS: Record<string, { body: string; shoulder: string; label: string }> = {
  N2: { body: '#334155', shoulder: '#0f172a', label: 'N₂' },
  Ar: { body: '#0f766e', shoulder: '#115e59', label: 'Ar' },
  O2: { body: '#0284c7', shoulder: '#f8fafc', label: 'O₂' },
  H2: { body: '#b91c1c', shoulder: '#dc2626', label: 'H₂' },
  CO2: { body: '#64748b', shoulder: '#475569', label: 'CO₂' },
  Air: { body: '#0369a1', shoulder: '#38bdf8', label: 'AIRE' },
};

const gasCylinder: EquipmentRendererEntry = {
  def: {
    type: 'gas-cylinder',
    name: 'Cilindro de gas (N₂ / Ar / O₂ / H₂ / CO₂)',
    shortName: 'Cilindro de gas',
    category: 'support',
    tags: ['cilindro', 'tubo', 'gas', 'nitrogeno', 'argon', 'oxigeno', 'hidrogeno', 'co2', 'manorreductor', 'schlenk'],
    description: 'Cilindro de gas comprimido con color normalizado, manorreductor de doble manómetro y válvula de salida.',
    defaultParams: {
      variant: 'N2',
      hasRegulator: true,
      pressureBar: 150,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Gas contenido',
        control: 'select',
        options: [
          { value: 'N2', label: 'Nitrógeno (N₂ — inerte)' },
          { value: 'Ar', label: 'Argón (Ar — inerte)' },
          { value: 'O2', label: 'Oxígeno (O₂)' },
          { value: 'H2', label: 'Hidrógeno (H₂)' },
          { value: 'CO2', label: 'Dióxido de carbono (CO₂)' },
          { value: 'Air', label: 'Aire sintético' },
        ],
      },
      { key: 'hasRegulator', label: 'Manorreductor instalado', control: 'toggle' },
      { key: 'pressureBar', label: 'Presión cilindro (bar)', control: 'number', min: 0, max: 200, step: 10, unit: 'bar' },
    ],
    getSize: () => ({ width: 88, height: 196 }),
    getPorts: () => [
      { id: 'out', label: 'Salida de gas', x: 82, y: 26, angle: 0, kind: 'hose-barb', role: 'gas' },
    ],
    meta: { isGasCylinder: true },
  },
  render: (p, _uid, prefix) => {
    const spec = GAS_COLORS[p.variant ?? 'N2'] ?? GAS_COLORS.N2;
    const hasReg = p.hasRegulator !== false;
    return (
      <g>
        {/* Cylinder main body */}
        <path
          d="M 16 74 A 22 22 0 0 1 60 74 L 60 182 Q 60 188 52 188 L 24 188 Q 16 188 16 182 Z"
          fill={spec.body}
          stroke={GLASS_STROKE}
          strokeWidth={1.8}
        />
        {/* Color-coded shoulder */}
        <path d="M 16 74 A 22 22 0 0 1 60 74 Z" fill={spec.shoulder} stroke={GLASS_STROKE} strokeWidth={1.6} />
        {/* Specular highlight */}
        <line x1={23} y1={82} x2={23} y2={176} stroke="#ffffff" strokeWidth={3} strokeOpacity={0.3} strokeLinecap="round" />

        {/* Gas formula badge */}
        <rect x={22} y={102} width={32} height={24} rx={4} fill="#ffffff" fillOpacity={0.92} />
        <text x={38} y={118} textAnchor="middle" fontSize={11.5} fontWeight={800} fill="#0f172a">
          {spec.label}
        </text>
        <text x={38} y={142} textAnchor="middle" fontSize={8} fontWeight={600} fill="#e2e8f0">
          {p.pressureBar ?? 150} bar
        </text>

        {/* Top cylinder valve */}
        <rect x={33} y={32} width={10} height={20} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.4} />
        <rect x={25} y={24} width={26} height={6} rx={3} fill="#ef4444" stroke={GLASS_STROKE} strokeWidth={1.2} />

        {/* Pressure regulator with dual gauges */}
        {hasReg ? (
          <g>
            <line x1={43} y1={38} x2={68} y2={26} stroke={METAL_STROKE} strokeWidth={3.5} />
            <circle cx={58} cy={14} r={7.5} fill="#ffffff" stroke={GLASS_STROKE} strokeWidth={1.3} />
            <line x1={58} y1={14} x2={62} y2={10} stroke="#ef4444" strokeWidth={1.3} />
            <circle cx={74} cy={14} r={7.5} fill="#ffffff" stroke={GLASS_STROKE} strokeWidth={1.3} />
            <line x1={74} y1={14} x2={71} y2={10} stroke="#0284c7" strokeWidth={1.3} />
            <HoseBarb x={68} y={26} angle={0} length={14} />
          </g>
        ) : (
          <HoseBarb x={43} y={26} angle={0} length={39} />
        )}
      </g>
    );
  },
};

// 3. Trípode con tela metálica / Triángulo de pipa
const tripodGauze: EquipmentRendererEntry = {
  def: {
    type: 'tripod-gauze',
    name: 'Trípode + Tela metálica',
    shortName: 'Trípode y tela',
    category: 'support',
    tags: ['tripode', 'tela', 'amianto', 'ceramica', 'mechero', 'bunsen', 'triangulo', 'soporte'],
    description: 'Trípode de hierro con tela metálica con centro cerámico para calentar vasos y balones sobre mechero Bunsen.',
    defaultParams: {
      variant: 'gauze',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Superficie',
        control: 'select',
        options: [
          { value: 'gauze', label: 'Tela metálica con centro cerámico' },
          { value: 'triangle', label: 'Triángulo de porcelana (crisol)' },
        ],
      },
    ],
    getSize: () => ({ width: 122, height: 118 }),
    getPorts: () => [],
    meta: { isSupport: true },
  },
  render: (p, _uid, prefix) => (
    <g>
      {/* Top gauze / clay triangle */}
      {p.variant === 'triangle' ? (
        <line x1={20} y1={14} x2={102} y2={14} stroke="#cbd5e1" strokeWidth={6} strokeLinecap="round" />
      ) : (
        <g>
          <rect x={14} y={10} width={94} height={6} rx={2} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.3} />
          <rect x={40} y={9} width={42} height={8} rx={3} fill="#ffffff" stroke="#94a3b8" strokeWidth={1.1} />
        </g>
      )}
      {/* Top metal ring */}
      <rect x={20} y={16} width={82} height={6} rx={3} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.4} />
      {/* Three angled legs */}
      <line x1={26} y1={22} x2={10} y2={112} stroke={METAL_STROKE} strokeWidth={4.5} strokeLinecap="round" />
      <line x1={61} y1={22} x2={61} y2={108} stroke="#64748b" strokeWidth={3.5} strokeLinecap="round" />
      <line x1={96} y1={22} x2={112} y2={112} stroke={METAL_STROKE} strokeWidth={4.5} strokeLinecap="round" />
    </g>
  ),
};

// 4. Elevador de laboratorio (Lab Jack)
const labJack: EquipmentRendererEntry = {
  def: {
    type: 'lab-jack',
    name: 'Elevador de laboratorio (Lab Jack)',
    shortName: 'Elevador Lab Jack',
    category: 'support',
    tags: ['elevador', 'lab jack', 'plataforma', 'tijera', 'altura', 'soporte', 'manta', 'bano'],
    description: 'Plataforma elevadora de tijera con perilla manual para regular altura de mantas, baños térmicos y colectores.',
    defaultParams: {
      heightScale: 1,
    },
    paramSchema: [
      { key: 'heightScale', label: 'Elevación', control: 'range', min: 0.6, max: 1.6, step: 0.1, unit: 'x' },
    ],
    getSize: (p) => ({
      width: 124,
      height: Math.round(68 * (p.heightScale ?? 1)),
    }),
    getPorts: () => [],
    meta: { isSupport: true },
  },
  render: (p, _uid, prefix) => {
    const h = Math.round(68 * (p.heightScale ?? 1));
    const topY = 8;
    const botY = h - 8;
    const midY = (topY + botY) / 2;
    return (
      <g>
        {/* Scissor arms */}
        <line x1={20} y1={topY + 4} x2={96} y2={botY - 4} stroke={METAL_STROKE} strokeWidth={4.5} strokeLinecap="round" />
        <line x1={96} y1={topY + 4} x2={20} y2={botY - 4} stroke="#94a3b8" strokeWidth={4.5} strokeLinecap="round" />
        <circle cx={58} cy={midY} r={4} fill="#334155" />
        {/* Screw rod & knob */}
        <line x1={14} y1={midY} x2={114} y2={midY} stroke={METAL_STROKE} strokeWidth={2.5} />
        <rect x={110} y={midY - 8} width={10} height={16} rx={3} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.2} />
        {/* Top & bottom plates */}
        <rect x={8} y={topY - 2} width={100} height={8} rx={3} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
        <rect x={8} y={botY - 4} width={100} height={8} rx={3} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
      </g>
    );
  },
};

export const SUPPORT_HEAT_EXTRA_ENTRIES: EquipmentRendererEntry[] = [
  overheadStirrer,
  gasCylinder,
  tripodGauze,
  labJack,
];
