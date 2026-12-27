import type { EquipmentRendererEntry } from './glassware';
import { GLASS_STROKE, METAL_STROKE } from './svgPrimitives';

// 1. Torre de enfriamiento (ISO 10628 Grupo 5)
const coolingTower: EquipmentRendererEntry = {
  def: {
    type: 'cooling-tower',
    name: 'Torre de enfriamiento',
    shortName: 'Torre enfriamiento',
    category: 'process',
    tags: ['torre', 'enfriamiento', 'cooling tower', 'agua', 'tiro', 'hiperbolica', 'iso 10628', 'operacion unitaria'],
    description: 'Torre de enfriamiento de agua de tiro inducido mecánico o tiro natural hiperbólico.',
    defaultParams: {
      variant: 'induced',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de tiro',
        control: 'select',
        options: [
          { value: 'induced', label: 'Tiro inducido mecánico (ventilador)' },
          { value: 'natural', label: 'Tiro natural (hiperbólica)' },
        ],
      },
    ],
    getSize: () => ({ width: 132, height: 158 }),
    getPorts: () => [
      { id: 'hot-in', label: 'Agua caliente (entrada)', x: 8, y: 48, angle: 180, kind: 'process-in', role: 'coolant-out' },
      { id: 'cold-out', label: 'Agua fría (fondo)', x: 124, y: 134, angle: 0, kind: 'process-out', role: 'coolant-in' },
      { id: 'vapor-out', label: 'Aire húmedo / pluma', x: 66, y: 8, angle: 270, kind: 'process-out', role: 'vapor' },
    ],
  },
  render: (p, _uid, prefix) => {
    const isNat = p.variant === 'natural';
    return (
      <g>
        {isNat ? (
          <path
            d="M 38 18 Q 52 72 20 144 L 112 144 Q 80 72 94 18 Z"
            fill={`url(#${prefix}-metal)`}
            stroke={GLASS_STROKE}
            strokeWidth={1.85}
            strokeLinejoin="round"
          />
        ) : (
          <g>
            {/* Induced draft fan shroud */}
            <path d="M 46 14 L 86 14 L 94 32 L 38 32 Z" fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
            <ellipse cx={66} cy={23} rx={16} ry={3.5} fill="#cbd5e1" stroke={GLASS_STROKE} strokeWidth={1.1} />
            <rect x={22} y={32} width={88} height={112} rx={5} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.85} />
          </g>
        )}

        {/* Spray nozzles + packing fill + cold water basin */}
        <line x1={32} y1={48} x2={100} y2={48} stroke="#ea580c" strokeWidth={2.2} />
        <rect x={30} y={64} width={72} height={46} fill={`url(#${prefix}-packing)`} stroke={METAL_STROKE} strokeWidth={1.1} />
        <rect x={24} y={122} width={84} height={21} rx={2} fill="#38bdf8" fillOpacity={0.55} />

        {/* Inlet/outlet stubs */}
        <line x1={8} y1={48} x2={22} y2={48} stroke="#ea580c" strokeWidth={3.2} />
        <line x1={110} y1={134} x2={124} y2={134} stroke="#0284c7" strokeWidth={3.2} />
      </g>
    );
  },
};

