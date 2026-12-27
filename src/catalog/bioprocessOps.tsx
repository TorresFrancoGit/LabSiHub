import type { EquipmentRendererEntry } from './glassware';
import { ClippedLiquid, GLASS_STROKE, METAL_STROKE } from './svgPrimitives';

// 1. Biorreactor / Fermentador (Agitado aerobio, Airlift, Fotobiorreactor)
const bioreactor: EquipmentRendererEntry = {
  def: {
    type: 'bioreactor',
    name: 'Biorreactor / Fermentador',
    shortName: 'Biorreactor',
    category: 'process',
    tags: ['biorreactor', 'fermentador', 'biotecnologia', 'bioproceso', 'airlift', 'fotobiorreactor', 'sparger', 'aerobio', 'cultivo'],
    description: 'Biorreactor con aireador (sparger), agitación, camisa térmica y control pH/T/O₂ (agitado, airlift o fotobiorreactor).',
    defaultParams: {
      variant: 'stirred',
      liquidLevel: 68,
      liquidColor: '#22c55e',
      stirring: true,
      jacketed: true,
      temperatureC: 37,
      phValue: 7.0,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de biorreactor',
        control: 'select',
        options: [
          { value: 'stirred', label: 'Tanque agitado aerobio (STR)' },
          { value: 'airlift', label: 'Airlift / Columna de burbujeo' },
          { value: 'photobioreactor', label: 'Fotobiorreactor tubular (microalgas)' },
        ],
      },
      { key: 'temperatureC', label: 'Temperatura (°C)', control: 'number', min: 15, max: 65, step: 1, unit: '°C' },
      { key: 'phValue', label: 'Setpoint pH', control: 'number', min: 2, max: 12, step: 0.1 },
      { key: 'liquidLevel', label: 'Nivel cultivo', control: 'range', min: 20, max: 90, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color medio cultivo', control: 'color' },
    ],
    getSize: (p) => (p.variant === 'photobioreactor' ? { width: 164, height: 126 } : { width: 136, height: 176 }),
    getPorts: (p) => {
      if (p.variant === 'photobioreactor') {
        return [
          { id: 'gas-in', label: 'Inyección CO₂ / Aire', x: 8, y: 102, angle: 180, kind: 'process-in', role: 'gas' },
          { id: 'feed', label: 'Entrada medio', x: 8, y: 34, angle: 180, kind: 'process-in', role: 'process' },
          { id: 'vent', label: 'Venteo O₂', x: 156, y: 20, angle: 0, kind: 'process-out', role: 'vent' },
          { id: 'harvest', label: 'Cosecha biomasa', x: 156, y: 102, angle: 0, kind: 'process-out', role: 'liquid' },
        ];
      }
      return [
        { id: 'feed', label: 'Alimentación / Inóculo / Ácido-Base', x: 12, y: 52, angle: 180, kind: 'process-in', role: 'process' },
        { id: 'gas-in', label: 'Entrada aire / O₂ estéril (sparger)', x: 12, y: 134, angle: 180, kind: 'process-in', role: 'gas' },
        { id: 'vent', label: 'Salida gases / venteo estéril', x: 96, y: 18, angle: 270, kind: 'process-out', role: 'vent' },
        { id: 'harvest', label: 'Cosecha / Descarga fondo', x: 68, y: 168, angle: 90, kind: 'process-out', role: 'liquid' },
      ];
    },
    meta: { isVessel: true },
  },
  render: (p, uid, prefix) => {
    if (p.variant === 'photobioreactor') {
      const col = p.liquidColor ?? '#22c55e';
      return (
        <g>
          {/* Illuminated serpentine transparent tubes */}
          <rect x={16} y={14} width={132} height={102} rx={8} fill="#fefce8" fillOpacity={0.35} stroke={METAL_STROKE} strokeWidth={1.2} strokeDasharray="4 3" />
          {[28, 52, 76, 100].map((y) => (
            <rect key={y} x={22} y={y - 6} width={120} height={12} rx={6} fill={col} fillOpacity={0.62} stroke={GLASS_STROKE} strokeWidth={1.5} />
          ))}
          <path d="M 142 28 Q 152 40 142 52 M 22 52 Q 12 64 22 76 M 142 76 Q 152 88 142 100" fill="none" stroke={GLASS_STROKE} strokeWidth={4} />
          <line x1={8} y1={34} x2={22} y2={28} stroke={GLASS_STROKE} strokeWidth={2.8} />
          <line x1={8} y1={102} x2={22} y2={100} stroke={GLASS_STROKE} strokeWidth={2.8} />
          <line x1={142} y1={28} x2={156} y2={20} stroke={GLASS_STROKE} strokeWidth={2.8} />
          <line x1={142} y1={100} x2={156} y2={102} stroke={GLASS_STROKE} strokeWidth={2.8} />
          <text x={82} y={123} textAnchor="middle" fontSize={8} fontWeight={700} fill="var(--lab-text, #1e293b)">
            FOTOBIORREACTOR · {p.temperatureC ?? 28}°C
          </text>
        </g>
      );
    }

    const vesselD = 'M 28 42 A 40 16 0 0 1 108 42 L 108 138 A 40 16 0 0 1 28 138 Z';
    const isAirlift = p.variant === 'airlift';
    return (
      <g>
        {/* Thermal jacket */}
        <path d="M 22 70 L 22 142 A 46 20 0 0 0 114 142 L 114 70" fill="none" stroke="#0284c7" strokeWidth={4} strokeOpacity={0.5} strokeLinecap="round" />

        <ClippedLiquid clipId={`bio-liq-${uid}`} clipPathD={vesselD} yTop={36} yBottom={152} level={p.liquidLevel ?? 68} color={p.liquidColor ?? '#22c55e'} width={136} />
        <path d={vesselD} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.85} />

        {/* Airlift internal draft tube OR Rushton turbine agitator */}
        {isAirlift ? (
          <g>
            <line x1={48} y1={62} x2={48} y2={126} stroke={METAL_STROKE} strokeWidth={2.4} />
            <line x1={88} y1={62} x2={88} y2={126} stroke={METAL_STROKE} strokeWidth={2.4} />
          </g>
        ) : (
          <g>
            <rect x={58} y={4} width={20} height={16} rx={4} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.4} />
            <text x={68} y={15} textAnchor="middle" fontSize={8} fontWeight={700} fill="#f8fafc">
              M
            </text>
            <line x1={68} y1={20} x2={68} y2={124} stroke={METAL_STROKE} strokeWidth={2.4} />
            {/* Dual Rushton impellers */}
            <rect x={46} y={92} width={44} height={5} rx={2} fill={METAL_STROKE} />
            <rect x={46} y={118} width={44} height={5} rx={2} fill={METAL_STROKE} />
          </g>
        )}

        {/* Sparger ring + rising O2 microbubbles */}
        <path d="M 12 134 L 50 134 L 86 134" fill="none" stroke={GLASS_STROKE} strokeWidth={2.6} />
        {[54, 62, 74, 80, 58, 70].map((x, idx) => (
          <circle key={idx} cx={x} cy={126 - idx * 9} r={2.2} fill="#ffffff" stroke="#0284c7" strokeWidth={0.8} />
        ))}

        {/* Nozzles */}
        <line x1={12} y1={52} x2={28} y2={52} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={96} y1={18} x2={96} y2={34} stroke={GLASS_STROKE} strokeWidth={2.6} />
        <line x1={68} y1={154} x2={68} y2={168} stroke={GLASS_STROKE} strokeWidth={3} />

        {/* Mini telemetry readout */}
        <rect x={36} y={48} width={64} height={18} rx={4} fill="#0f172a" fillOpacity={0.88} />
        <text x={68} y={60} textAnchor="middle" fontSize={8} fontWeight={700} fill="#38bdf8">
          {p.temperatureC ?? 37}°C · pH {(p.phValue ?? 7).toFixed(1)}
        </text>
      </g>
    );
  },
};

