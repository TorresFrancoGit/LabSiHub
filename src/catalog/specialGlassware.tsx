import type { JointSize } from '../types/scene';
import type { EquipmentRendererEntry } from './glassware';
import { JOINT_OPTIONS_STD } from './jointOptions';
import {
  ClippedLiquid,
  GLASS_STROKE,
  GraduationMarks,
  GroundJoint,
  HoseBarb,
  METAL_STROKE,
} from './svgPrimitives';

// 1. Aparato Clevenger (hidrodestilación de aceites esenciales)
const clevenger: EquipmentRendererEntry = {
  def: {
    type: 'clevenger',
    name: 'Aparato Clevenger (Aceites esenciales)',
    shortName: 'Clevenger',
    category: 'distillation',
    tags: ['clevenger', 'hidrodestilacion', 'aceites esenciales', 'arrastre', 'vapor', 'vidrio', 'extraccion'],
    description: 'Trampa colectora graduada con retorno automático de fase acuosa para extracción de aceites esenciales.',
    defaultParams: {
      variant: 'light-oil',
      jointSize: '24/40',
      liquidLevel: 55,
      liquidColor: '#0284c7',
      liquidLevel2: 22,
      liquidColor2: '#facc15',
      valveOpen: 0,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Densidad del aceite',
        control: 'select',
        options: [
          { value: 'light-oil', label: 'Aceite menos denso que el agua' },
          { value: 'heavy-oil', label: 'Aceite más denso que el agua' },
        ],
      },
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS_STD },
      { key: 'liquidLevel', label: 'Fase acuosa', control: 'range', min: 15, max: 70, step: 5, unit: '%' },
      { key: 'liquidLevel2', label: 'Capa de aceite esencial', control: 'range', min: 5, max: 35, step: 5, unit: '%' },
      { key: 'liquidColor2', label: 'Color aceite', control: 'color' },
    ],
    getSize: () => ({ width: 112, height: 190 }),
    getPorts: (p) => {
      const j = (p.jointSize ?? '24/40') as JointSize;
      return [
        { id: 'top', label: 'Boca superior (al refrigerante)', x: 80, y: 8, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: j },
        { id: 'bottom', label: 'Cono al balón de ebullición', x: 24, y: 182, angle: 90, kind: 'ground-joint-male', role: 'vapor', jointSize: j },
      ];
    },
  },
  render: (p, uid, prefix) => {
    const j = (p.jointSize ?? '24/40') as JointSize;
    const trapD = 'M 70 22 L 90 22 L 90 132 L 84 146 L 84 166 L 76 166 L 76 146 L 70 132 Z';
    return (
      <g>
        {/* Ascending vapor column + diagonal return loop */}
        <path
          d="M 16 182 L 16 64 Q 16 44 36 38 L 70 28 L 70 42 L 34 52 Q 30 54 30 66 L 30 182 Z"
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.7}
          strokeLinejoin="round"
        />
        {/* Water recycle return tube back to flask */}
        <path
          d="M 70 132 Q 52 132 52 114 L 52 102 Q 52 92 30 106"
          fill="none"
          stroke={GLASS_STROKE}
          strokeWidth={5.2}
          strokeLinecap="round"
        />
        <path
          d="M 70 132 Q 52 132 52 114 L 52 102 Q 52 92 30 106"
          fill="none"
          stroke="#bae6fd"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        {/* Graduated essential oil collector */}
        <ClippedLiquid
          clipId={`clv-liq-${uid}`}
          clipPathD={trapD}
          yTop={48}
          yBottom={142}
          level={p.variant === 'heavy-oil' ? (p.liquidLevel2 ?? 22) : (p.liquidLevel ?? 55)}
          color={p.variant === 'heavy-oil' ? (p.liquidColor2 ?? '#facc15') : (p.liquidColor ?? '#0284c7')}
          level2={p.variant === 'heavy-oil' ? (p.liquidLevel ?? 55) : (p.liquidLevel2 ?? 22)}
          color2={p.variant === 'heavy-oil' ? (p.liquidColor ?? '#0284c7') : (p.liquidColor2 ?? '#facc15')}
          width={112}
        />
        <path d={trapD} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.75} />
        <GraduationMarks x={72} yTop={58} yBottom={126} ticks={6} />
        {/* Stopcock */}
        <rect x={70} y={148} width={20} height={7} rx={2.5} fill="#f8fafc" stroke={GLASS_STROKE} strokeWidth={1.3} />
        <GroundJoint cx={80} y={8} topWidth={18} height={14} direction="female-up" jointSize={j} prefix={prefix} />
        <GroundJoint cx={24} y={182} topWidth={18} height={14} direction="male-down" jointSize={j} prefix={prefix} />
      </g>
    );
  },
};