// 2. Horno de proceso / Caldera de vapor (ISO 10628 Grupo 4)
const furnaceBoiler: EquipmentRendererEntry = {
  def: {
    type: 'furnace-boiler',
    name: 'Horno de proceso / Caldera',
    shortName: 'Horno / Caldera',
    category: 'process',
    tags: ['horno', 'caldera', 'vapor', 'furnace', 'boiler', 'fuego directo', 'iso 10628', 'calentamiento'],
    description: 'Horno tubular de fuego directo o caldera generadora de vapor con chimenea y quemadores.',
    defaultParams: {
      variant: 'furnace',
      isOn: true,
      temperatureC: 420,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo',
        control: 'select',
        options: [
          { value: 'furnace', label: 'Horno de proceso (fuego directo)' },
          { value: 'boiler', label: 'Caldera generadora de vapor' },
        ],
      },
      { key: 'isOn', label: 'Quemadores encendidos', control: 'toggle' },
      { key: 'temperatureC', label: 'Temp. salida (°C)', control: 'number', min: 100, max: 950, step: 10, unit: '°C' },
    ],
    getSize: () => ({ width: 136, height: 158 }),
    getPorts: () => [
      { id: 'in', label: 'Entrada corriente / agua', x: 8, y: 112, angle: 180, kind: 'process-in', role: 'process' },
      { id: 'out', label: 'Salida caliente / vapor', x: 128, y: 74, angle: 0, kind: 'process-out', role: 'vapor' },
      { id: 'flue', label: 'Chimenea gases combustión', x: 68, y: 8, angle: 270, kind: 'process-out', role: 'vent' },
    ],
    meta: { isHeatSource: true },
  },
  render: (p, _uid, prefix) => {
    const isOn = p.isOn !== false;
    return (
      <g>
        {/* Stack / chimney + cabin roof + firebox */}
        <path
          d="M 56 8 L 80 8 L 80 42 L 116 62 L 116 146 L 20 146 L 20 62 L 56 42 Z"
          fill={`url(#${prefix}-metal)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.85}
          strokeLinejoin="round"
        />
        {/* Radiant heating coil */}
        <path
          d="M 8 112 L 34 112 L 34 74 L 102 74 L 102 96 L 34 96 M 102 74 L 128 74"
          fill="none"
          stroke={p.variant === 'boiler' ? '#0284c7' : '#ea580c'}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
        {/* Burners flame */}
        {isOn && (
          <g className="flame-flicker">
            {[44, 68, 92].map((cx) => (
              <path
                key={cx}
                d={`M ${cx} 118 C ${cx + 8} 130, ${cx + 6} 142, ${cx} 142 C ${cx - 6} 142, ${cx - 8} 130, ${cx} 118 Z`}
                fill={`url(#${prefix}-flame-outer)`}
              />
            ))}
          </g>
        )}
        <text x={68} y={58} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#0f172a">
          {p.variant === 'boiler' ? 'CALDERA' : 'HORNO'} · {p.temperatureC ?? 420}°C
        </text>
      </g>
    );
  },
};

// 3. Reducción de tamaño y tamizado de sólidos (Molino / Trituradora / Tamiz — ISO 10628 Grupo 11)
const crusherMill: EquipmentRendererEntry = {
  def: {
    type: 'crusher-mill',
    name: 'Molino / Trituradora / Tamiz',
    shortName: 'Molino / Tamiz',
    category: 'process',
    tags: ['molino', 'bolas', 'trituradora', 'chancadora', 'tamiz', 'solidos', 'molienda', 'iso 10628'],
    description: 'Operaciones unitarias de sólidos: molino de bolas, trituradora de mandíbulas o tamiz clasificatorio.',
    defaultParams: {
      variant: 'ball-mill',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Equipo de sólidos',
        control: 'select',
        options: [
          { value: 'ball-mill', label: 'Molino de bolas' },
          { value: 'crusher', label: 'Trituradora / Chancadora' },
          { value: 'screen', label: 'Tamiz vibratorio' },
        ],
      },
    ],
    getSize: () => ({ width: 132, height: 96 }),
    getPorts: () => [
      { id: 'in', label: 'Alimentación sólidos', x: 66, y: 8, angle: 270, kind: 'process-in', role: 'process' },
      { id: 'out', label: 'Descarga producto', x: 66, y: 88, angle: 90, kind: 'process-out', role: 'process' },
      { id: 'oversize', label: 'Rechazo / Lateral', x: 124, y: 54, angle: 0, kind: 'process-out', role: 'process' },
    ],
  },
  render: (p, _uid, prefix) => {
    if (p.variant === 'crusher') {
      return (
        <g>
          <path d="M 22 18 L 110 18 L 86 78 L 46 78 Z" fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.85} strokeLinejoin="round" />
          {/* Jaw plates */}
          <line x1={38} y1={28} x2={54} y2={70} stroke="#334155" strokeWidth={4} strokeLinecap="round" />
          <line x1={94} y1={28} x2={78} y2={70} stroke="#334155" strokeWidth={4} strokeLinecap="round" />
          <line x1={66} y1={8} x2={66} y2={18} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={66} y1={78} x2={66} y2={88} stroke={GLASS_STROKE} strokeWidth={3} />
        </g>
      );
    }

    if (p.variant === 'screen') {
      return (
        <g>
          <rect x={18} y={18} width={96} height={60} rx={6} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
          <line x1={22} y1={34} x2={110} y2={58} stroke="#0f172a" strokeWidth={2.4} strokeDasharray="4 3" />
          <line x1={66} y1={8} x2={66} y2={18} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={66} y1={78} x2={66} y2={88} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={114} y1={54} x2={124} y2={54} stroke={GLASS_STROKE} strokeWidth={3} />
          <text x={66} y={72} textAnchor="middle" fontSize={8} fontWeight={700} fill="#334155">
            TAMIZ
          </text>
        </g>
      );
    }

    // Ball mill drum with grinding balls
    return (
      <g>
        <rect x={16} y={20} width={100} height={56} rx={12} fill={`url(#${prefix}-metal-v)`} stroke={GLASS_STROKE} strokeWidth={1.85} />
        {[38, 52, 66, 80, 94, 46, 60, 74, 88].map((x, idx) => (
          <circle
            key={idx}
            cx={x}
            cy={idx < 5 ? 60 : 48}
            r={5}
            fill="#475569"
            stroke="#0f172a"
            strokeWidth={1}
          />
        ))}
        <line x1={66} y1={8} x2={66} y2={20} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={66} y1={76} x2={66} y2={88} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={116} y1={54} x2={124} y2={54} stroke={GLASS_STROKE} strokeWidth={3} />
      </g>
    );
  },
};

