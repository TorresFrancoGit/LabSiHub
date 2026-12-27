import type { EquipmentRendererEntry } from './glassware';
import { GLASS_STROKE, METAL_STROKE } from './svgPrimitives';

// 1. Balanza analítica
const analyticalBalance: EquipmentRendererEntry = {
  def: {
    type: 'analytical-balance',
    name: 'Balanza analítica',
    shortName: 'Balanza analítica',
    category: 'measurement',
    tags: ['balanza', 'analitica', 'peso', 'masa', 'gramos', 'pesada', 'precision'],
    description: 'Balanza analítica de precisión (0,1 mg) con cabina cortavientos de vidrio y pantalla digital.',
    defaultParams: {
      massGrams: 1.245,
      isOn: true,
    },
    paramSchema: [
      { key: 'isOn', label: 'Encendida', control: 'toggle' },
      { key: 'massGrams', label: 'Lectura (g)', control: 'number', min: 0, max: 500, step: 0.01, unit: 'g' },
    ],
    getSize: () => ({ width: 120, height: 138 }),
    getPorts: () => [],
  },
  render: (p, _uid, prefix) => {
    const isOn = p.isOn !== false;
    return (
      <g>
        {/* Glass draft shield cabinet */}
        <rect x={22} y={10} width={76} height={76} rx={4} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
        <line x1={32} y1={10} x2={32} y2={86} stroke="#94a3b8" strokeWidth={1} />
        <line x1={88} y1={10} x2={88} y2={86} stroke="#94a3b8" strokeWidth={1} />
        {/* Weighing pan */}
        <rect x={38} y={66} width={44} height={5} rx={2} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.3} />
        <rect x={57} y={71} width={6} height={15} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.1} />

        {/* Base console */}
        <path d="M 10 86 L 110 86 L 116 128 Q 116 132 110 132 L 10 132 Q 4 132 4 128 Z" fill={`url(#${prefix}-ceramic)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
        <rect x={22} y={96} width={76} height={24} rx={4} fill="#0f172a" stroke="#475569" strokeWidth={1.1} />
        <text x={60} y={112} textAnchor="middle" fontSize={11} fontWeight={700} fill={isOn ? '#38bdf8' : '#64748b'}>
          {isOn ? `${(p.massGrams ?? 1.245).toFixed(3)} g` : '---'}
        </text>
      </g>
    );
  },
};

// 2. pH-metro / Conductímetro con electrodo
const phMeter: EquipmentRendererEntry = {
  def: {
    type: 'ph-meter',
    name: 'pH-metro / Conductímetro',
    shortName: 'pH-metro',
    category: 'measurement',
    tags: ['ph', 'phmetro', 'electrodo', 'potenciometro', 'conductimetro', 'titulacion', 'acidez'],
    description: 'Medidor digital de pH/conductividad con puerto para cable/electrodo sumergible.',
    defaultParams: {
      variant: 'ph',
      phValue: 7.0,
      isOn: true,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Modo',
        control: 'select',
        options: [
          { value: 'ph', label: 'pH-metro' },
          { value: 'cond', label: 'Conductímetro (mS/cm)' },
        ],
      },
      { key: 'isOn', label: 'Encendido', control: 'toggle' },
      { key: 'phValue', label: 'Lectura', control: 'number', min: 0, max: 14, step: 0.1 },
    ],
    getSize: () => ({ width: 112, height: 92 }),
    getPorts: () => [
      { id: 'electrode', label: 'Salida electrodo', x: 104, y: 34, angle: 0, kind: 'probe', role: 'probe' },
    ],
    meta: { isProbe: true },
  },
  render: (p, _uid, prefix) => {
    const isOn = p.isOn !== false;
    const val = p.phValue ?? 7.0;
    const color = val < 6 ? '#f97316' : val > 8 ? '#38bdf8' : '#22c55e';
    return (
      <g>
        <path d="M 10 14 L 94 14 L 102 82 Q 102 86 96 86 L 10 86 Q 4 86 4 82 Z" fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
        <rect x={16} y={24} width={72} height={32} rx={5} fill="#0f172a" stroke="#64748b" strokeWidth={1.1} />
        <text x={52} y={40} textAnchor="middle" fontSize={12} fontWeight={700} fill={isOn ? color : '#64748b'}>
          {isOn ? (p.variant === 'cond' ? `${val.toFixed(1)} mS` : `pH ${val.toFixed(2)}`) : 'OFF'}
        </text>
        <text x={52} y={51} textAnchor="middle" fontSize={7.5} fill="#94a3b8">
          25.0 °C · ATC
        </text>
        {/* Keypad buttons */}
        {[24, 42, 60, 78].map((x) => (
          <rect key={x} x={x} y={64} width={12} height={10} rx={2.5} fill="#cbd5e1" stroke={METAL_STROKE} strokeWidth={0.9} />
        ))}
        {/* Electrode BNC connector */}
        <rect x={96} y={29} width={8} height={10} rx={2} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.2} />
      </g>
    );
  },
};

// 3. Espectrofotómetro UV-Vis
const spectrophotometer: EquipmentRendererEntry = {
  def: {
    type: 'spectrophotometer',
    name: 'Espectrofotómetro UV-Vis',
    shortName: 'UV-Vis',
    category: 'measurement',
    tags: ['espectrofotometro', 'uv', 'vis', 'absorbancia', 'cubeta', 'analitica', 'optica'],
    description: 'Espectrofotómetro de mesada con compartimento para cubetas y lectura de longitud de onda.',
    defaultParams: {
      isOn: true,
      wavelengthNm: 540,
    },
    paramSchema: [
      { key: 'isOn', label: 'Encendido', control: 'toggle' },
      { key: 'wavelengthNm', label: 'Longitud de onda (nm)', control: 'number', min: 190, max: 1100, step: 5, unit: 'nm' },
    ],
    getSize: () => ({ width: 154, height: 96 }),
    getPorts: () => [],
  },
  render: (p, _uid, prefix) => {
    const isOn = p.isOn !== false;
    return (
      <g>
        <rect x={8} y={18} width={138} height={70} rx={10} fill={`url(#${prefix}-ceramic)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
        {/* Cuvette compartment */}
        <rect x={18} y={28} width={42} height={46} rx={5} fill="#e2e8f0" stroke={METAL_STROKE} strokeWidth={1.3} />
        <rect x={33} y={36} width={12} height={28} rx={2} fill="#38bdf8" fillOpacity={0.45} stroke="#0284c7" strokeWidth={1.2} />
        <text x={39} y={71} textAnchor="middle" fontSize={7} fontWeight={600} fill="#475569">
          CUBETA
        </text>
        {/* Display screen */}
        <rect x={70} y={28} width={66} height={34} rx={5} fill="#0f172a" stroke="#475569" strokeWidth={1.1} />
        <text x={103} y={44} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={isOn ? '#38bdf8' : '#64748b'}>
          {isOn ? `λ ${p.wavelengthNm ?? 540} nm` : 'OFF'}
        </text>
        <text x={103} y={56} textAnchor="middle" fontSize={8} fill={isOn ? '#22c55e' : '#64748b'}>
          Abs 0.482
        </text>
        <text x={103} y={77} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#334155">
          UV-VIS
        </text>
      </g>
    );
  },
};