// 2. Cabezal de destilación de camino corto (Short-Path)
const shortPathHead: EquipmentRendererEntry = {
  def: {
    type: 'short-path-head',
    name: 'Cabezal de destilación camino corto',
    shortName: 'Camino corto',
    category: 'distillation',
    tags: ['camino corto', 'short-path', 'molecular', 'vacio', 'destilacion', 'vidrio', 'condensador integrado'],
    description: 'Cabezal compacto con refrigerante corto integrado, boca de termómetro y toma de vacío para compuestos termolábiles.',
    defaultParams: {
      jointSize: '24/40',
    },
    paramSchema: [
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS_STD },
    ],
    getSize: () => ({ width: 148, height: 146 }),
    getPorts: (p) => {
      const j = (p.jointSize ?? '24/40') as JointSize;
      return [
        { id: 'top', label: 'Boca termómetro', x: 30, y: 10, angle: 270, kind: 'ground-joint-female', role: 'probe', jointSize: j },
        { id: 'bottom', label: 'Cono al balón calefaccionado', x: 30, y: 122, angle: 90, kind: 'ground-joint-male', role: 'vapor', jointSize: j },
        { id: 'outlet', label: 'Salida a colector / vaca', x: 118, y: 138, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: j },
        { id: 'coolant-upper', label: 'Salida agua (superior)', x: 84, y: 24, angle: 270, kind: 'hose-barb', role: 'coolant-out' },
        { id: 'coolant-lower', label: 'Entrada agua (inferior)', x: 132, y: 62, angle: 0, kind: 'hose-barb', role: 'coolant-in' },
        { id: 'vacuum', label: 'Toma de vacío', x: 140, y: 100, angle: 0, kind: 'hose-barb', role: 'vacuum' },
      ];
    },
    meta: { isCondenser: true },
  },
  render: (p, _uid, prefix) => {
    const j = (p.jointSize ?? '24/40') as JointSize;
    return (
      <g>
        {/* Hose barbs */}
        <HoseBarb x={84} y={38} angle={270} length={14} />
        <HoseBarb x={118} y={62} angle={0} length={14} />
        <HoseBarb x={126} y={100} angle={0} length={14} />

        {/* Integrated Vigreux neck + angled short condenser jacket */}
        <path
          d="M 22 10 L 38 10 L 38 42 L 122 86 L 126 138 L 110 138 L 110 96 L 38 58 L 38 122 L 22 122 Z"
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.75}
          strokeLinejoin="round"
        />
        {/* Short water jacket sleeve around angled arm */}
        <g transform="translate(86, 66) rotate(28)">
          <rect x={-32} y={-14} width={64} height={28} rx={9} fill={`url(#${prefix}-coolant)`} stroke={GLASS_STROKE} strokeWidth={1.55} />
        </g>

        <GroundJoint cx={30} y={10} topWidth={16} height={13} direction="female-up" jointSize={j} prefix={prefix} />
        <GroundJoint cx={30} y={122} topWidth={16} height={14} direction="male-down" jointSize={j} prefix={prefix} />
        <GroundJoint cx={118} y={138} topWidth={16} height={14} direction="male-down" jointSize={j} prefix={prefix} />
      </g>
    );
  },
};