// 4. Unidad de membranas (Ósmosis inversa / Ultrafiltración / Diálisis)
const membraneUnit: EquipmentRendererEntry = {
  def: {
    type: 'membrane-unit',
    name: 'Unidad de membranas (RO / UF)',
    shortName: 'Membrana RO / UF',
    category: 'process',
    tags: ['membrana', 'osmosis', 'inversa', 'ultrafiltracion', 'permeado', 'rechazo', 'operacion unitaria'],
    description: 'Módulo de separación por membranas (ósmosis inversa, ultrafiltración o nanofiltración) con corriente de permeado y concentrado.',
    defaultParams: {
      variant: 'ro',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Proceso de membrana',
        control: 'select',
        options: [
          { value: 'ro', label: 'Ósmosis inversa (RO)' },
          { value: 'uf', label: 'Ultrafiltración (UF)' },
          { value: 'gas-sep', label: 'Separación de gases' },
        ],
      },
    ],
    getSize: () => ({ width: 152, height: 84 }),
    getPorts: () => [
      { id: 'feed', label: 'Alimentación', x: 8, y: 42, angle: 180, kind: 'process-in', role: 'process' },
      { id: 'permeate', label: 'Permeado (filtrado)', x: 96, y: 8, angle: 270, kind: 'process-out', role: 'liquid' },
      { id: 'retentate', label: 'Concentrado / Rechazo', x: 144, y: 42, angle: 0, kind: 'process-out', role: 'process' },
    ],
  },
  render: (p, _uid, prefix) => (
    <g>
      <rect x={18} y={18} width={116} height={48} rx={10} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.85} />
      {/* Diagonal semi-permeable membrane sheet (ISO convention) */}
      <line x1={22} y1={62} x2={130} y2={22} stroke="#0284c7" strokeWidth={2.6} strokeDasharray="5 3" />
      <text x={56} y={36} textAnchor="middle" fontSize={9.5} fontWeight={800} fill="#0369a1">
        {p.variant === 'uf' ? 'UF' : p.variant === 'gas-sep' ? 'MEMB' : 'RO'}
      </text>
      <line x1={8} y1={42} x2={18} y2={42} stroke={GLASS_STROKE} strokeWidth={3.2} />
      <line x1={134} y1={42} x2={144} y2={42} stroke={GLASS_STROKE} strokeWidth={3.2} />
      <line x1={96} y1={8} x2={96} y2={18} stroke="#0284c7" strokeWidth={3.2} />
    </g>
  ),
};

