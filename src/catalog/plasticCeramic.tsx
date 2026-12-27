import type { EquipmentRendererEntry } from './glassware';
import {
  ClippedLiquid,
  GLASS_STROKE,
  GraduationMarks,
  HoseBarb,
  METAL_STROKE,
} from './svgPrimitives';

// 1. Bidón / Garrafa HDPE con canilla (Plástico)
const carboy: EquipmentRendererEntry = {
  def: {
    type: 'carboy',
    name: 'Bidón / Garrafa HDPE con canilla',
    shortName: 'Bidón HDPE',
    category: 'glassware',
    tags: ['bidon', 'garrafa', 'hdpe', 'plastico', 'polietileno', 'agua destilada', 'canilla', 'almacenamiento'],
    description: 'Garrafa plástica HDPE autoclavable de 5 a 20 L con graduación y llave inferior dispensadora.',
    defaultParams: {
      volumeMl: 10000,
      liquidLevel: 70,
      liquidColor: '#38bdf8',
      valveOpen: 100,
      substanceName: 'H₂O dest.',
    },
    paramSchema: [
      {
        key: 'volumeMl',
        label: 'Capacidad',
        control: 'select',
        options: [
          { value: 5000, label: '5 L' },
          { value: 10000, label: '10 L' },
          { value: 20000, label: '20 L' },
        ],
      },
      { key: 'liquidLevel', label: 'Nivel de líquido', control: 'range', min: 0, max: 90, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color', control: 'color' },
      { key: 'substanceName', label: 'Contenido', control: 'text' },
    ],
    getSize: () => ({ width: 122, height: 158 }),
    getPorts: () => [
      { id: 'spigot', label: 'Canilla inferior', x: 114, y: 130, angle: 0, kind: 'hose-barb', role: 'liquid' },
      { id: 'top', label: 'Tapa superior', x: 52, y: 12, angle: 270, kind: 'hose-barb', role: 'vent' },
    ],
    meta: { isVessel: true, isWaterSource: true },
  },
  render: (p, uid, prefix) => {
    const bodyD = 'M 36 28 L 68 28 L 88 46 L 88 142 Q 88 148 80 148 L 24 148 Q 16 148 16 142 L 16 46 Z';
    return (
      <g>
        {/* Carry handle */}
        <path d="M 70 32 Q 94 32 94 56 L 88 64" fill="none" stroke={GLASS_STROKE} strokeWidth={5} strokeLinecap="round" />
        {/* Lower spigot tap */}
        <HoseBarb x={88} y={130} angle={0} length={26} />
        <rect x={96} y={120} width={6} height={12} rx={2} fill="#0284c7" stroke={GLASS_STROKE} strokeWidth={1.1} />

        <ClippedLiquid clipId={`cb-liq-${uid}`} clipPathD={bodyD} yTop={44} yBottom={147} level={p.liquidLevel ?? 70} color={p.liquidColor ?? '#38bdf8'} width={122} />
        <path d={bodyD} fill="#f8fafc" fillOpacity={0.55} stroke={GLASS_STROKE} strokeWidth={1.9} strokeLinejoin="round" />
        <GraduationMarks x={20} yTop={56} yBottom={136} ticks={5} />
        {/* Screw cap */}
        <rect x={34} y={12} width={36} height={16} rx={3} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
        <text x={52} y={96} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--lab-text, #1e293b)">
          {(p.volumeMl ?? 10000) / 1000} L
        </text>
        <text x={52} y={109} textAnchor="middle" fontSize={7.5} fill="#64748b">
          HDPE · {(p.substanceName || '').slice(0, 10)}
        </text>
      </g>
    );
  },
};

// 2. Tubos plásticos cónicos Falcon / Microtubo Eppendorf (PP)
const centrifugeTube: EquipmentRendererEntry = {
  def: {
    type: 'centrifuge-tube',
    name: 'Tubo cónico Falcon / Eppendorf (PP)',
    shortName: 'Falcon / Eppendorf',
    category: 'glassware',
    tags: ['falcon', 'eppendorf', 'microtubo', 'centrifuga', 'plastico', 'pp', 'polipropileno', 'biologia'],
    description: 'Tubo cónico graduado de polipropileno con tapa rosca (15/50 mL) o microtubo Eppendorf (1,5 mL).',
    defaultParams: {
      variant: 'falcon-50',
      liquidLevel: 55,
      liquidColor: '#0ea5e9',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Presentación',
        control: 'select',
        options: [
          { value: 'falcon-50', label: 'Tubo Falcon 50 mL (PP)' },
          { value: 'falcon-15', label: 'Tubo Falcon 15 mL (PP)' },
          { value: 'eppendorf', label: 'Microtubo Eppendorf 1,5 mL' },
        ],
      },
      { key: 'liquidLevel', label: 'Nivel muestra', control: 'range', min: 0, max: 90, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color', control: 'color' },
    ],
    getSize: (p) =>
      p.variant === 'eppendorf'
        ? { width: 46, height: 84 }
        : p.variant === 'falcon-15'
          ? { width: 42, height: 132 }
          : { width: 52, height: 136 },
    getPorts: () => [],
    meta: { isVessel: true },
  },
  render: (p, uid) => {
    if (p.variant === 'eppendorf') {
      const d = 'M 14 20 L 32 20 L 32 52 L 25 76 L 21 76 L 14 52 Z';
      return (
        <g>
          {/* Flip cap */}
          <rect x={12} y={12} width={22} height={8} rx={2} fill="#e2e8f0" stroke={GLASS_STROKE} strokeWidth={1.4} />
          <path d="M 34 15 Q 40 15 40 22" fill="none" stroke={GLASS_STROKE} strokeWidth={1.4} />
          <ClippedLiquid clipId={`ep-liq-${uid}`} clipPathD={d} yTop={24} yBottom={75} level={p.liquidLevel ?? 55} color={p.liquidColor ?? '#0ea5e9'} width={46} />
          <path d={d} fill="#f8fafc" fillOpacity={0.5} stroke={GLASS_STROKE} strokeWidth={1.5} />
        </g>
      );
    }

    const is15 = p.variant === 'falcon-15';
    const w = is15 ? 42 : 52;
    const cx = w / 2;
    const hw = is15 ? 9 : 14;
    const d = `M ${cx - hw} 24 L ${cx + hw} 24 L ${cx + hw} 102 L ${cx + 3} 128 L ${cx - 3} 128 L ${cx - hw} 102 Z`;
    return (
      <g>
        <ClippedLiquid clipId={`fl-liq-${uid}`} clipPathD={d} yTop={28} yBottom={127} level={p.liquidLevel ?? 55} color={p.liquidColor ?? '#0ea5e9'} width={w} />
        <path d={d} fill="#f8fafc" fillOpacity={0.48} stroke={GLASS_STROKE} strokeWidth={1.6} />
        {/* Blue/orange screw cap */}
        <rect x={cx - hw - 2} y={10} width={(hw + 2) * 2} height={14} rx={2.5} fill={is15 ? '#ea580c' : '#2563eb'} stroke={GLASS_STROKE} strokeWidth={1.4} />
        <GraduationMarks x={cx - hw + 2} yTop={36} yBottom={98} ticks={6} />
      </g>
    );
  },
};

// 3. Material de PTFE / Teflón (Vaso, Crisol, Buzo magnético)
const ptfeVessel: EquipmentRendererEntry = {
  def: {
    type: 'ptfe-vessel',
    name: 'Material de PTFE / Teflón',
    shortName: 'PTFE / Teflón',
    category: 'glassware',
    tags: ['ptfe', 'teflon', 'plastico', 'inerte', 'hf', 'acido fluorhidrico', 'buzo', 'magnetico', 'crisol', 'vaso'],
    description: 'Vaso o crisol de PTFE químicamente inerte (apto para HF y análisis de trazas) o barra agitadora magnética.',
    defaultParams: {
      variant: 'beaker',
      liquidLevel: 45,
      liquidColor: '#06b6d4',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Elemento PTFE',
        control: 'select',
        options: [
          { value: 'beaker', label: 'Vaso de precipitados PTFE' },
          { value: 'crucible', label: 'Crisol PTFE con tapa' },
          { value: 'stir-bar', label: 'Buzo / Barra magnética PTFE' },
        ],
      },
      {
        key: 'liquidLevel',
        label: 'Nivel líquido',
        control: 'range',
        min: 0,
        max: 85,
        step: 5,
        unit: '%',
        showWhen: (p) => p.variant !== 'stir-bar',
      },
      {
        key: 'liquidColor',
        label: 'Color',
        control: 'color',
        showWhen: (p) => p.variant !== 'stir-bar',
      },
    ],
    getSize: (p) => (p.variant === 'stir-bar' ? { width: 54, height: 24 } : { width: 84, height: 96 }),
    getPorts: () => [],
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, _uid, prefix) => {
    if (p.variant === 'stir-bar') {
      return (
        <g>
          <rect x={6} y={6} width={42} height={12} rx={6} fill="#ffffff" stroke={GLASS_STROKE} strokeWidth={1.6} />
          <line x1={27} y1={5} x2={27} y2={19} stroke="#94a3b8" strokeWidth={2.5} />
        </g>
      );
    }

    if (p.variant === 'crucible') {
      return (
        <g>
          <rect x={14} y={14} width={56} height={10} rx={3} fill="#ffffff" stroke={GLASS_STROKE} strokeWidth={1.6} />
          <path d="M 18 24 L 66 24 L 62 84 Q 62 88 56 88 L 28 88 Q 22 88 22 84 Z" fill="#f8fafc" stroke={GLASS_STROKE} strokeWidth={1.8} />
          <text x={42} y={60} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#475569">
            PTFE
          </text>
        </g>
      );
    }

    return (
      <g>
        <path
          d="M 10 14 L 74 14 L 70 84 Q 70 88 64 88 L 20 88 Q 14 88 14 84 Z"
          fill={`url(#${prefix}-ceramic)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.85}
        />
        {(p.liquidLevel ?? 45) > 0 && (
          <ellipse cx={42} cy={18} rx={26} ry={4.5} fill={p.liquidColor ?? '#06b6d4'} fillOpacity={0.55} />
        )}
        <text x={42} y={58} textAnchor="middle" fontSize={9.5} fontWeight={800} fill="#334155">
          PTFE
        </text>
      </g>
    );
  },
};

// 4. Jarra graduada / Probeta plástica de polipropileno (PP)
const plasticJug: EquipmentRendererEntry = {
  def: {
    type: 'plastic-jug',
    name: 'Jarra graduada de polipropileno (PP)',
    shortName: 'Jarra PP',
    category: 'glassware',
    tags: ['jarra', 'pp', 'polipropileno', 'plastico', 'graduada', 'medicion', 'autoclavable'],
    description: 'Jarra graduada irrompible de polipropileno translúcido con asa ergonómica y pico vertedor.',
    defaultParams: {
      volumeMl: 1000,
      liquidLevel: 50,
      liquidColor: '#38bdf8',
    },
    paramSchema: [
      {
        key: 'volumeMl',
        label: 'Capacidad',
        control: 'select',
        options: [
          { value: 500, label: '500 mL' },
          { value: 1000, label: '1000 mL' },
          { value: 2000, label: '2000 mL' },
        ],
      },
      { key: 'liquidLevel', label: 'Nivel', control: 'range', min: 0, max: 90, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color', control: 'color' },
    ],
    getSize: () => ({ width: 108, height: 112 }),
    getPorts: () => [],
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, uid) => {
    const bodyD = 'M 8 14 L 78 14 L 72 98 Q 72 104 64 104 L 24 104 Q 16 104 16 98 L 14 22 Z';
    return (
      <g>
        {/* Handle */}
        <path d="M 76 24 L 94 24 Q 100 24 100 32 L 96 76 Q 96 84 86 84 L 74 84" fill="none" stroke={GLASS_STROKE} strokeWidth={5.5} strokeLinejoin="round" />
        <ClippedLiquid clipId={`pj-liq-${uid}`} clipPathD={bodyD} yTop={20} yBottom={103} level={p.liquidLevel ?? 50} color={p.liquidColor ?? '#38bdf8'} width={108} />
        <path d={bodyD} fill="#f8fafc" fillOpacity={0.55} stroke={GLASS_STROKE} strokeWidth={1.8} strokeLinejoin="round" />
        <GraduationMarks x={58} yTop={28} yBottom={92} ticks={6} />
        <text x={40} y={88} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#334155">
          {p.volumeMl ?? 1000} mL PP
        </text>
      </g>
    );
  },
};

// 5. Filtro de jeringa / Vial autosampler HPLC
const syringeFilter: EquipmentRendererEntry = {
  def: {
    type: 'syringe-filter',
    name: 'Filtro de jeringa / Vial HPLC',
    shortName: 'Filtro jeringa / Vial',
    category: 'separation',
    tags: ['filtro', 'jeringa', 'ptfe', 'nylon', '0.22', 'vial', 'hplc', 'plastico', 'esteril'],
    description: 'Filtro de membrana descartable (0,22 / 0,45 µm) conectable en línea o vial autosampler para GC/HPLC.',
    defaultParams: {
      variant: 'filter',
      liquidColor: '#0284c7',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Elemento',
        control: 'select',
        options: [
          { value: 'filter', label: 'Filtro de jeringa (0,22 µm PTFE)' },
          { value: 'vial', label: 'Vial autosampler HPLC (2 mL)' },
        ],
      },
      { key: 'liquidColor', label: 'Color', control: 'color' },
    ],
    getSize: (p) => (p.variant === 'vial' ? { width: 44, height: 74 } : { width: 74, height: 54 }),
    getPorts: (p) =>
      p.variant === 'filter'
        ? [
            { id: 'in', label: 'Entrada Luer', x: 6, y: 27, angle: 180, kind: 'hose-barb', role: 'liquid' },
            { id: 'out', label: 'Salida filtrada', x: 68, y: 27, angle: 0, kind: 'hose-barb', role: 'liquid' },
          ]
        : [],
  },
  render: (p, _uid, prefix) => {
    if (p.variant === 'vial') {
      return (
        <g>
          <rect x={14} y={8} width={16} height={10} rx={2} fill="#0284c7" stroke={GLASS_STROKE} strokeWidth={1.3} />
          <rect x={10} y={18} width={24} height={48} rx={4} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
          <rect x={12} y={40} width={20} height={24} rx={2} fill={p.liquidColor ?? '#0284c7'} fillOpacity={0.5} />
          <text x={22} y={36} textAnchor="middle" fontSize={6.5} fontWeight={700} fill="var(--lab-text, #334155)">
            2mL
          </text>
        </g>
      );
    }
    return (
      <g>
        <line x1={6} y1={27} x2={20} y2={27} stroke={GLASS_STROKE} strokeWidth={3.5} />
        <line x1={54} y1={27} x2={68} y2={27} stroke={GLASS_STROKE} strokeWidth={3.5} />
        <ellipse cx={37} cy={27} rx={17} ry={20} fill={p.liquidColor ?? '#0284c7'} fillOpacity={0.28} stroke={GLASS_STROKE} strokeWidth={1.7} />
        <line x1={37} y1={8} x2={37} y2={46} stroke={GLASS_STROKE} strokeWidth={1.8} strokeDasharray="3 2" />
        <text x={37} y={52} textAnchor="middle" fontSize={7} fontWeight={700} fill="var(--lab-text, #334155)">
          0.22 µm
        </text>
      </g>
    );
  },
};

// 6. Mortero con pilón (Porcelana / Ágata)
const mortarPestle: EquipmentRendererEntry = {
  def: {
    type: 'mortar-pestle',
    name: 'Mortero con pilón (Porcelana / Ágata)',
    shortName: 'Mortero y pilón',
    category: 'glassware',
    tags: ['mortero', 'pilon', 'porcelana', 'ceramica', 'agata', 'molienda', 'solidos', 'pulverizar'],
    description: 'Mortero pesado de porcelana o ágata con pilón para triturar y homogeneizar muestras sólidas.',
    defaultParams: {
      variant: 'porcelain',
      liquidColor: '#eab308',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Material',
        control: 'select',
        options: [
          { value: 'porcelain', label: 'Porcelana esmaltada' },
          { value: 'agate', label: 'Ágata (alta pureza)' },
        ],
      },
      { key: 'liquidColor', label: 'Color sólido molido', control: 'color' },
    ],
    getSize: () => ({ width: 112, height: 88 }),
    getPorts: () => [],
  },
  render: (p, _uid, prefix) => {
    const fill = p.variant === 'agate' ? '#cbd5e1' : `url(#${prefix}-ceramic)`;
    return (
      <g>
        {/* Pestle resting diagonally */}
        <path
          d="M 78 10 Q 90 12 86 24 L 62 56 L 48 48 L 72 14 Q 75 9 78 10 Z"
          fill={fill}
          stroke={GLASS_STROKE}
          strokeWidth={1.65}
        />
        {/* Ground powder inside */}
        <ellipse cx={54} cy={44} rx={30} ry={7} fill={p.liquidColor ?? '#eab308'} fillOpacity={0.65} />
        {/* Heavy ceramic bowl */}
        <path
          d="M 12 40 L 96 40 Q 94 74 74 78 L 76 82 L 32 82 L 34 78 Q 14 74 12 40 Z"
          fill={fill}
          stroke={GLASS_STROKE}
          strokeWidth={1.85}
          strokeLinejoin="round"
        />
        <line x1={16} y1={46} x2={92} y2={46} stroke="#94a3b8" strokeWidth={1.1} />
      </g>
    );
  },
};

// 7. Placa de toque de porcelana (Spot plate)
const spotPlate: EquipmentRendererEntry = {
  def: {
    type: 'spot-plate',
    name: 'Placa de toque (Porcelana)',
    shortName: 'Placa de toque',
    category: 'glassware',
    tags: ['placa', 'toque', 'porcelana', 'ceramica', 'ensayos', 'gota', 'colorimetria', 'cualitativa'],
    description: 'Placa de porcelana blanca con pocillos cóncavos para ensayos cualitativos a la gota.',
    defaultParams: {
      liquidColor: '#ec4899',
      liquidColor2: '#0ea5e9',
    },
    paramSchema: [
      { key: 'liquidColor', label: 'Color reacción 1', control: 'color' },
      { key: 'liquidColor2', label: 'Color reacción 2', control: 'color' },
    ],
    getSize: () => ({ width: 112, height: 76 }),
    getPorts: () => [],
  },
  render: (p, _uid, prefix) => (
    <g>
      <rect x={8} y={10} width={96} height={56} rx={8} fill={`url(#${prefix}-ceramic)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
      {[28, 56, 84].map((cx, ci) =>
        [26, 50].map((cy, ri) => {
          const fill = (ci + ri) % 3 === 0 ? (p.liquidColor ?? '#ec4899') : (ci + ri) % 3 === 1 ? (p.liquidColor2 ?? '#0ea5e9') : '#e2e8f0';
          return (
            <circle
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              r={8.5}
              fill={fill}
              fillOpacity={0.62}
              stroke="#64748b"
              strokeWidth={1.2}
            />
          );
        }),
      )}
    </g>
  ),
};

// 8. Crisol filtrante Gooch (Porcelana / Vidrio sinterizado)
const goochCrucible: EquipmentRendererEntry = {
  def: {
    type: 'gooch-crucible',
    name: 'Crisol filtrante Gooch',
    shortName: 'Crisol Gooch',
    category: 'separation',
    tags: ['gooch', 'crisol', 'filtrante', 'porcelana', 'ceramica', 'sinterizado', 'gravimetria', 'vacio'],
    description: 'Crisol de porcelana o vidrio sinterizado con placa porosa y adaptador Walter para filtración gravimétrica al vacío.',
    defaultParams: {
      variant: 'porcelain',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Material',
        control: 'select',
        options: [
          { value: 'porcelain', label: 'Porcelana (placa perforada)' },
          { value: 'sintered', label: 'Vidrio borosilicato sinterizado' },
        ],
      },
    ],
    getSize: () => ({ width: 68, height: 84 }),
    getPorts: () => [
      { id: 'top', label: 'Carga muestra', x: 34, y: 10, angle: 270, kind: 'ground-joint-female', role: 'liquid', jointSize: 'liso' },
      { id: 'bottom', label: 'Acople a Kitasato', x: 34, y: 76, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: '24/40' },
    ],
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, _uid, prefix) => (
    <g>
      <path
        d="M 14 10 L 54 10 L 48 56 L 20 56 Z"
        fill={p.variant === 'sintered' ? `url(#${prefix}-glass)` : `url(#${prefix}-ceramic)`}
        stroke={GLASS_STROKE}
        strokeWidth={1.75}
      />
      <rect x={21} y={48} width={26} height={5} fill="#cbd5e1" stroke={GLASS_STROKE} strokeWidth={1} />
      {/* Rubber Walter adapter */}
      <polygon points="18,56 50,56 44,76 24,76" fill={`url(#${prefix}-rubber)`} stroke={GLASS_STROKE} strokeWidth={1.3} />
    </g>
  ),
};

// 9. Utensilios de pesada y manipulación (Espátula + Barquilla / Pinza crisol / Varilla / Propipeta)
const labTools: EquipmentRendererEntry = {
  def: {
    type: 'lab-tools',
    name: 'Utensilios (Espátula / Barquilla / Pinza / Propipeta)',
    shortName: 'Espátula / Pinza',
    category: 'support',
    tags: ['espatula', 'barquilla', 'pesada', 'plastico', 'pinza', 'crisol', 'varilla', 'propipeta', 'metal'],
    description: 'Accesorios esenciales de mesada: barquilla de pesada con espátula, pinza de crisol, varilla de vidrio o propipeta.',
    defaultParams: {
      variant: 'weigh-boat',
      liquidColor: '#f8fafc',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Utensilio',
        control: 'select',
        options: [
          { value: 'weigh-boat', label: 'Barquilla plástica + Espátula inox' },
          { value: 'tongs', label: 'Pinza metálica para crisol' },
          { value: 'stir-rod', label: 'Varilla agitadora de vidrio' },
          { value: 'pipette-bulb', label: 'Propipeta de goma (3 válvulas)' },
        ],
      },
      { key: 'liquidColor', label: 'Color sólido', control: 'color', showWhen: (p) => p.variant === 'weigh-boat' },
    ],
    getSize: (p) =>
      p.variant === 'stir-rod'
        ? { width: 24, height: 132 }
        : p.variant === 'pipette-bulb'
          ? { width: 58, height: 92 }
          : { width: 108, height: 64 },
    getPorts: () => [],
  },
  render: (p, _uid, prefix) => {
    if (p.variant === 'stir-rod') {
      return (
        <rect x={9} y={8} width={6} height={116} rx={3} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.4} />
      );
    }
    if (p.variant === 'pipette-bulb') {
      return (
        <g>
          <circle cx={29} cy={46} r={18} fill="#dc2626" fillOpacity={0.86} stroke={GLASS_STROKE} strokeWidth={1.6} />
          <rect x={25} y={10} width={8} height={18} rx={3} fill="#dc2626" stroke={GLASS_STROKE} strokeWidth={1.4} />
          <rect x={25} y={64} width={8} height={20} rx={3} fill="#dc2626" stroke={GLASS_STROKE} strokeWidth={1.4} />
          <rect x={33} y={70} width={16} height={7} rx={3} fill="#dc2626" stroke={GLASS_STROKE} strokeWidth={1.3} />
          <text x={29} y={50} textAnchor="middle" fontSize={8} fontWeight={700} fill="#ffffff">
            S / E
          </text>
        </g>
      );
    }
    if (p.variant === 'tongs') {
      return (
        <g>
          <path d="M 12 22 L 56 32 L 96 14" fill="none" stroke={METAL_STROKE} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M 12 42 L 56 32 L 96 50" fill="none" stroke={METAL_STROKE} strokeWidth={3.5} strokeLinecap="round" />
          <circle cx={14} cy={22} r={7} fill="none" stroke={METAL_STROKE} strokeWidth={2.5} />
          <circle cx={14} cy={42} r={7} fill="none" stroke={METAL_STROKE} strokeWidth={2.5} />
          <circle cx={56} cy={32} r={3.5} fill="#0f172a" />
        </g>
      );
    }
    // Plastic weighing boat + stainless steel spatula
    return (
      <g>
        <path d="M 12 36 L 78 36 L 70 54 L 20 54 Z" fill="#ffffff" stroke={GLASS_STROKE} strokeWidth={1.6} strokeLinejoin="round" />
        <ellipse cx={45} cy={36} rx={22} ry={5} fill={p.liquidColor ?? '#f8fafc'} stroke="#94a3b8" strokeWidth={1} />
        <line x1={38} y1={32} x2={100} y2={12} stroke={METAL_STROKE} strokeWidth={3.2} strokeLinecap="round" />
        <ellipse cx={36} cy={33} rx={7} ry={3} transform="rotate(-18 36 33)" fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.1} />
      </g>
    );
  },
};

export const PLASTIC_CERAMIC_ENTRIES: EquipmentRendererEntry[] = [
  carboy,
  centrifugeTube,
  ptfeVessel,
  plasticJug,
  syringeFilter,
  mortarPestle,
  spotPlate,
  goochCrucible,
  labTools,
];