// 3. Sublimador al vacío con dedo frío
const sublimationApparatus: EquipmentRendererEntry = {
  def: {
    type: 'sublimation-apparatus',
    name: 'Sublimador al vacío (Dedo frío)',
    shortName: 'Sublimador',
    category: 'distillation',
    tags: ['sublimador', 'sublimacion', 'dedo frio', 'vacio', 'cristales', 'purificacion', 'vidrio'],
    description: 'Cámara de sublimación de vidrio con dedo frío interno refrigerado por agua/hielo y toma lateral de vacío.',
    defaultParams: {
      liquidColor: '#e2e8f0',
      liquidColor2: '#f59e0b',
    },
    paramSchema: [
      { key: 'liquidColor', label: 'Color cristales puros', control: 'color' },
      { key: 'liquidColor2', label: 'Color sólido crudo', control: 'color' },
    ],
    getSize: () => ({ width: 112, height: 186 }),
    getPorts: () => [
      { id: 'coolant-in', label: 'Entrada refrigerante', x: 42, y: 10, angle: 270, kind: 'hose-barb', role: 'coolant-in' },
      { id: 'coolant-out', label: 'Salida refrigerante', x: 70, y: 10, angle: 270, kind: 'hose-barb', role: 'coolant-out' },
      { id: 'vacuum', label: 'Toma de vacío', x: 104, y: 74, angle: 0, kind: 'hose-barb', role: 'vacuum' },
    ],
    meta: { isVessel: true },
  },
  render: (p, _uid, prefix) => (
    <g>
      <HoseBarb x={42} y={24} angle={270} length={14} />
      <HoseBarb x={70} y={24} angle={270} length={14} />
      <HoseBarb x={88} y={74} angle={0} length={16} />

      {/* Outer sublimation vessel */}
      <path
        d="M 24 44 L 88 44 L 88 158 Q 88 176 56 176 Q 24 176 24 158 Z"
        fill={`url(#${prefix}-glass)`}
        stroke={GLASS_STROKE}
        strokeWidth={1.8}
      />
      {/* Crude solid bed at bottom */}
      <path d="M 29 160 Q 56 152 83 160 Q 82 174 56 174 Q 30 174 29 160 Z" fill={p.liquidColor2 ?? '#f59e0b'} fillOpacity={0.72} />

      {/* Cold finger dipping from top */}
      <path
        d="M 40 24 L 72 24 L 72 118 A 16 14 0 0 1 40 118 Z"
        fill={`url(#${prefix}-coolant)`}
        stroke={GLASS_STROKE}
        strokeWidth={1.6}
      />
      {/* Sublimed crystals growing on tip of cold finger */}
      <path
        d="M 40 120 L 44 134 L 50 126 L 56 138 L 62 126 L 68 134 L 72 120 Z"
        fill={p.liquidColor ?? '#e2e8f0'}
        stroke={GLASS_STROKE}
        strokeWidth={1}
      />
      <GroundJoint cx={56} y={44} topWidth={64} height={14} direction="female-up" jointSize="34/45" prefix={prefix} />
    </g>
  ),
};