// 4. Cromatógrafo GC / HPLC
const chromatograph: EquipmentRendererEntry = {
  def: {
    type: 'chromatograph',
    name: 'Cromatógrafo (GC / HPLC)',
    shortName: 'GC / HPLC',
    category: 'measurement',
    tags: ['hplc', 'gc', 'cromatografo', 'gases', 'liquidos', 'analitica', 'detector', 'picos'],
    description: 'Sistema analítico cromatográfico GC o HPLC con entrada de gas portador/fase móvil y señal de picos.',
    defaultParams: {
      variant: 'hplc',
      isOn: true,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Técnica',
        control: 'select',
        options: [
          { value: 'hplc', label: 'HPLC (fase líquida)' },
          { value: 'gc', label: 'GC (cromatografía de gases)' },
        ],
      },
      { key: 'isOn', label: 'Encendido', control: 'toggle' },
    ],
    getSize: () => ({ width: 158, height: 118 }),
    getPorts: (p) => [
      {
        id: 'mobile-in',
        label: p.variant === 'gc' ? 'Entrada gas portador (He/N₂)' : 'Entrada fase móvil',
        x: 8,
        y: 62,
        angle: 180,
        kind: 'hose-barb',
        role: p.variant === 'gc' ? 'gas' : 'liquid',
      },
      { id: 'waste', label: 'Salida / Descarte', x: 150, y: 88, angle: 0, kind: 'hose-barb', role: 'liquid' },
    ],
  },
  render: (p, _uid, prefix) => {
    const isOn = p.isOn !== false;
    const isGc = p.variant === 'gc';
    return (
      <g>
        {/* Modular stacked cabinet */}
        <rect x={14} y={14} width={130} height={96} rx={8} fill={`url(#${prefix}-ceramic)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
        <line x1={14} y1={52} x2={144} y2={52} stroke="#cbd5e1" strokeWidth={1.3} />
        <line x1={14} y1={82} x2={144} y2={82} stroke="#cbd5e1" strokeWidth={1.3} />

        {/* Chromatogram mini display */}
        <rect x={24} y={20} width={76} height={26} rx={4} fill="#0f172a" />
        {isOn && (
          <path
            d="M 28 42 L 40 42 L 45 27 L 50 42 L 62 42 L 68 24 L 74 42 L 84 42 L 88 33 L 94 42"
            fill="none"
            stroke="#38bdf8"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        )}
        <text x={122} y={37} textAnchor="middle" fontSize={10} fontWeight={800} fill="#0f172a">
          {isGc ? 'GC' : 'HPLC'}
        </text>
        {/* Oven / Pump middle tier */}
        <rect x={24} y={58} width={110} height={18} rx={3} fill="#e2e8f0" stroke="#94a3b8" strokeWidth={1} />
        <text x={79} y={70} textAnchor="middle" fontSize={8.5} fontWeight={600} fill="#334155">
          {isGc ? 'HORNO COLUMNA CAPILAR' : 'BOMBA CUATERNARIA + COLUMNA'}
        </text>
        {/* Status bar */}
        <circle cx={28} cy={96} r={4} fill={isOn ? '#22c55e' : '#64748b'} />
        <text x={84} y={99} textAnchor="middle" fontSize={8} fontWeight={600} fill="#475569">
          {isGc ? 'DETECTOR FID / MS' : 'DETECTOR DAD / UV'}
        </text>
        {/* Side inlet/outlet stubs */}
        <line x1={8} y1={62} x2={14} y2={62} stroke={GLASS_STROKE} strokeWidth={2.5} />
        <line x1={144} y1={88} x2={150} y2={88} stroke={GLASS_STROKE} strokeWidth={2.5} />
      </g>
    );
  },
};

// 5. Equipos de laboratorio cerrados: Campana de extracción / Estufa / Mufla / Autoclave
const fumeHood: EquipmentRendererEntry = {
  def: {
    type: 'fume-hood',
    name: 'Campana / Estufa / Mufla / Autoclave',
    shortName: 'Estufa / Autoclave',
    category: 'measurement',
    tags: ['campana', 'extraccion', 'estufa', 'secado', 'mufla', 'horno', 'autoclave', 'esterilizacion', 'seguridad'],
    description: 'Unidad térmica o de seguridad: estufa de secado, horno mufla, autoclave de esterilización o campana de gases.',
    defaultParams: {
      variant: 'oven',
      isOn: true,
      temperatureC: 105,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de equipo',
        control: 'select',
        options: [
          { value: 'oven', label: 'Estufa de secado' },
          { value: 'muffle', label: 'Horno mufla (calcinación)' },
          { value: 'autoclave', label: 'Autoclave (vapor a presión)' },
          { value: 'hood', label: 'Campana de extracción de gases' },
        ],
      },
      { key: 'isOn', label: 'Encendido', control: 'toggle' },
      {
        key: 'temperatureC',
        label: 'Temperatura (°C)',
        control: 'number',
        min: 30,
        max: 1200,
        step: 5,
        unit: '°C',
        showWhen: (p) => p.variant !== 'hood',
      },
    ],
    getSize: (p) => (p.variant === 'hood' ? { width: 176, height: 186 } : { width: 136, height: 132 }),
    getPorts: (p) =>
      p.variant === 'hood'
        ? [{ id: 'exhaust', label: 'Conducto extracción', x: 88, y: 8, angle: 270, kind: 'process-out', role: 'vent' }]
        : [],
  },
  render: (p, _uid, prefix) => {
    const isOn = p.isOn !== false;
    if (p.variant === 'hood') {
      return (
        <g>
          {/* Exhaust duct */}
          <rect x={72} y={8} width={32} height={18} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
          {/* Upper hood enclosure */}
          <rect x={12} y={26} width={152} height={116} rx={6} fill={`url(#${prefix}-ceramic)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
          {/* Sash glass window */}
          <rect x={22} y={38} width={132} height={74} rx={3} fill={`url(#${prefix}-glass)`} stroke={METAL_STROKE} strokeWidth={1.4} />
          <line x1={22} y1={90} x2={154} y2={90} stroke="#0284c7" strokeWidth={2.2} />
          {/* Work bench & lower cabinet */}
          <rect x={12} y={136} width={152} height={42} rx={4} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
          <circle cx={142} cy={32} r={3.5} fill={isOn ? '#22c55e' : '#64748b'} />
          <text x={88} y={162} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#e2e8f0">
            CAMPANA DE EXTRACCIÓN
          </text>
        </g>
      );
    }

    if (p.variant === 'autoclave') {
      return (
        <g>
          <path
            d="M 28 32 A 40 16 0 0 1 108 32 L 108 118 Q 108 124 100 124 L 36 124 Q 28 124 28 118 Z"
            fill={`url(#${prefix}-metal)`}
            stroke={GLASS_STROKE}
            strokeWidth={1.85}
          />
          <line x1={24} y1={34} x2={112} y2={34} stroke={GLASS_STROKE} strokeWidth={3.5} strokeLinecap="round" />
          {/* Pressure gauge on top */}
          <circle cx={68} cy={14} r={9} fill="#ffffff" stroke={GLASS_STROKE} strokeWidth={1.4} />
          <line x1={68} y1={14} x2={73} y2={10} stroke="#ef4444" strokeWidth={1.5} />
          {/* Digital display */}
          <rect x={42} y={66} width={52} height={22} rx={4} fill="#0f172a" />
          <text x={68} y={80.5} textAnchor="middle" fontSize={9.5} fontWeight={700} fill={isOn ? '#38bdf8' : '#64748b'}>
            {isOn ? `${p.temperatureC ?? 121}°C` : 'OFF'}
          </text>
          <text x={68} y={108} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#1e293b">
            AUTOCLAVE
          </text>
        </g>
      );
    }

    // Drying oven or Muffle furnace
    const isMuffle = p.variant === 'muffle';
    return (
      <g>
        <rect x={12} y={14} width={112} height={108} rx={8} fill={isMuffle ? `url(#${prefix}-housing)` : `url(#${prefix}-ceramic)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
        {/* Door window */}
        <rect
          x={24}
          y={26}
          width={88}
          height={54}
          rx={5}
          fill={isMuffle && isOn ? '#fb923c' : '#e2e8f0'}
          fillOpacity={isMuffle && isOn ? 0.5 : 0.8}
          stroke={METAL_STROKE}
          strokeWidth={1.4}
        />
        {!isMuffle && (
          <>
            <line x1={28} y1={46} x2={108} y2={46} stroke="#64748b" strokeWidth={1.4} />
            <line x1={28} y1={64} x2={108} y2={64} stroke="#64748b" strokeWidth={1.4} />
          </>
        )}
        {/* Bottom control bar */}
        <rect x={24} y={90} width={54} height={22} rx={4} fill="#0f172a" />
        <text x={51} y={104.5} textAnchor="middle" fontSize={10} fontWeight={700} fill={isOn ? '#f97316' : '#64748b'}>
          {isOn ? `${p.temperatureC ?? (isMuffle ? 600 : 105)}°C` : 'OFF'}
        </text>
        <circle cx={96} cy={101} r={5} fill={isOn ? '#22c55e' : '#64748b'} />
      </g>
    );
  },
};

export const MEASUREMENT_ENTRIES: EquipmentRendererEntry[] = [
  analyticalBalance,
  phMeter,
  spectrophotometer,
  chromatograph,
  fumeHood,
];