// 2. Columna de extracción líquido-líquido (Contracorriente)
const extractionColumn: EquipmentRendererEntry = {
  def: {
    type: 'extraction-column',
    name: 'Columna de extracción líquido-líquido',
    shortName: 'Columna extracción L-L',
    category: 'process',
    tags: ['extraccion', 'liquido-liquido', 'columna', 'contracorriente', 'solvente', 'refinado', 'extracto', 'operacion unitaria'],
    description: 'Columna contracorriente con interfase de fases y platos/discos rotatorios para extracción líquido-líquido.',
    defaultParams: {
      liquidColor: '#0284c7',
      liquidColor2: '#facc15',
      trays: 6,
    },
    paramSchema: [
      { key: 'trays', label: 'Etapas / Platos', control: 'range', min: 4, max: 10, step: 1 },
      { key: 'liquidColor', label: 'Fase pesada', control: 'color' },
      { key: 'liquidColor2', label: 'Fase ligera (solvente)', control: 'color' },
    ],
    getSize: () => ({ width: 96, height: 214 }),
    getPorts: () => [
      { id: 'heavy-in', label: 'Entrada fase pesada (alimentación)', x: 8, y: 48, angle: 180, kind: 'process-in', role: 'liquid' },
      { id: 'light-in', label: 'Entrada fase ligera (solvente)', x: 8, y: 168, angle: 180, kind: 'process-in', role: 'liquid' },
      { id: 'extract-out', label: 'Salida extracto (tope)', x: 88, y: 26, angle: 0, kind: 'process-out', role: 'liquid' },
      { id: 'raffinate-out', label: 'Salida refinado (fondo)', x: 88, y: 188, angle: 0, kind: 'process-out', role: 'liquid' },
    ],
    meta: { isVessel: true },
  },
  render: (p, _uid, prefix) => {
    const trays = p.trays ?? 6;
    return (
      <g>
        {/* Top/bottom decanting enlarged heads + column barrel */}
        <path
          d="M 22 16 L 74 16 L 74 44 L 66 56 L 66 158 L 74 170 L 74 198 L 22 198 L 22 170 L 30 158 L 30 56 L 22 44 Z"
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.85}
          strokeLinejoin="round"
        />
        {/* Light phase top, heavy phase bottom */}
        <rect x={24} y={20} width={48} height={24} fill={p.liquidColor2 ?? '#facc15'} fillOpacity={0.55} />
        <rect x={32} y={48} width={32} height={114} fill={p.liquidColor ?? '#0284c7'} fillOpacity={0.32} />
        <rect x={24} y={168} width={48} height={28} fill={p.liquidColor ?? '#0284c7'} fillOpacity={0.55} />

        {/* Sieve plates / rotating discs */}
        {Array.from({ length: trays }).map((_, i) => {
          const y = 64 + (i * 86) / Math.max(1, trays - 1);
          return <line key={i} x1={32} y1={y} x2={64} y2={y} stroke={METAL_STROKE} strokeWidth={1.5} strokeDasharray="3 2" />;
        })}

        {/* 4 counter-current nozzles */}
        <line x1={8} y1={48} x2={26} y2={48} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={8} y1={168} x2={26} y2={168} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={74} y1={26} x2={88} y2={26} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={74} y1={188} x2={88} y2={188} stroke={GLASS_STROKE} strokeWidth={3} />
      </g>
    );
  },
};