// 4. Generador de vapor con tubo de seguridad (Arrastre de vapor)
const steamGenerator: EquipmentRendererEntry = {
  def: {
    type: 'steam-generator',
    name: 'Generador de vapor (tubo de seguridad)',
    shortName: 'Generador vapor',
    category: 'distillation',
    tags: ['vapor', 'generador', 'arrastre', 'calderin', 'seguridad', 'destilacion', 'vidrio'],
    description: 'Balón o calderín generador de vapor de agua con tubo manométrico de seguridad y salida de vapor hacia el balón de muestra.',
    defaultParams: {
      volumeMl: 1000,
      liquidLevel: 55,
      liquidColor: '#38bdf8',
    },
    paramSchema: [
      { key: 'liquidLevel', label: 'Nivel de agua', control: 'range', min: 15, max: 80, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color agua', control: 'color' },
    ],
    getSize: () => ({ width: 126, height: 176 }),
    getPorts: () => [
      { id: 'steam-out', label: 'Salida de vapor', x: 118, y: 40, angle: 0, kind: 'hose-barb', role: 'vapor' },
    ],
    meta: { isVessel: true, isVent: true },
  },
  render: (p, uid, prefix) => {
    const bulbD = 'M 42 54 L 74 54 L 74 78 A 42 42 0 1 1 42 78 Z';
    return (
      <g>
        {/* Steam outlet tube */}
        <path d="M 66 56 L 66 40 L 106 40" fill="none" stroke={GLASS_STROKE} strokeWidth={5.5} strokeLinecap="round" />
        <path d="M 66 56 L 66 40 L 106 40" fill="none" stroke="#e0f2fe" strokeWidth={2.6} strokeLinecap="round" />
        <HoseBarb x={104} y={40} angle={0} length={14} />

        {/* Boiling water inside generator */}
        <ClippedLiquid clipId={`sg-liq-${uid}`} clipPathD={bulbD} yTop={78} yBottom={162} level={p.liquidLevel ?? 55} color={p.liquidColor ?? '#38bdf8'} width={126} />
        <path d={bulbD} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.85} />

        {/* Rubber stopper with 2 holes */}
        <polygon points="41,46 75,46 72,62 44,62" fill={`url(#${prefix}-rubber)`} stroke={GLASS_STROKE} strokeWidth={1.3} />

        {/* Tall atmospheric safety dip tube (prevents overpressure / suck-back!) */}
        <line x1={52} y1={8} x2={52} y2={150} stroke={GLASS_STROKE} strokeWidth={4.5} strokeLinecap="round" />
        <line x1={52} y1={8} x2={52} y2={150} stroke="#ffffff" strokeWidth={2} strokeLinecap="round" />

        <text x={58} y={136} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="var(--lab-text, #1e293b)">
          VAPOR H₂O
        </text>
      </g>
    );
  },
};

// 5. Aparato de Kipp (Generador continuo de gases)
const kippApparatus: EquipmentRendererEntry = {
  def: {
    type: 'kipp-apparatus',
    name: 'Aparato de Kipp (Generador de gases)',
    shortName: 'Aparato de Kipp',
    category: 'separation',
    tags: ['kipp', 'generador', 'gas', 'co2', 'h2', 'h2s', 'vidrio', 'acido'],
    description: 'Generador clásico de tres cámaras globulares para producir H₂, CO₂ o H₂S a demanda mediante llave de paso.',
    defaultParams: {
      liquidLevel: 65,
      liquidColor: '#eab308',
      valveOpen: 100,
    },
    paramSchema: [
      { key: 'liquidLevel', label: 'Nivel ácido', control: 'range', min: 20, max: 85, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color solución ácida', control: 'color' },
      {
        key: 'valveOpen',
        label: 'Llave de salida',
        control: 'select',
        options: [
          { value: 100, label: 'Abierta (generando gas)' },
          { value: 0, label: 'Cerrada (reposo)' },
        ],
      },
    ],
    getSize: () => ({ width: 112, height: 194 }),
    getPorts: () => [
      { id: 'gas-out', label: 'Salida de gas', x: 104, y: 100, angle: 0, kind: 'hose-barb', role: 'gas' },
    ],
    meta: { isVessel: true },
  },
  render: (p, _uid, prefix) => {
    const isOpen = (p.valveOpen ?? 100) > 0;
    return (
      <g>
        {/* Gas side valve & barb */}
        <line x1={74} y1={100} x2={92} y2={100} stroke={GLASS_STROKE} strokeWidth={5} />
        <HoseBarb x={90} y={100} angle={0} length={14} />
        <circle cx={82} cy={100} r={6} fill="#ffffff" stroke={GLASS_STROKE} strokeWidth={1.3} />
        <line x1={isOpen ? 77 : 82} y1={isOpen ? 100 : 95} x2={isOpen ? 87 : 82} y2={isOpen ? 100 : 105} stroke={isOpen ? '#0284c7' : '#ef4444'} strokeWidth={2} />

        {/* Lower base chamber */}
        <path d="M 22 154 C 22 132, 74 132, 74 154 L 78 182 Q 78 188 70 188 L 26 188 Q 18 188 18 182 Z" fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.75} />
        <path d="M 22 162 L 74 162 L 76 184 Q 76 187 70 187 L 26 187 Q 20 187 20 184 Z" fill={p.liquidColor ?? '#eab308'} fillOpacity={0.5} />

        {/* Middle reaction bulb (solid chips) */}
        <circle cx={48} cy={104} r={28} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.75} />
        {[36, 46, 56, 42, 52].map((x, i) => (
          <circle key={i} cx={x} cy={i < 3 ? 118 : 112} r={3.5} fill="#64748b" />
        ))}

        {/* Top thistle reservoir bulb & long dip stem */}
        <circle cx={48} cy={42} r={24} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.75} />
        <rect x={44} y={64} width={8} height={114} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.3} />
        <rect x={42} y={8} width={12} height={12} rx={2} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.4} />
      </g>
    );
  },
};

