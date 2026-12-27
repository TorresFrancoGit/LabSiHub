import type { JointSize } from '../types/scene';
import type { EquipmentRendererEntry } from './glassware';
import { JOINT_OPTIONS_STD } from './jointOptions';
import {
  ClippedLiquid,
  GLASS_STROKE,
  GroundJoint,
  HoseBarb,
  METAL_STROKE,
} from './svgPrimitives';

// 1. Columna de cromatografía Flash
const chromatographyColumn: EquipmentRendererEntry = {
  def: {
    type: 'chromatography-column',
    name: 'Columna de cromatografía Flash',
    shortName: 'Columna Flash',
    category: 'separation',
    tags: ['cromatografia', 'flash', 'silica', 'columna', 'eluyente', 'bandas', 'separacion', 'purificacion'],
    description: 'Columna cromatográfica de vidrio con frita porosa, fase estacionaria (sílica gel), bandas coloreadas y llave PTFE.',
    defaultParams: {
      variant: 'reservoir',
      jointSize: '24/40',
      liquidLevel: 70,
      liquidColor: '#0ea5e9',
      liquidColor2: '#f59e0b',
      valveOpen: 100,
      heightScale: 1,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Presentación',
        control: 'select',
        options: [
          { value: 'reservoir', label: 'Con balón reservorio superior' },
          { value: 'straight', label: 'Columna recta con esmerilado' },
        ],
      },
      { key: 'jointSize', label: 'Esmerilado superior', control: 'select', options: JOINT_OPTIONS_STD },
      { key: 'liquidLevel', label: 'Nivel eluyente', control: 'range', min: 20, max: 95, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color banda 1', control: 'color' },
      { key: 'liquidColor2', label: 'Color banda 2', control: 'color' },
      {
        key: 'valveOpen',
        label: 'Llave inferior',
        control: 'select',
        options: [
          { value: 100, label: 'Abierta' },
          { value: 50, label: 'Goteo' },
          { value: 0, label: 'Cerrada' },
        ],
      },
      { key: 'heightScale', label: 'Longitud', control: 'range', min: 0.8, max: 1.4, step: 0.1, unit: 'x' },
    ],
    getSize: (p) => ({
      width: p.variant === 'reservoir' ? 84 : 56,
      height: Math.round(244 * (p.heightScale ?? 1)),
    }),
    getPorts: (p) => {
      const h = Math.round(244 * (p.heightScale ?? 1));
      const cx = p.variant === 'reservoir' ? 42 : 28;
      const j = (p.jointSize ?? '24/40') as JointSize;
      return [
        { id: 'top', label: 'Entrada eluyente / presión', x: cx, y: 10, angle: 270, kind: 'ground-joint-female', role: 'gas', jointSize: j },
        { id: 'tip', label: 'Punta de elución', x: cx, y: h - 8, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: 'liso' },
        { id: 'clamp', label: 'Sujeción (pinza)', x: cx - 14, y: Math.round(h * 0.55), angle: 180, kind: 'clamp' },
      ];
    },
    meta: { isVessel: true },
  },
  render: (p, _uid, prefix) => {
    const s = p.heightScale ?? 1;
    const h = Math.round(244 * s);
    const hasBulb = p.variant !== 'straight';
    const cx = hasBulb ? 42 : 28;
    const colTop = hasBulb ? 74 : 24;
    const colBot = h - 54;
    const colH = colBot - colTop;
    const isOpen = (p.valveOpen ?? 100) > 0;
    const j = (p.jointSize ?? '24/40') as JointSize;

    return (
      <g>
        {/* Optional top solvent reservoir bulb */}
        {hasBulb && (
          <g>
            <circle cx={cx} cy={46} r={26} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
            <path d={`M ${cx - 22} 54 A 22 22 0 0 0 ${cx + 22} 54 Z`} fill="#bae6fd" fillOpacity={0.5} />
          </g>
        )}

        {/* Main glass column body */}
        <path
          d={`M ${cx - 14} ${colTop} L ${cx + 14} ${colTop} L ${cx + 14} ${colBot} L ${cx + 4} ${colBot + 16} L ${cx + 4} ${h - 8} L ${cx - 4} ${h - 8} L ${cx - 4} ${colBot + 16} L ${cx - 14} ${colBot} Z`}
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.75}
          strokeLinejoin="round"
        />

        {/* Stationary phase (silica gel bed) */}
        <rect
          x={cx - 12.5}
          y={colTop + colH * 0.24}
          width={25}
          height={colH * 0.72}
          fill="#f8fafc"
          fillOpacity={0.86}
          stroke="#cbd5e1"
          strokeWidth={0.8}
        />
        {/* Solvent layer above silica */}
        <rect
          x={cx - 12.5}
          y={colTop + colH * (0.24 - ((p.liquidLevel ?? 70) / 100) * 0.2)}
          width={25}
          height={colH * (((p.liquidLevel ?? 70) / 100) * 0.2)}
          fill="#bae6fd"
          fillOpacity={0.45}
        />
        {/* Separated chromatographic bands */}
        <rect
          x={cx - 12.2}
          y={colTop + colH * 0.4}
          width={24.4}
          height={11}
          rx={2}
          fill={p.liquidColor2 ?? '#f59e0b'}
          fillOpacity={0.78}
        />
        <rect
          x={cx - 12.2}
          y={colTop + colH * 0.68}
          width={24.4}
          height={12}
          rx={2}
          fill={p.liquidColor ?? '#0ea5e9'}
          fillOpacity={0.78}
        />
        {/* Sintered glass frit disk */}
        <rect x={cx - 13} y={colBot - 5} width={26} height={5} fill="#cbd5e1" stroke={GLASS_STROKE} strokeWidth={1} />

        {/* Stopcock */}
        <rect x={cx - 10} y={colBot + 18} width={20} height={8} rx={3} fill="#f8fafc" stroke={GLASS_STROKE} strokeWidth={1.35} />
        {isOpen ? (
          <rect x={cx + 9} y={colBot + 14} width={5} height={16} rx={2} fill="#0284c7" stroke={GLASS_STROKE} strokeWidth={1.2} />
        ) : (
          <rect x={cx + 7} y={colBot + 19.5} width={14} height={5} rx={2} fill="#ef4444" stroke={GLASS_STROKE} strokeWidth={1.2} />
        )}

        <GroundJoint cx={cx} y={10} topWidth={18} height={13} direction="female-up" jointSize={j} prefix={prefix} />
      </g>
    );
  },
};