// 3. Columna de adsorción / Intercambio iónico
const adsorptionColumn: EquipmentRendererEntry = {
  def: {
    type: 'adsorption-column',
    name: 'Columna de adsorción / Intercambio iónico',
    shortName: 'Adsorción / Resina',
    category: 'process',
    tags: ['adsorcion', 'carbon activado', 'zeolita', 'intercambio ionico', 'resina', 'lecho', 'operacion unitaria'],
    description: 'Lecho fijo empaquetado con carbón activado, zeolita o resinas de intercambio iónico.',
    defaultParams: {
      variant: 'carbon',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Medio adsorbente',
        control: 'select',
        options: [
          { value: 'carbon', label: 'Carbón activado (GAC)' },
          { value: 'resin', label: 'Resina de intercambio iónico' },
          { value: 'zeolite', label: 'Tamiz molecular / Zeolita' },
        ],
      },
    ],
    getSize: () => ({ width: 88, height: 156 }),
    getPorts: () => [
      { id: 'in', label: 'Alimentación superior', x: 44, y: 8, angle: 270, kind: 'process-in', role: 'process' },
      { id: 'out', label: 'Efluente tratado', x: 44, y: 148, angle: 90, kind: 'process-out', role: 'process' },
    ],
    meta: { isVessel: true },
  },
  render: (p, _uid, prefix) => {
    const bedFill =
      p.variant === 'resin' ? '#f59e0b' : p.variant === 'zeolite' ? '#cbd5e1' : '#334155';
    return (
      <g>
        <path
          d="M 18 32 A 26 14 0 0 1 70 32 L 70 124 A 26 14 0 0 1 18 124 Z"
          fill={`url(#${prefix}-metal)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.85}
        />
        <rect x={22} y={44} width={44} height={68} fill={bedFill} fillOpacity={0.55} stroke={METAL_STROKE} strokeWidth={1.1} />
        <rect x={22} y={44} width={44} height={68} fill={`url(#${prefix}-packing)`} />
        <line x1={44} y1={8} x2={44} y2={18} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={44} y1={138} x2={44} y2={148} stroke={GLASS_STROKE} strokeWidth={3} />
        <text x={44} y={82} textAnchor="middle" fontSize={8.5} fontWeight={800} fill="#ffffff">
          {p.variant === 'resin' ? 'RESINA' : p.variant === 'zeolite' ? 'ZEOLITA' : 'CARBÓN'}
        </text>
      </g>
    );
  },
};

// 4. Filtro estéril en línea / Cartucho sanitario
const sterileFilter: EquipmentRendererEntry = {
  def: {
    type: 'sterile-filter',
    name: 'Filtro estéril en línea (0,22 µm)',
    shortName: 'Filtro estéril',
    category: 'process',
    tags: ['filtro', 'esteril', 'cartucho', 'membrana', 'aire', 'biorreactor', 'bioproceso', '0.22'],
    description: 'Carcasa de filtro cartucho estéril (0,22 µm) para aireación o venteo estéril de biorreactores.',
    defaultParams: {},
    paramSchema: [],
    getSize: () => ({ width: 84, height: 64 }),
    getPorts: () => [
      { id: 'in', label: 'Entrada', x: 8, y: 32, angle: 180, kind: 'process-in', role: 'gas' },
      { id: 'out', label: 'Salida estéril', x: 76, y: 32, angle: 0, kind: 'process-out', role: 'gas' },
    ],
    meta: { isVent: true },
  },
  render: (_p, _uid, prefix) => (
    <g>
      <line x1={8} y1={32} x2={18} y2={32} stroke={GLASS_STROKE} strokeWidth={3} />
      <line x1={66} y1={32} x2={76} y2={32} stroke={GLASS_STROKE} strokeWidth={3} />
      <rect x={18} y={14} width={48} height={36} rx={8} fill={`url(#${prefix}-metal-v)`} stroke={GLASS_STROKE} strokeWidth={1.75} />
      <line x1={42} y1={16} x2={42} y2={48} stroke="#0284c7" strokeWidth={2.4} strokeDasharray="4 2" />
      <text x={42} y={59} textAnchor="middle" fontSize={7.5} fontWeight={700} fill="var(--lab-text, #334155)">
        0.22 µm
      </text>
    </g>
  ),
};

// 5. Filtro de mangas / Scrubber / Precipitador (Control de emisiones)
const baghouseScrubber: EquipmentRendererEntry = {
  def: {
    type: 'baghouse-scrubber',
    name: 'Filtro de mangas / Scrubber / Precipitador',
    shortName: 'Filtro mangas / Scrubber',
    category: 'process',
    tags: ['mangas', 'baghouse', 'scrubber', 'lavador gases', 'precipitador', 'emisiones', 'polvo', 'iso 10628'],
    description: 'Separador industrial gas-sólido o lavador húmedo de gases (Scrubber) para depuración de corrientes gaseosas.',
    defaultParams: {
      variant: 'baghouse',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tecnología',
        control: 'select',
        options: [
          { value: 'baghouse', label: 'Filtro de mangas (Baghouse)' },
          { value: 'scrubber', label: 'Scrubber / Lavador húmedo' },
          { value: 'esp', label: 'Precipitador electrostático (ESP)' },
        ],
      },
    ],
    getSize: () => ({ width: 112, height: 152 }),
    getPorts: () => [
      { id: 'gas-in', label: 'Entrada gas sucio', x: 8, y: 92, angle: 180, kind: 'process-in', role: 'gas' },
      { id: 'gas-out', label: 'Salida gas limpio', x: 56, y: 8, angle: 270, kind: 'process-out', role: 'vent' },
      { id: 'dust-out', label: 'Descarga polvo / purga', x: 56, y: 144, angle: 90, kind: 'process-out', role: 'liquid' },
    ],
  },
  render: (p, _uid, prefix) => (
    <g>
      <path d="M 18 22 L 94 22 L 94 102 L 66 134 L 46 134 L 18 102 Z" fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.85} strokeLinejoin="round" />
      {p.variant === 'scrubber' ? (
        <g>
          <line x1={26} y1={38} x2={86} y2={38} stroke="#0284c7" strokeWidth={2.2} />
          <path d="M 38 40 L 32 56 M 56 40 L 56 58 M 74 40 L 80 56" stroke="#38bdf8" strokeWidth={1.5} strokeDasharray="3 2" />
          <rect x={24} y={64} width={64} height={30} fill={`url(#${prefix}-packing)`} stroke={METAL_STROKE} strokeWidth={1} />
        </g>
      ) : p.variant === 'esp' ? (
        <g>
          {[34, 48, 62, 76].map((x) => (
            <line key={x} x1={x} y1={32} x2={x} y2={92} stroke="#ea580c" strokeWidth={2} strokeDasharray="5 3" />
          ))}
        </g>
      ) : (
        <g>
          {[32, 48, 64, 80].map((x) => (
            <rect key={x} x={x - 4.5} y={30} width={9} height={58} rx={4} fill="#f8fafc" stroke={METAL_STROKE} strokeWidth={1.3} />
          ))}
        </g>
      )}
      <line x1={8} y1={92} x2={18} y2={92} stroke={GLASS_STROKE} strokeWidth={3.2} />
      <line x1={56} y1={8} x2={56} y2={22} stroke={GLASS_STROKE} strokeWidth={3.2} />
      <line x1={56} y1={134} x2={56} y2={144} stroke={GLASS_STROKE} strokeWidth={3.2} />
    </g>
  ),
};