// 6. Tubo de Thiele (Punto de fusión)
const thieleTube: EquipmentRendererEntry = {
  def: {
    type: 'thiele-tube',
    name: 'Tubo de Thiele (Punto de fusión)',
    shortName: 'Tubo de Thiele',
    category: 'glassware',
    tags: ['thiele', 'punto de fusion', 'capilar', 'aceite', 'conveccion', 'vidrio', 'analitica'],
    description: 'Tubo de vidrio con brazo triangular de convección térmica para determinar puntos de fusión con capilar y termómetro.',
    defaultParams: {
      liquidLevel: 72,
      liquidColor: '#fde047',
    },
    paramSchema: [
      { key: 'liquidLevel', label: 'Nivel de aceite', control: 'range', min: 40, max: 85, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color baño aceite', control: 'color' },
    ],
    getSize: () => ({ width: 84, height: 156 }),
    getPorts: () => [
      { id: 'top', label: 'Inserción termómetro + capilar', x: 28, y: 12, angle: 270, kind: 'probe', role: 'probe' },
      { id: 'clamp', label: 'Sujeción (pinza)', x: 20, y: 42, angle: 180, kind: 'clamp' },
    ],
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, _uid, prefix) => (
    <g>
      {/* Triangular side circulation loop */}
      <path
        d="M 38 64 L 74 108 L 38 138"
        fill="none"
        stroke={GLASS_STROKE}
        strokeWidth={11}
        strokeLinejoin="round"
      />
      <path
        d="M 38 64 L 74 108 L 38 138"
        fill="none"
        stroke={p.liquidColor ?? '#fde047'}
        strokeOpacity={0.55}
        strokeWidth={7.5}
        strokeLinejoin="round"
      />
      {/* Main vertical tube */}
      <path
        d="M 16 12 L 40 12 L 40 138 A 12 12 0 0 1 16 138 Z"
        fill={`url(#${prefix}-glass)`}
        stroke={GLASS_STROKE}
        strokeWidth={1.8}
      />
      <path
        d={`M 18 ${146 - (p.liquidLevel ?? 72) * 1.15} L 38 ${146 - (p.liquidLevel ?? 72) * 1.15} L 38 138 A 10 10 0 0 1 18 138 Z`}
        fill={p.liquidColor ?? '#fde047'}
        fillOpacity={0.55}
      />
      {/* Capillary sample tube inside */}
      <line x1={32} y1={24} x2={32} y2={112} stroke="#0f172a" strokeWidth={1.3} />
      <rect x={30.5} y={106} width={3} height={7} fill="#ffffff" stroke="#0f172a" strokeWidth={0.7} />
    </g>
  ),
};

// 7. Picnómetro / Viscosímetro de Ostwald
const pycnometer: EquipmentRendererEntry = {
  def: {
    type: 'pycnometer',
    name: 'Picnómetro / Viscosímetro Ostwald',
    shortName: 'Picnómetro / Ostwald',
    category: 'glassware',
    tags: ['picnometro', 'densidad', 'viscosimetro', 'ostwald', 'viscosidad', 'capilar', 'vidrio', 'fisicoquimica'],
    description: 'Vidriería de fisicoquímica: picnómetro calibrado para densidad o viscosímetro capilar en U de Ostwald.',
    defaultParams: {
      variant: 'pycnometer',
      volumeMl: 25,
      liquidLevel: 85,
      liquidColor: '#0ea5e9',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Instrumento',
        control: 'select',
        options: [
          { value: 'pycnometer', label: 'Picnómetro calibrado (densidad)' },
          { value: 'ostwald', label: 'Viscosímetro de Ostwald' },
        ],
      },
      { key: 'liquidColor', label: 'Color muestra', control: 'color' },
    ],
    getSize: (p) => (p.variant === 'ostwald' ? { width: 78, height: 158 } : { width: 64, height: 106 }),
    getPorts: (p) =>
      p.variant === 'ostwald'
        ? [{ id: 'clamp', label: 'Sujeción', x: 18, y: 52, angle: 180, kind: 'clamp' }]
        : [],
    meta: { isVessel: true },
  },
  render: (p, uid, prefix) => {
    if (p.variant === 'ostwald') {
      return (
        <g>
          {/* U-shaped capillary viscometer */}
          <path
            d="M 22 14 L 22 132 A 17 17 0 0 0 56 132 L 56 14"
            fill="none"
            stroke={GLASS_STROKE}
            strokeWidth={7}
            strokeLinecap="round"
          />
          <path
            d="M 22 14 L 22 132 A 17 17 0 0 0 56 132 L 56 14"
            fill="none"
            stroke="#e0f2fe"
            strokeWidth={4}
            strokeLinecap="round"
          />
          {/* Upper timing bulb (left) & lower reservoir bulb (right) */}
          <ellipse cx={22} cy={46} rx={11} ry={16} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
          <ellipse cx={56} cy={112} rx={13} ry={18} fill={p.liquidColor ?? '#0ea5e9'} fillOpacity={0.45} stroke={GLASS_STROKE} strokeWidth={1.6} />
          {/* Calibration timing marks A & B */}
          <line x1={14} y1={28} x2={30} y2={28} stroke="#dc2626" strokeWidth={1.5} />
          <line x1={14} y1={65} x2={30} y2={65} stroke="#dc2626" strokeWidth={1.5} />
        </g>
      );
    }

    const bodyD = 'M 25 28 L 39 28 L 48 64 Q 54 96 32 96 Q 10 96 16 64 Z';
    return (
      <g>
        <ClippedLiquid clipId={`pyc-liq-${uid}`} clipPathD={bodyD} yTop={28} yBottom={95} level={p.liquidLevel ?? 85} color={p.liquidColor ?? '#0ea5e9'} width={64} />
        <path d={bodyD} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
        {/* Capillary ground-glass stopper */}
        <path d="M 26 8 L 38 8 L 37 32 L 27 32 Z" fill={`url(#${prefix}-frosted)`} stroke={GLASS_STROKE} strokeWidth={1.4} />
        <line x1={32} y1={8} x2={32} y2={32} stroke="#0284c7" strokeWidth={1.2} />
        <text x={32} y={78} textAnchor="middle" fontSize={8} fontWeight={700} fill="var(--lab-text, #1e293b)">
          {p.volumeMl ?? 25} mL
        </text>
      </g>
    );
  },
};