// 2. Cámara de cromatografía en capa fina (TLC)
const tlcChamber: EquipmentRendererEntry = {
  def: {
    type: 'tlc-chamber',
    name: 'Cámara de cromatografía (TLC)',
    shortName: 'Cámara TLC',
    category: 'separation',
    tags: ['tlc', 'ccf', 'cromatografia', 'capa fina', 'rf', 'placa', 'eluyente', 'analitica'],
    description: 'Cubeta de revelado con tapa de vidrio, fase móvil y placa de sílica con manchas separadas.',
    defaultParams: {
      liquidLevel: 20,
      liquidColor: '#38bdf8',
      liquidColor2: '#a855f7',
    },
    paramSchema: [
      { key: 'liquidLevel', label: 'Nivel de eluyente', control: 'range', min: 10, max: 35, step: 2, unit: '%' },
      { key: 'liquidColor', label: 'Color eluyente', control: 'color' },
      { key: 'liquidColor2', label: 'Color manchas', control: 'color' },
    ],
    getSize: () => ({ width: 108, height: 124 }),
    getPorts: () => [],
    meta: { isVessel: true },
  },
  render: (p, uid, prefix) => {
    const chamberD = 'M 14 22 L 94 22 L 94 114 Q 94 118 88 118 L 20 118 Q 14 118 14 114 Z';
    return (
      <g>
        {/* Lid */}
        <rect x={8} y={14} width={92} height={8} rx={3} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
        <rect x={44} y={6} width={20} height={8} rx={4} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.4} />

        {/* Solvent at bottom */}
        <ClippedLiquid
          clipId={`tlc-liq-${uid}`}
          clipPathD={chamberD}
          yTop={24}
          yBottom={117}
          level={p.liquidLevel ?? 20}
          color={p.liquidColor ?? '#38bdf8'}
          width={108}
        />

        {/* TLC Silica plate tilted slightly inside */}
        <g transform="rotate(-6 54 72)">
          <rect x={30} y={30} width={48} height={84} rx={2} fill="#ffffff" stroke="#64748b" strokeWidth={1.3} />
          {/* Baseline & solvent front */}
          <line x1={33} y1={96} x2={75} y2={96} stroke="#94a3b8" strokeWidth={0.9} strokeDasharray="2 2" />
          <line x1={33} y1={42} x2={75} y2={42} stroke="#0284c7" strokeWidth={0.9} strokeDasharray="3 2" />
          {/* Sample spots */}
          <circle cx={42} cy={76} r={3.5} fill={p.liquidColor2 ?? '#a855f7'} fillOpacity={0.85} />
          <circle cx={54} cy={58} r={4} fill="#f97316" fillOpacity={0.85} />
          <circle cx={66} cy={74} r={3} fill={p.liquidColor2 ?? '#a855f7'} fillOpacity={0.8} />
          <circle cx={66} cy={56} r={3.2} fill="#f97316" fillOpacity={0.8} />
        </g>

        {/* Glass tank outline */}
        <path d={chamberD} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
      </g>
    );
  },
};