// 6. Sedimentador / Clarificador / Espesador circular
const clarifier: EquipmentRendererEntry = {
  def: {
    type: 'clarifier',
    name: 'Sedimentador / Clarificador / Espesador',
    shortName: 'Clarificador',
    category: 'process',
    tags: ['sedimentador', 'clarificador', 'espesador', 'lodos', 'decantacion', 'aguas', 'operacion unitaria'],
    description: 'Tanque sedimentador continuo con rastra de lodos, rebose de líquido clarificado y purga inferior de espesado.',
    defaultParams: {
      liquidColor: '#0ea5e9',
    },
    paramSchema: [{ key: 'liquidColor', label: 'Color agua', control: 'color' }],
    getSize: () => ({ width: 168, height: 102 }),
    getPorts: () => [
      { id: 'feed', label: 'Alimentación suspensión', x: 84, y: 10, angle: 270, kind: 'process-in', role: 'process' },
      { id: 'overflow', label: 'Líquido clarificado', x: 160, y: 38, angle: 0, kind: 'process-out', role: 'liquid' },
      { id: 'sludge', label: 'Lodos espesados', x: 84, y: 94, angle: 90, kind: 'process-out', role: 'liquid' },
    ],
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, _uid, prefix) => (
    <g>
      {/* Clarifier circular basin cross-section */}
      <path d="M 16 32 L 152 32 L 152 66 L 84 84 L 16 66 Z" fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.85} strokeLinejoin="round" />
      <path d="M 18 38 L 150 38 L 150 65 L 84 82 L 18 65 Z" fill={p.liquidColor ?? '#0ea5e9'} fillOpacity={0.35} />
      {/* Sludge blanket */}
      <path d="M 28 66 L 140 66 L 84 82 Z" fill="#78716c" fillOpacity={0.65} />
      {/* Center feed well & rotating rake */}
      <line x1={84} y1={10} x2={84} y2={76} stroke={METAL_STROKE} strokeWidth={2.6} />
      <line x1={32} y1={65} x2={136} y2={65} stroke={METAL_STROKE} strokeWidth={2} />
      <line x1={152} y1={38} x2={160} y2={38} stroke="#0284c7" strokeWidth={3} />
      <line x1={84} y1={84} x2={84} y2={94} stroke={GLASS_STROKE} strokeWidth={3} />
    </g>
  ),
};