// 8. Frasco gotero / Frasco pesafiltro
const droppingBottle: EquipmentRendererEntry = {
  def: {
    type: 'dropping-bottle',
    name: 'Frasco gotero / Pesafiltro',
    shortName: 'Gotero / Pesafiltro',
    category: 'glassware',
    tags: ['gotero', 'indicador', 'fenolftaleina', 'pesafiltro', 'vidrio', 'reactivo'],
    description: 'Frasco gotero con pipeta integrada para indicadores o frasco pesafiltro de tapa esmerilada para gravimetría.',
    defaultParams: {
      variant: 'dropper',
      liquidLevel: 60,
      liquidColor: '#ec4899',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo',
        control: 'select',
        options: [
          { value: 'dropper', label: 'Frasco gotero con pipeta' },
          { value: 'weighing', label: 'Frasco pesafiltro (gravimetría)' },
        ],
      },
      { key: 'liquidLevel', label: 'Nivel', control: 'range', min: 0, max: 85, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color contenido', control: 'color' },
    ],
    getSize: (p) => (p.variant === 'weighing' ? { width: 66, height: 82 } : { width: 62, height: 112 }),
    getPorts: () => [],
    meta: { isVessel: true },
  },
  render: (p, uid, prefix) => {
    if (p.variant === 'weighing') {
      const d = 'M 14 26 L 52 26 L 52 72 Q 52 76 46 76 L 20 76 Q 14 76 14 72 Z';
      return (
        <g>
          <ClippedLiquid clipId={`wb-liq-${uid}`} clipPathD={d} yTop={30} yBottom={75} level={p.liquidLevel ?? 35} color={p.liquidColor ?? '#eab308'} width={66} />
          <path d={d} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
          <rect x={12} y={14} width={42} height={14} rx={3} fill={`url(#${prefix}-frosted)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
          <circle cx={33} cy={9} r={5} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.3} />
        </g>
      );
    }

    const d = 'M 22 40 L 40 40 L 48 54 L 48 100 Q 48 106 42 106 L 20 106 Q 14 106 14 100 L 14 54 Z';
    return (
      <g>
        <ClippedLiquid clipId={`db-liq-${uid}`} clipPathD={d} yTop={48} yBottom={105} level={p.liquidLevel ?? 60} color={p.liquidColor ?? '#ec4899'} width={62} />
        <path d={d} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
        {/* Dropper bulb + pipette stem inside */}
        <path d="M 26 26 C 24 10, 38 10, 36 26 Z" fill="#1e293b" stroke={GLASS_STROKE} strokeWidth={1.3} />
        <rect x={21} y={26} width={20} height={14} rx={2} fill="#334155" stroke={GLASS_STROKE} strokeWidth={1.3} />
        <line x1={31} y1={40} x2={31} y2={94} stroke={GLASS_STROKE} strokeWidth={2.2} strokeOpacity={0.7} />
      </g>
    );
  },
};

// 9. Jeringa de gases / Dosificadora (vidrio / PTFE)
const gasSyringe: EquipmentRendererEntry = {
  def: {
    type: 'gas-syringe',
    name: 'Jeringa de gases / Dosificadora',
    shortName: 'Jeringa',
    category: 'glassware',
    tags: ['jeringa', 'gases', 'volumen', 'inyeccion', 'septum', 'ptfe', 'vidrio', 'dosificacion'],
    description: 'Jeringa graduada con émbolo desplazable para recolectar gases o inyectar reactivos a través de un septum.',
    defaultParams: {
      volumeMl: 50,
      liquidLevel: 50,
      liquidColor: '#bae6fd',
    },
    paramSchema: [
      { key: 'liquidLevel', label: 'Posición émbolo / volumen', control: 'range', min: 5, max: 95, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color gas / líquido', control: 'color' },
    ],
    getSize: () => ({ width: 168, height: 48 }),
    getPorts: () => [
      { id: 'tip', label: 'Punta / Luer / Aguja', x: 8, y: 24, angle: 180, kind: 'hose-barb', role: 'gas' },
    ],
  },
  render: (p, _uid, prefix) => {
    const pct = (p.liquidLevel ?? 50) / 100;
    const plungerX = 36 + pct * 66;
    return (
      <g>
        {/* Tip / needle */}
        <line x1={8} y1={24} x2={26} y2={24} stroke={METAL_STROKE} strokeWidth={2.5} strokeLinecap="round" />
        {/* Barrel filled area */}
        <rect x={26} y={13} width={plungerX - 26} height={22} fill={p.liquidColor ?? '#bae6fd'} fillOpacity={0.55} />
        {/* Glass/PP barrel */}
        <rect x={26} y={12} width={84} height={24} rx={3} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
        {/* Finger flange */}
        <rect x={108} y={6} width={5} height={36} rx={2} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.3} />
        {/* Plunger head & rod */}
        <rect x={plungerX} y={13} width={8} height={22} rx={1.5} fill="#334155" stroke={GLASS_STROKE} strokeWidth={1.2} />
        <line x1={plungerX + 8} y1={24} x2={plungerX + 48} y2={24} stroke={METAL_STROKE} strokeWidth={4} />
        <rect x={plungerX + 46} y={12} width={6} height={24} rx={2} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.2} />
        {/* Barrel graduation ticks */}
        {[38, 50, 62, 74, 86, 98].map((x) => (
          <line key={x} x1={x} y1={12} x2={x} y2={18} stroke="#475569" strokeWidth={1} />
        ))}
      </g>
    );
  },
};

// 10. Gradilla con tubos de ensayo (plástico PP / madera)
const testTubeRack: EquipmentRendererEntry = {
  def: {
    type: 'test-tube-rack',
    name: 'Gradilla con tubos de ensayo',
    shortName: 'Gradilla tubos',
    category: 'glassware',
    tags: ['gradilla', 'tubos', 'ensayo', 'fracciones', 'cromatografia', 'plastico', 'pp', 'muestras'],
    description: 'Gradilla de polipropileno con 4, 6 u 8 tubos de ensayo para recolección de fracciones o baterías de ensayos.',
    defaultParams: {
      portsCount: 6,
      liquidColor: '#38bdf8',
      liquidColor2: '#f59e0b',
    },
    paramSchema: [
      {
        key: 'portsCount',
        label: 'Cantidad de tubos',
        control: 'select',
        options: [
          { value: 4, label: '4 tubos' },
          { value: 6, label: '6 tubos' },
          { value: 8, label: '8 tubos' },
        ],
      },
      { key: 'liquidColor', label: 'Color serie 1', control: 'color' },
      { key: 'liquidColor2', label: 'Color serie 2', control: 'color' },
    ],
    getSize: (p) => ({ width: 32 + (p.portsCount ?? 6) * 22, height: 108 }),
    getPorts: () => [],
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, _uid, prefix) => {
    const count = p.portsCount ?? 6;
    const w = 32 + count * 22;
    return (
      <g>
        {/* Rack pillars & upper/lower shelves */}
        <rect x={10} y={42} width={w - 20} height={8} rx={2} fill="#0284c7" fillOpacity={0.85} stroke={GLASS_STROKE} strokeWidth={1.3} />
        <rect x={8} y={92} width={w - 16} height={10} rx={3} fill="#0369a1" stroke={GLASS_STROKE} strokeWidth={1.4} />
        <rect x={12} y={48} width={6} height={46} fill="#0284c7" stroke={GLASS_STROKE} strokeWidth={1.2} />
        <rect x={w - 18} y={48} width={6} height={46} fill="#0284c7" stroke={GLASS_STROKE} strokeWidth={1.2} />

        {/* Test tubes */}
        {Array.from({ length: count }).map((_, i) => {
          const cx = 27 + i * 22;
          const col = i % 2 === 0 ? (p.liquidColor ?? '#38bdf8') : (p.liquidColor2 ?? '#f59e0b');
          const fillH = 20 + ((i * 7) % 24);
          return (
            <g key={i}>
              <rect x={cx - 5.5} y={84 - fillH} width={11} height={fillH + 4} rx={5} fill={col} fillOpacity={0.62} />
              <path
                d={`M ${cx - 6} 12 L ${cx + 6} 12 L ${cx + 6} 82 A 6 6 0 0 1 ${cx - 6} 82 Z`}
                fill={`url(#${prefix}-glass)`}
                stroke={GLASS_STROKE}
                strokeWidth={1.35}
              />
            </g>
          );
        })}
      </g>
    );
  },
};

export const SPECIAL_GLASSWARE_ENTRIES: EquipmentRendererEntry[] = [
  clevenger,
  shortPathHead,
  sublimationApparatus,
  steamGenerator,
  kippApparatus,
  thieleTube,
  pycnometer,
  droppingBottle,
  gasSyringe,
  testTubeRack,
];