// 3. Trampa fría / Dewar criogénico (protege bombas de vacío)
const coldTrap: EquipmentRendererEntry = {
  def: {
    type: 'cold-trap',
    name: 'Trampa fría / Dewar criogénico',
    shortName: 'Trampa fría',
    category: 'separation',
    tags: ['trampa', 'fria', 'dewar', 'vacio', 'criogenica', 'nitrogeno', 'hielo seco', 'schlenk'],
    description: 'Trampa de condensación inmersa en termo Dewar (N₂ líquido o hielo seco/acetona) para proteger bombas de vacío.',
    defaultParams: {
      variant: 'ln2',
      liquidLevel: 40,
      liquidColor: '#bae6fd',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Baño criogénico',
        control: 'select',
        options: [
          { value: 'ln2', label: 'Nitrógeno líquido (-196 °C)' },
          { value: 'dry-ice', label: 'Hielo seco / Acetona (-78 °C)' },
        ],
      },
      { key: 'liquidLevel', label: 'Condensado atrapado', control: 'range', min: 0, max: 65, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color condensado', control: 'color' },
    ],
    getSize: () => ({ width: 112, height: 176 }),
    getPorts: () => [
      { id: 'in', label: 'Entrada vapores (desde equipo)', x: 8, y: 24, angle: 180, kind: 'hose-barb', role: 'vacuum' },
      { id: 'out', label: 'Salida a bomba de vacío', x: 104, y: 24, angle: 0, kind: 'hose-barb', role: 'vacuum' },
    ],
    meta: { isColdTrap: true, isVessel: true },
  },
  render: (p, uid, prefix) => {
    const trapD = 'M 38 38 L 74 38 L 74 134 A 18 18 0 0 1 38 134 Z';
    return (
      <g>
        {/* Dewar double-walled silvered flask */}
        <path
          d="M 20 68 L 92 68 L 92 152 Q 92 168 56 168 Q 20 168 20 152 Z"
          fill={`url(#${prefix}-metal)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.8}
        />
        <rect x={25} y={72} width={62} height={82} rx={12} fill={p.variant === 'dry-ice' ? '#e0f2fe' : '#cffafe'} fillOpacity={0.85} stroke="#0284c7" strokeWidth={1.1} />

        {/* Frost/cryogenic badge */}
        <text x={56} y={163} textAnchor="middle" fontSize={8} fontWeight={700} fill="#0f172a">
          {p.variant === 'dry-ice' ? '-78 °C DEWAR' : '-196 °C N₂(l)'}
        </text>

        {/* Hose barbs left & right */}
        <HoseBarb x={38} y={24} angle={180} length={30} />
        <HoseBarb x={74} y={24} angle={0} length={30} />

        {/* Inner glass trap */}
        <ClippedLiquid
          clipId={`ctrap-liq-${uid}`}
          clipPathD={trapD}
          yTop={68}
          yBottom={150}
          level={p.liquidLevel ?? 40}
          color={p.liquidColor ?? '#bae6fd'}
          width={112}
        />
        <path d={trapD} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
        {/* Dip tube inside trap */}
        <path d="M 38 24 L 56 24 L 56 122" fill="none" stroke={GLASS_STROKE} strokeWidth={5.5} strokeLinecap="round" />
        <path d="M 38 24 L 56 24 L 56 122" fill="none" stroke="#e0f2fe" strokeWidth={2.8} strokeLinecap="round" />
        {/* Ground joint collar */}
        <GroundJoint cx={56} y={38} topWidth={34} height={12} direction="female-up" jointSize="29/32" prefix={prefix} />
      </g>
    );
  },
};

// 4. Frasco lavador de gases (Drechsel)
const gasWashingBottle: EquipmentRendererEntry = {
  def: {
    type: 'gas-washing-bottle',
    name: 'Frasco lavador de gases (Drechsel)',
    shortName: 'Frasco Drechsel',
    category: 'separation',
    tags: ['drechsel', 'lavador', 'gases', 'burbujeo', 'trampa', 'secado', 'acido sulfurico'],
    description: 'Frasco lavador con tubo sumergido y placa porosa para purificar, neutralizar o secar corrientes de gas.',
    defaultParams: {
      volumeMl: 250,
      liquidLevel: 50,
      liquidColor: '#38bdf8',
      substanceName: 'NaOH / H₂SO₄',
    },
    paramSchema: [
      { key: 'liquidLevel', label: 'Nivel líquido lavador', control: 'range', min: 15, max: 80, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color líquido', control: 'color' },
      { key: 'substanceName', label: 'Medio lavador', control: 'text' },
    ],
    getSize: () => ({ width: 108, height: 156 }),
    getPorts: () => [
      { id: 'in', label: 'Entrada gas (tubo sumergido)', x: 8, y: 20, angle: 180, kind: 'hose-barb', role: 'gas' },
      { id: 'out', label: 'Salida gas lavado', x: 100, y: 20, angle: 0, kind: 'hose-barb', role: 'gas' },
    ],
    meta: { isVessel: true, isColdTrap: true },
  },
  render: (p, uid, prefix) => {
    const bodyD = 'M 22 44 L 86 44 L 86 142 Q 86 148 78 148 L 30 148 Q 22 148 22 142 Z';
    return (
      <g>
        <HoseBarb x={42} y={20} angle={180} length={34} />
        <HoseBarb x={66} y={20} angle={0} length={34} />

        <ClippedLiquid
          clipId={`drec-liq-${uid}`}
          clipPathD={bodyD}
          yTop={48}
          yBottom={147}
          level={p.liquidLevel ?? 50}
          color={p.liquidColor ?? '#38bdf8'}
          width={108}
        />
        <path d={bodyD} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.8} />

        {/* Dip tube with fritted diffuser & gas bubbles */}
        <path d="M 42 20 L 48 20 L 48 134" fill="none" stroke={GLASS_STROKE} strokeWidth={4.6} strokeLinecap="round" />
        <path d="M 42 20 L 48 20 L 48 134" fill="none" stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" />
        <rect x={43} y={132} width={10} height={6} rx={2} fill="#cbd5e1" stroke={GLASS_STROKE} strokeWidth={1.1} />
        {/* Gas bubbles rising */}
        <circle cx={58} cy={124} r={2.4} fill="#ffffff" stroke="#0284c7" strokeWidth={0.9} />
        <circle cx={62} cy={112} r={2} fill="#ffffff" stroke="#0284c7" strokeWidth={0.9} />
        <circle cx={56} cy={98} r={2.6} fill="#ffffff" stroke="#0284c7" strokeWidth={0.9} />

        <GroundJoint cx={54} y={36} topWidth={28} height={14} direction="female-up" jointSize="29/32" prefix={prefix} />
      </g>
    );
  },
};

// 5. Burbujeador de aceite (Bubbler — sello y venteo seguro)
const gasBubbler: EquipmentRendererEntry = {
  def: {
    type: 'gas-bubbler',
    name: 'Burbujeador de aceite (Bubbler)',
    shortName: 'Burbujeador',
    category: 'separation',
    tags: ['burbujeador', 'bubbler', 'aceite', 'schlenk', 'inerte', 'venteo', 'alivio', 'gas'],
    description: 'Burbujeador de aceite mineral para monitorear flujo de N₂/Ar y brindar alivio seguro sin entrada de aire.',
    defaultParams: {
      liquidLevel: 40,
      liquidColor: '#fde047',
    },
    paramSchema: [
      { key: 'liquidLevel', label: 'Nivel de aceite', control: 'range', min: 15, max: 65, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color de aceite', control: 'color' },
    ],
    getSize: () => ({ width: 76, height: 124 }),
    getPorts: () => [
      { id: 'in', label: 'Entrada gas inerte', x: 8, y: 20, angle: 180, kind: 'hose-barb', role: 'gas' },
      { id: 'vent', label: 'Venteo atmósfera', x: 68, y: 20, angle: 0, kind: 'hose-barb', role: 'vent' },
    ],
    meta: { isVent: true, isVessel: true },
  },
  render: (p, uid, prefix) => {
    const bodyD = 'M 20 34 L 56 34 L 56 106 A 18 14 0 0 1 20 106 Z';
    return (
      <g>
        <HoseBarb x={32} y={20} angle={180} length={24} />
        <HoseBarb x={46} y={20} angle={0} length={22} />
        <ClippedLiquid
          clipId={`bub-liq-${uid}`}
          clipPathD={bodyD}
          yTop={44}
          yBottom={118}
          level={p.liquidLevel ?? 40}
          color={p.liquidColor ?? '#fde047'}
          width={76}
        />
        <path d={bodyD} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
        <path d="M 32 20 L 38 20 L 38 98" fill="none" stroke={GLASS_STROKE} strokeWidth={4} strokeLinecap="round" />
        <path d="M 32 20 L 38 20 L 38 98" fill="none" stroke="#ffffff" strokeWidth={1.8} strokeLinecap="round" />
        <circle cx={44} cy={92} r={2.2} fill="#ffffff" stroke="#b45309" strokeWidth={0.8} />
        <circle cx={46} cy={82} r={1.8} fill="#ffffff" stroke="#b45309" strokeWidth={0.8} />
      </g>
    );
  },
};

// 6. Centrífuga de mesada (laboratorio)
const labCentrifuge: EquipmentRendererEntry = {
  def: {
    type: 'lab-centrifuge',
    name: 'Centrífuga de laboratorio',
    shortName: 'Centrífuga lab.',
    category: 'separation',
    tags: ['centrifuga', 'sedimentacion', 'rotor', 'rpm', 'separacion', 'tubos'],
    description: 'Centrífuga de mesada con rotor angular, control digital de RPM y tapa de seguridad.',
    defaultParams: {
      isOn: true,
      rpm: 4000,
    },
    paramSchema: [
      { key: 'isOn', label: 'En funcionamiento', control: 'toggle' },
      { key: 'rpm', label: 'Velocidad (RPM)', control: 'number', min: 500, max: 15000, step: 500, unit: 'RPM' },
    ],
    getSize: () => ({ width: 132, height: 96 }),
    getPorts: () => [],
  },
  render: (p, _uid, prefix) => {
    const isOn = p.isOn !== false;
    return (
      <g>
        {/* Lid */}
        <path d="M 20 26 Q 66 8 112 26 Z" fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
        {/* Main body */}
        <path
          d="M 16 26 L 116 26 L 124 84 Q 124 90 116 90 L 16 90 Q 8 90 8 84 Z"
          fill={`url(#${prefix}-ceramic)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.8}
        />
        {/* Front dark panel */}
        <rect x={22} y={48} width={88} height={32} rx={6} fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.2} />
        <rect x={28} y={54} width={48} height={20} rx={3} fill="#0f172a" />
        <text x={52} y={67.5} textAnchor="middle" fontSize={9.5} fontWeight={700} fill={isOn ? '#38bdf8' : '#64748b'}>
          {isOn ? `${p.rpm ?? 4000} RPM` : 'STOP'}
        </text>
        <circle cx={90} cy={64} r={5} fill={isOn ? '#22c55e' : '#ef4444'} stroke="#0f172a" strokeWidth={1} />
        <circle cx={102} cy={64} r={3.5} fill="#cbd5e1" />
      </g>
    );
  },
};

export const SEPARATION_ENTRIES: EquipmentRendererEntry[] = [
  chromatographyColumn,
  tlcChamber,
  coldTrap,
  gasWashingBottle,
  gasBubbler,
  labCentrifuge,
];