// 7. Divisor / Mezclador de corrientes / Trampa de vapor
const steamSplitter: EquipmentRendererEntry = {
  def: {
    type: 'steam-splitter',
    name: 'Divisor de corriente / Trampa de vapor',
    shortName: 'Divisor / Trampa vapor',
    category: 'process',
    tags: ['divisor', 'splitter', 'tee', 'colector', 'trampa', 'vapor', 'condensado', 'tuberias'],
    description: 'Nodo distribuidor de corrientes (1 entrada → 2 salidas) o trampa automática de condensado de vapor.',
    defaultParams: {
      variant: 'splitter',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Función',
        control: 'select',
        options: [
          { value: 'splitter', label: 'Divisor / Colector (1 → 2)' },
          { value: 'steam-trap', label: 'Trampa de vapor (purgador)' },
        ],
      },
    ],
    getSize: () => ({ width: 76, height: 64 }),
    getPorts: (p) =>
      p.variant === 'steam-trap'
        ? [
            { id: 'in', label: 'Entrada vapor+condensado', x: 8, y: 32, angle: 180, kind: 'process-in', role: 'vapor' },
            { id: 'out', label: 'Descarga condensado', x: 68, y: 32, angle: 0, kind: 'process-out', role: 'liquid' },
          ]
        : [
            { id: 'in', label: 'Entrada principal', x: 8, y: 32, angle: 180, kind: 'process-bi', role: 'process' },
            { id: 'out-top', label: 'Rama superior', x: 68, y: 16, angle: 0, kind: 'process-bi', role: 'process' },
            { id: 'out-bot', label: 'Rama inferior', x: 68, y: 48, angle: 0, kind: 'process-bi', role: 'process' },
          ],
  },
  render: (p, _uid, prefix) => {
    if (p.variant === 'steam-trap') {
      return (
        <g>
          <line x1={8} y1={32} x2={22} y2={32} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={54} y1={32} x2={68} y2={32} stroke={GLASS_STROKE} strokeWidth={3} />
          <circle cx={38} cy={32} r={16} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
          <text x={38} y={36} textAnchor="middle" fontSize={10} fontWeight={800} fill="#0f172a">
            T
          </text>
        </g>
      );
    }
    return (
      <g>
        <path d="M 8 32 L 38 32 M 38 16 L 38 48 M 38 16 L 68 16 M 38 48 L 68 48" fill="none" stroke={GLASS_STROKE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={38} cy={32} r={7} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
      </g>
    );
  },
};