// 5. Mezclador en línea / Cinta transportadora / Tornillo sin fin (ISO 10628 Grupos 12 y 18)
const mixerConveyor: EquipmentRendererEntry = {
  def: {
    type: 'mixer-conveyor',
    name: 'Mezclador en línea / Transportador',
    shortName: 'Mezclador / Cinta',
    category: 'process',
    tags: ['mezclador', 'estatico', 'cinta', 'transportadora', 'tornillo', 'sin fin', 'solidos', 'iso 10628'],
    description: 'Mezclador estático en línea para fluidos, o cinta transportadora / tornillo sin fin para sólidos.',
    defaultParams: {
      variant: 'static-mixer',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo',
        control: 'select',
        options: [
          { value: 'static-mixer', label: 'Mezclador estático en línea' },
          { value: 'belt', label: 'Cinta transportadora de sólidos' },
          { value: 'screw', label: 'Tornillo sin fin (rosca)' },
        ],
      },
    ],
    getSize: () => ({ width: 156, height: 64 }),
    getPorts: (p) =>
      p.variant === 'static-mixer'
        ? [
            { id: 'in1', label: 'Corriente A', x: 8, y: 20, angle: 180, kind: 'process-in', role: 'process' },
            { id: 'in2', label: 'Corriente B', x: 8, y: 44, angle: 180, kind: 'process-in', role: 'process' },
            { id: 'out', label: 'Mezcla salida', x: 148, y: 32, angle: 0, kind: 'process-out', role: 'process' },
          ]
        : [
            { id: 'in', label: 'Carga sólidos', x: 24, y: 10, angle: 270, kind: 'process-in', role: 'process' },
            { id: 'out', label: 'Descarga sólidos', x: 132, y: 54, angle: 90, kind: 'process-out', role: 'process' },
          ],
  },
  render: (p, _uid, prefix) => {
    if (p.variant === 'belt') {
      return (
        <g>
          <rect x={16} y={22} width={124} height={22} rx={11} fill={`url(#${prefix}-metal-v)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
          <circle cx={27} cy={33} r={7.5} fill="#475569" stroke={GLASS_STROKE} strokeWidth={1.3} />
          <circle cx={129} cy={33} r={7.5} fill="#475569" stroke={GLASS_STROKE} strokeWidth={1.3} />
          <line x1={38} y1={33} x2={118} y2={33} stroke="#64748b" strokeWidth={1.5} strokeDasharray="6 4" />
        </g>
      );
    }

    if (p.variant === 'screw') {
      return (
        <g>
          <rect x={14} y={20} width={128} height={24} rx={4} fill={`url(#${prefix}-metal-v)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
          <line x1={18} y1={32} x2={138} y2={32} stroke={METAL_STROKE} strokeWidth={2.2} />
          <path
            d="M 24 22 L 32 42 L 42 22 L 50 42 L 60 22 L 68 42 L 78 22 L 86 42 L 96 22 L 104 42 L 114 22 L 122 42 L 132 22"
            fill="none"
            stroke="#0f172a"
            strokeWidth={1.7}
          />
        </g>
      );
    }

    // Static inline mixer
    return (
      <g>
        <line x1={8} y1={20} x2={26} y2={26} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={8} y1={44} x2={26} y2={38} stroke={GLASS_STROKE} strokeWidth={3} />
        <rect x={24} y={18} width={108} height={28} rx={6} fill={`url(#${prefix}-metal-v)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
        <path d="M 32 32 Q 44 20 56 32 T 80 32 T 104 32 T 124 32" fill="none" stroke="#0d9488" strokeWidth={2.4} />
        <line x1={132} y1={32} x2={148} y2={32} stroke={GLASS_STROKE} strokeWidth={3} />
      </g>
    );
  },
};

export const PROCESS_OPS_EXTRA_ENTRIES: EquipmentRendererEntry[] = [
  coolingTower,
  furnaceBoiler,
  crusherMill,
  membraneUnit,
  mixerConveyor,
];