// 8. Extrusora / Peletizadora (ISO 10628 Grupo 13)
const extruderPelletizer: EquipmentRendererEntry = {
  def: {
    type: 'extruder-pelletizer',
    name: 'Extrusora / Peletizadora',
    shortName: 'Extrusora',
    category: 'process',
    tags: ['extrusora', 'peletizadora', 'polimeros', 'plasticos', 'conformado', 'solidos', 'iso 10628'],
    description: 'Extrusora de husillo con tolva de carga para conformado de polímeros, alimentos o pellets.',
    defaultParams: {
      temperatureC: 210,
    },
    paramSchema: [
      { key: 'temperatureC', label: 'Temp. barril (°C)', control: 'number', min: 40, max: 350, step: 10, unit: '°C' },
    ],
    getSize: () => ({ width: 162, height: 84 }),
    getPorts: () => [
      { id: 'feed', label: 'Tolva de alimentación', x: 52, y: 10, angle: 270, kind: 'process-in', role: 'process' },
      { id: 'out', label: 'Boquilla extrusión', x: 154, y: 54, angle: 0, kind: 'process-out', role: 'process' },
    ],
  },
  render: (p, _uid, prefix) => (
    <g>
      {/* Drive motor */}
      <rect x={10} y={38} width={28} height={32} rx={5} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
      {/* Feed hopper */}
      <polygon points="38,10 66,10 58,42 46,42" fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
      {/* Heated extruder barrel + die */}
      <rect x={38} y={42} width={96} height={24} rx={4} fill={`url(#${prefix}-metal-v)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
      <polygon points="134,44 152,50 152,58 134,64" fill="#ea580c" fillOpacity={0.75} stroke={GLASS_STROKE} strokeWidth={1.5} />
      <path d="M 44 46 L 52 62 L 62 46 L 70 62 L 80 46 L 88 62 L 98 46 L 106 62 L 116 46 L 124 62" fill="none" stroke="#334155" strokeWidth={1.5} />
      <text x={86} y={78} textAnchor="middle" fontSize={8} fontWeight={700} fill="var(--lab-text, #334155)">
        EXTRUSORA · {p.temperatureC ?? 210}°C
      </text>
    </g>
  ),
};

export const BIOPROCESS_OPS_ENTRIES: EquipmentRendererEntry[] = [
  bioreactor,
  extractionColumn,
  adsorptionColumn,
  sterileFilter,
  baghouseScrubber,
  clarifier,
  steamSplitter,
  extruderPelletizer,
];
