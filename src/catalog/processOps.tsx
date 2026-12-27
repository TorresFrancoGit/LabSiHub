import type { EquipmentRendererEntry } from './glassware';
import { ClippedLiquid, GLASS_STROKE, METAL_STROKE } from './svgPrimitives';

// 1. Columna de destilación / absorción / stripping (Proceso)
const distillationColumn: EquipmentRendererEntry = {
  def: {
    type: 'distillation-column',
    name: 'Columna de destilación / absorción',
    shortName: 'Columna de proceso',
    category: 'process',
    tags: ['columna', 'torre', 'destilacion', 'absorcion', 'stripping', 'platos', 'relleno', 'operacion unitaria'],
    description: 'Torre industrial/piloto configurable con platos o empaque, alimentación, tope y fondos.',
    defaultParams: {
      variant: 'trays',
      trays: 8,
      hasCondenserReboiler: true,
      heightScale: 1,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Internos',
        control: 'select',
        options: [
          { value: 'trays', label: 'Columna de platos' },
          { value: 'packed', label: 'Columna rellena / empacada' },
        ],
      },
      {
        key: 'trays',
        label: 'Número de platos',
        control: 'range',
        min: 4,
        max: 14,
        step: 1,
        showWhen: (p) => p.variant !== 'packed',
      },
      { key: 'hasCondenserReboiler', label: 'Mostrar condensador y rehervidor', control: 'toggle' },
      { key: 'heightScale', label: 'Altura', control: 'range', min: 0.8, max: 1.4, step: 0.1, unit: 'x' },
    ],
    getSize: (p) => ({
      width: p.hasCondenserReboiler ? 168 : 96,
      height: Math.round(240 * (p.heightScale ?? 1)),
    }),
    getPorts: (p) => {
      const h = Math.round(240 * (p.heightScale ?? 1));
      const hasAux = p.hasCondenserReboiler !== false;
      const cx = hasAux ? 56 : 48;
      return [
        { id: 'feed', label: 'Alimentación (F)', x: cx - 32, y: Math.round(h * 0.52), angle: 180, kind: 'process-in', role: 'process' },
        { id: 'top', label: 'Destilado / Tope (D)', x: hasAux ? 160 : cx, y: hasAux ? 30 : 8, angle: hasAux ? 0 : 270, kind: 'process-out', role: 'vapor' },
        { id: 'bottom', label: 'Fondos / Residuo (B)', x: hasAux ? 160 : cx, y: hasAux ? h - 22 : h - 8, angle: hasAux ? 0 : 90, kind: 'process-out', role: 'liquid' },
      ];
    },
    meta: { isVessel: true },
  },
  render: (p, _uid, prefix) => {
    const s = p.heightScale ?? 1;
    const h = Math.round(240 * s);
    const hasAux = p.hasCondenserReboiler !== false;
    const cx = hasAux ? 56 : 48;
    const w = 52;
    const top = 26;
    const bot = h - 26;
    const bodyH = bot - top;
    const trays = p.trays ?? 8;

    return (
      <g>
        {/* Main cylindrical column with elliptical heads */}
        <path
          d={`M ${cx - w / 2} ${top + 16} A ${w / 2} 16 0 0 1 ${cx + w / 2} ${top + 16} L ${cx + w / 2} ${bot - 16} A ${w / 2} 16 0 0 1 ${cx - w / 2} ${bot - 16} Z`}
          fill={`url(#${prefix}-metal)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.85}
        />

        {/* Internals: trays or packed sections */}
        {p.variant === 'packed' ? (
          <>
            <rect x={cx - w / 2 + 5} y={top + 28} width={w - 10} height={bodyH * 0.34} fill={`url(#${prefix}-packing)`} stroke={METAL_STROKE} strokeWidth={1.1} />
            <rect x={cx - w / 2 + 5} y={top + 28 + bodyH * 0.44} width={w - 10} height={bodyH * 0.34} fill={`url(#${prefix}-packing)`} stroke={METAL_STROKE} strokeWidth={1.1} />
          </>
        ) : (
          Array.from({ length: trays }).map((_, i) => {
            const y = top + 24 + ((bodyH - 48) * (i + 0.5)) / trays;
            const leftGap = i % 2 === 0;
            return (
              <line
                key={i}
                x1={leftGap ? cx - w / 2 + 10 : cx - w / 2 + 3}
                y1={y}
                x2={leftGap ? cx + w / 2 - 3 : cx + w / 2 - 10}
                y2={y}
                stroke="#334155"
                strokeWidth={1.4}
                strokeDasharray="4 2"
              />
            );
          })
        )}

        {/* Feed nozzle */}
        <line x1={cx - w / 2 - 8} y1={Math.round(h * 0.52)} x2={cx - w / 2} y2={Math.round(h * 0.52)} stroke={GLASS_STROKE} strokeWidth={3} />

        {/* Optional overhead condenser & bottom reboiler loop */}
        {hasAux ? (
          <g>
            {/* Overhead vapor line -> Condenser -> Reflux + Distillate */}
            <path d={`M ${cx} ${top} L ${cx} 12 L 122 12 L 122 20`} fill="none" stroke={GLASS_STROKE} strokeWidth={1.8} />
            <circle cx={122} cy={30} r={11} fill="#e0f2fe" stroke={GLASS_STROKE} strokeWidth={1.6} />
            <path d="M 114 30 L 120 25 L 124 35 L 130 30" fill="none" stroke="#0284c7" strokeWidth={1.6} />
            <line x1={133} y1={30} x2={160} y2={30} stroke={GLASS_STROKE} strokeWidth={1.8} />
            <path d={`M 122 41 L 122 50 L ${cx + w / 2} 50`} fill="none" stroke="#0284c7" strokeWidth={1.5} />

            {/* Bottoms -> Reboiler -> Boilup + Bottoms product */}
            <path d={`M ${cx} ${bot} L ${cx} ${h - 10} L 122 ${h - 10} L 122 ${h - 22}`} fill="none" stroke={GLASS_STROKE} strokeWidth={1.8} />
            <circle cx={122} cy={h - 22} r={11} fill="#ffedd5" stroke={GLASS_STROKE} strokeWidth={1.6} />
            <path d={`M 114 ${h - 22} L 120 ${h - 27} L 124 ${h - 17} L 130 ${h - 22}`} fill="none" stroke="#ea580c" strokeWidth={1.6} />
            <line x1={133} y1={h - 22} x2={160} y2={h - 22} stroke={GLASS_STROKE} strokeWidth={1.8} />
            <path d={`M 122 ${h - 33} L 122 ${h - 44} L ${cx + w / 2} ${h - 44}`} fill="none" stroke="#ea580c" strokeWidth={1.5} />
          </g>
        ) : (
          <>
            <line x1={cx} y1={8} x2={cx} y2={top} stroke={GLASS_STROKE} strokeWidth={2.5} />
            <line x1={cx} y1={bot} x2={cx} y2={h - 8} stroke={GLASS_STROKE} strokeWidth={2.5} />
          </>
        )}

        {/* Base skirt */}
        <line x1={cx - 18} y1={bot - 2} x2={cx - 24} y2={h - 6} stroke={METAL_STROKE} strokeWidth={2.4} />
        <line x1={cx + 18} y1={bot - 2} x2={cx + 24} y2={h - 6} stroke={METAL_STROKE} strokeWidth={2.4} />
      </g>
    );
  },
};

// 2. Intercambiador de calor (Carcasa y tubos, Placas, Doble tubo)
const heatExchanger: EquipmentRendererEntry = {
  def: {
    type: 'heat-exchanger',
    name: 'Intercambiador de calor',
    shortName: 'Intercambiador',
    category: 'process',
    tags: ['intercambiador', 'calor', 'carcasa', 'tubos', 'placas', 'doble tubo', 'termico', 'operacion unitaria'],
    description: 'Intercambiador de calor configurable entre carcasa y tubos, placas o doble tubo con 4 puertos.',
    defaultParams: {
      variant: 'shell-tube',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Configuración',
        control: 'select',
        options: [
          { value: 'shell-tube', label: 'Carcasa y tubos (Shell & Tube)' },
          { value: 'plate', label: 'Intercambiador de placas' },
          { value: 'double-pipe', label: 'Doble tubo (horquilla)' },
          { value: 'air-cooler', label: 'Aeroenfriador (Fin-Fan)' },
        ],
      },
    ],
    getSize: (p) => {
      if (p.variant === 'plate') return { width: 118, height: 102 };
      return { width: 168, height: 84 };
    },
    getPorts: (p) => {
      if (p.variant === 'plate') {
        return [
          { id: 'hot-in', label: 'Entrada caliente', x: 8, y: 24, angle: 180, kind: 'process-in', role: 'process' },
          { id: 'hot-out', label: 'Salida caliente', x: 8, y: 78, angle: 180, kind: 'process-out', role: 'process' },
          { id: 'cold-in', label: 'Entrada fría', x: 110, y: 78, angle: 0, kind: 'process-in', role: 'coolant-in' },
          { id: 'cold-out', label: 'Salida fría', x: 110, y: 24, angle: 0, kind: 'process-out', role: 'coolant-out' },
        ];
      }
      return [
        { id: 'tube-in', label: 'Entrada tubos', x: 8, y: 42, angle: 180, kind: 'process-in', role: 'process' },
        { id: 'tube-out', label: 'Salida tubos', x: 160, y: 42, angle: 0, kind: 'process-out', role: 'process' },
        { id: 'shell-in', label: 'Entrada carcasa', x: 46, y: 8, angle: 270, kind: 'process-in', role: 'coolant-in' },
        { id: 'shell-out', label: 'Salida carcasa', x: 122, y: 76, angle: 90, kind: 'process-out', role: 'coolant-out' },
      ];
    },
  },
  render: (p, _uid, prefix) => {
    if (p.variant === 'plate') {
      return (
        <g>
          {/* End pressure frames */}
          <rect x={16} y={14} width={10} height={74} rx={3} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
          <rect x={92} y={14} width={10} height={74} rx={3} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
          {/* Corrugated plates pack */}
          {[30, 38, 46, 54, 62, 70, 78, 86].map((x, idx) => (
            <line
              key={x}
              x1={x}
              y1={18}
              x2={x}
              y2={84}
              stroke={idx % 2 === 0 ? '#0284c7' : '#ea580c'}
              strokeWidth={3.2}
              strokeOpacity={0.75}
            />
          ))}
          <rect x={26} y={18} width={66} height={66} fill="none" stroke={GLASS_STROKE} strokeWidth={1.6} />
          {/* 4 nozzles */}
          <line x1={8} y1={24} x2={16} y2={24} stroke="#ea580c" strokeWidth={3.5} />
          <line x1={8} y1={78} x2={16} y2={78} stroke="#fb923c" strokeWidth={3.5} />
          <line x1={102} y1={78} x2={110} y2={78} stroke="#0284c7" strokeWidth={3.5} />
          <line x1={102} y1={24} x2={110} y2={24} stroke="#38bdf8" strokeWidth={3.5} />
        </g>
      );
    }

    if (p.variant === 'air-cooler') {
      return (
        <g>
          <rect x={18} y={14} width={132} height={40} rx={6} fill={`url(#${prefix}-metal-v)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
          {[28, 44, 60, 76, 92, 108, 124, 140].map((x) => (
            <line key={x} x1={x} y1={16} x2={x} y2={52} stroke="#64748b" strokeWidth={1.2} />
          ))}
          {/* Fan blades below */}
          <ellipse cx={60} cy={68} rx={22} ry={5} fill="#cbd5e1" stroke={GLASS_STROKE} strokeWidth={1.3} />
          <ellipse cx={108} cy={68} rx={22} ry={5} fill="#cbd5e1" stroke={GLASS_STROKE} strokeWidth={1.3} />
          <line x1={8} y1={42} x2={18} y2={42} stroke={GLASS_STROKE} strokeWidth={3.2} />
          <line x1={150} y1={42} x2={160} y2={42} stroke={GLASS_STROKE} strokeWidth={3.2} />
        </g>
      );
    }

    if (p.variant === 'double-pipe') {
      return (
        <g>
          {/* Outer annulus pipe */}
          <rect x={24} y={24} width={120} height={36} rx={18} fill={`url(#${prefix}-coolant)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
          {/* Inner hot pipe */}
          <rect x={10} y={35} width={148} height={14} rx={5} fill="#fed7aa" stroke="#c2410c" strokeWidth={1.6} />
          {/* Shell nozzles */}
          <line x1={46} y1={8} x2={46} y2={24} stroke={GLASS_STROKE} strokeWidth={3.5} />
          <line x1={122} y1={60} x2={122} y2={76} stroke={GLASS_STROKE} strokeWidth={3.5} />
        </g>
      );
    }

    // Shell & tube heat exchanger
    return (
      <g>
        {/* Shell nozzles */}
        <rect x={42} y={8} width={8} height={14} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.4} />
        <rect x={118} y={62} width={8} height={14} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.4} />
        {/* Tube nozzles */}
        <rect x={8} y={38} width={10} height={8} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.4} />
        <rect x={150} y={38} width={10} height={8} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.4} />

        {/* Shell cylinder + hemispherical bonnets */}
        <path
          d="M 32 20 L 136 20 A 20 22 0 0 1 136 64 L 32 64 A 20 22 0 0 1 32 20 Z"
          fill={`url(#${prefix}-metal-v)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.85}
        />
        {/* Tube sheets */}
        <line x1={34} y1={20} x2={34} y2={64} stroke={GLASS_STROKE} strokeWidth={2.2} />
        <line x1={134} y1={20} x2={134} y2={64} stroke={GLASS_STROKE} strokeWidth={2.2} />
        {/* Internal tube bundle + baffles */}
        {[31, 42, 53].map((y) => (
          <line key={y} x1={34} y1={y} x2={134} y2={y} stroke="#0369a1" strokeWidth={1.6} strokeOpacity={0.75} />
        ))}
        <line x1={62} y1={21} x2={62} y2={52} stroke={METAL_STROKE} strokeWidth={1.6} />
        <line x1={84} y1={32} x2={84} y2={63} stroke={METAL_STROKE} strokeWidth={1.6} />
        <line x1={106} y1={21} x2={106} y2={52} stroke={METAL_STROKE} strokeWidth={1.6} />
      </g>
    );
  },
};

// 3. Reactor químico (CSTR, Batch, PFR, Lecho fijo)
const reactor: EquipmentRendererEntry = {
  def: {
    type: 'reactor',
    name: 'Reactor químico',
    shortName: 'Reactor',
    category: 'process',
    tags: ['reactor', 'cstr', 'batch', 'pfr', 'tubular', 'catalitico', 'lecho fijo', 'agitador', 'camisa'],
    description: 'Reactor CSTR agitado con camisa, discontinuo (Batch), tubular (PFR) o catalítico de lecho fijo.',
    defaultParams: {
      variant: 'cstr',
      liquidLevel: 65,
      liquidColor: '#14b8a6',
      jacketed: true,
      stirring: true,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de reactor',
        control: 'select',
        options: [
          { value: 'cstr', label: 'CSTR (tanque agitado continuo)' },
          { value: 'batch', label: 'Reactor Batch (discontinuo)' },
          { value: 'pfr', label: 'PFR (flujo pistón tubular)' },
          { value: 'fixed-bed', label: 'Reactor de lecho fijo (catalítico)' },
          { value: 'fluidized-bed', label: 'Reactor de lecho fluidizado' },
        ],
      },
      {
        key: 'jacketed',
        label: 'Camisa de intercambio térmico',
        control: 'toggle',
        showWhen: (p) => p.variant === 'cstr' || p.variant === 'batch',
      },
      {
        key: 'stirring',
        label: 'Agitador mecánico',
        control: 'toggle',
        showWhen: (p) => p.variant === 'cstr' || p.variant === 'batch',
      },
      {
        key: 'liquidLevel',
        label: 'Nivel de reacción',
        control: 'range',
        min: 0,
        max: 90,
        step: 5,
        unit: '%',
        showWhen: (p) => p.variant === 'cstr' || p.variant === 'batch',
      },
      { key: 'liquidColor', label: 'Color de medio', control: 'color' },
    ],
    getSize: (p) => (p.variant === 'pfr' ? { width: 168, height: 68 } : { width: 118, height: 156 }),
    getPorts: (p) => {
      if (p.variant === 'pfr') {
        return [
          { id: 'in', label: 'Alimentación reactivos', x: 8, y: 34, angle: 180, kind: 'process-in', role: 'process' },
          { id: 'out', label: 'Salida producto', x: 160, y: 34, angle: 0, kind: 'process-out', role: 'process' },
        ];
      }
      return [
        { id: 'feed', label: 'Alimentación', x: 10, y: 48, angle: 180, kind: 'process-in', role: 'process' },
        { id: 'vent', label: 'Venteo / Gas', x: 84, y: 18, angle: 270, kind: 'process-out', role: 'vent' },
        { id: 'outlet', label: 'Descarga / Producto', x: 59, y: 148, angle: 90, kind: 'process-out', role: 'process' },
        { id: 'side-out', label: 'Salida lateral', x: 108, y: 112, angle: 0, kind: 'process-out', role: 'process' },
      ];
    },
    meta: { isVessel: true },
  },
  render: (p, uid, prefix) => {
    if (p.variant === 'pfr') {
      return (
        <g>
          <rect x={16} y={16} width={136} height={36} rx={10} fill={`url(#${prefix}-metal-v)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
          <line x1={8} y1={34} x2={16} y2={34} stroke={GLASS_STROKE} strokeWidth={3.5} />
          <line x1={152} y1={34} x2={160} y2={34} stroke={GLASS_STROKE} strokeWidth={3.5} />
          <path d="M 32 34 L 136 34" stroke={p.liquidColor ?? '#14b8a6'} strokeWidth={6} strokeOpacity={0.5} strokeLinecap="round" />
          <text x={84} y={38} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0f172a">
            PFR
          </text>
        </g>
      );
    }

    const vesselD = 'M 22 44 A 37 16 0 0 1 96 44 L 96 122 A 37 16 0 0 1 22 122 Z';
    return (
      <g>
        {/* Thermal jacket around lower body */}
        {p.jacketed !== false && p.variant !== 'fixed-bed' && (
          <path
            d="M 16 64 L 16 126 A 43 20 0 0 0 102 126 L 102 64"
            fill="none"
            stroke="#0284c7"
            strokeWidth={4.5}
            strokeOpacity={0.55}
            strokeLinecap="round"
          />
        )}

        {/* Vessel contents */}
        {p.variant === 'fixed-bed' || p.variant === 'fluidized-bed' ? (
          <>
            <path d={vesselD} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.85} />
            <rect
              x={26}
              y={p.variant === 'fluidized-bed' ? 74 : 54}
              width={66}
              height={p.variant === 'fluidized-bed' ? 42 : 62}
              fill={`url(#${prefix}-packing)`}
              stroke={METAL_STROKE}
              strokeWidth={1.2}
            />
            {p.variant === 'fluidized-bed' && (
              <g fill="#0284c7" fillOpacity={0.65}>
                <circle cx={42} cy={66} r={2.5} />
                <circle cx={58} cy={60} r={2.2} />
                <circle cx={74} cy={68} r={2.5} />
                <circle cx={66} cy={52} r={2} />
              </g>
            )}
            <text x={59} y={99} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#0f172a">
              {p.variant === 'fluidized-bed' ? 'LECHO FLUID.' : 'CATALIZADOR'}
            </text>
          </>
        ) : (
          <>
            <ClippedLiquid
              clipId={`rx-liq-${uid}`}
              clipPathD={vesselD}
              yTop={34}
              yBottom={136}
              level={p.liquidLevel ?? 65}
              color={p.liquidColor ?? '#14b8a6'}
              width={118}
            />
            <path d={vesselD} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.85} />
          </>
        )}

        {/* Agitator motor & shaft */}
        {p.stirring !== false && p.variant !== 'fixed-bed' && (
          <g>
            <rect x={49} y={4} width={20} height={16} rx={4} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.4} />
            <text x={59} y={15} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#f8fafc">
              M
            </text>
            <line x1={59} y1={20} x2={59} y2={112} stroke={METAL_STROKE} strokeWidth={2.4} />
            {/* Impeller blades */}
            <path d="M 38 106 Q 48 118 59 112 Q 70 106 80 118" fill="none" stroke={GLASS_STROKE} strokeWidth={3} strokeLinecap="round" />
          </g>
        )}

        {/* Nozzles */}
        <line x1={10} y1={48} x2={22} y2={48} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={84} y1={18} x2={84} y2={33} stroke={GLASS_STROKE} strokeWidth={2.6} />
        <line x1={59} y1={138} x2={59} y2={148} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={96} y1={112} x2={108} y2={112} stroke={GLASS_STROKE} strokeWidth={3} />
      </g>
    );
  },
};

// 4. Bomba / Compresor de proceso
const pump: EquipmentRendererEntry = {
  def: {
    type: 'pump',
    name: 'Bomba / Compresor de proceso',
    shortName: 'Bomba de proceso',
    category: 'process',
    tags: ['bomba', 'centrifuga', 'desplazamiento', 'compresor', 'impulsion', 'flujo', 'operacion unitaria'],
    description: 'Bomba centrífuga, desplazamiento positivo o compresor con estado encendido/apagado.',
    defaultParams: {
      variant: 'centrifugal',
      isOn: true,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo',
        control: 'select',
        options: [
          { value: 'centrifugal', label: 'Bomba centrífuga' },
          { value: 'positive', label: 'Desplazamiento positivo' },
          { value: 'compressor', label: 'Compresor / Soplador' },
          { value: 'ejector', label: 'Eyector de vapor / vacío' },
        ],
      },
      { key: 'isOn', label: 'En operación', control: 'toggle' },
    ],
    getSize: () => ({ width: 84, height: 74 }),
    getPorts: () => [
      { id: 'in', label: 'Succión (entrada)', x: 8, y: 40, angle: 180, kind: 'process-in', role: 'process' },
      { id: 'out', label: 'Descarga (salida)', x: 76, y: 18, angle: 0, kind: 'process-out', role: 'process' },
    ],
    meta: { isPump: true },
  },
  render: (p, _uid, prefix) => {
    const isOn = p.isOn !== false;
    if (p.variant === 'ejector') {
      return (
        <g>
          <path d="M 10 26 L 38 36 L 74 20 L 74 58 L 38 42 L 10 52 Z" fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.75} strokeLinejoin="round" />
          <line x1={8} y1={40} x2={14} y2={40} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={70} y1={18} x2={76} y2={18} stroke={GLASS_STROKE} strokeWidth={3} />
          <text x={52} y={42} textAnchor="middle" fontSize={7.5} fontWeight={700} fill="#0f172a">
            EYECT
          </text>
        </g>
      );
    }
    if (p.variant === 'compressor') {
      return (
        <g>
          <polygon
            points="16,16 68,26 68,54 16,64"
            fill={`url(#${prefix}-metal)`}
            stroke={GLASS_STROKE}
            strokeWidth={1.85}
            strokeLinejoin="round"
          />
          <line x1={8} y1={40} x2={16} y2={40} stroke={GLASS_STROKE} strokeWidth={3.2} />
          <line x1={68} y1={18} x2={76} y2={18} stroke={GLASS_STROKE} strokeWidth={3.2} />
          <line x1={68} y1={34} x2={68} y2={18} stroke={GLASS_STROKE} strokeWidth={3} />
          <circle cx={40} cy={40} r={5} fill={isOn ? '#22c55e' : '#94a3b8'} />
        </g>
      );
    }

    return (
      <g>
        {/* Base feet */}
        <path d="M 22 66 L 34 54 L 50 54 L 62 66 Z" fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
        {/* Suction & tangent discharge pipes */}
        <line x1={8} y1={40} x2={22} y2={40} stroke={GLASS_STROKE} strokeWidth={4} />
        <line x1={42} y1={18} x2={76} y2={18} stroke={GLASS_STROKE} strokeWidth={4} />
        {/* Volute casing */}
        <circle cx={42} cy={40} r={22} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.85} />
        {/* Impeller / internal symbol */}
        {p.variant === 'positive' ? (
          <>
            <circle cx={36} cy={40} r={8} fill="none" stroke={METAL_STROKE} strokeWidth={1.8} />
            <circle cx={48} cy={40} r={8} fill="none" stroke={METAL_STROKE} strokeWidth={1.8} />
          </>
        ) : (
          <polygon points="34,28 56,40 34,52" fill={isOn ? '#0284c7' : '#94a3b8'} fillOpacity={0.85} stroke={GLASS_STROKE} strokeWidth={1.3} />
        )}
        <circle cx={42} cy={40} r={3.5} fill={isOn ? '#22c55e' : '#64748b'} />
      </g>
    );
  },
};

// 5. Válvula de proceso (Compuerta, Globo, Bola, Check, Control, Alivio)
const valve: EquipmentRendererEntry = {
  def: {
    type: 'valve',
    name: 'Válvula de proceso',
    shortName: 'Válvula',
    category: 'process',
    tags: ['valvula', 'compuerta', 'globo', 'bola', 'check', 'control', 'alivio', 'seguridad', 'cierre'],
    description: 'Válvula técnica configurable (compuerta, globo, bola, check, control o alivio) con estado de apertura.',
    defaultParams: {
      variant: 'gate',
      valveOpen: 100,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de válvula',
        control: 'select',
        options: [
          { value: 'gate', label: 'Compuerta (Gate)' },
          { value: 'globe', label: 'Globo (regulación)' },
          { value: 'ball', label: 'Bola (corte rápido)' },
          { value: 'butterfly', label: 'Mariposa (Butterfly)' },
          { value: 'check', label: 'Check / Antiretorno' },
          { value: 'control', label: 'Válvula de control automático' },
          { value: 'relief', label: 'Válvula de alivio / seguridad' },
        ],
      },
      {
        key: 'valveOpen',
        label: 'Apertura',
        control: 'select',
        options: [
          { value: 100, label: 'Abierta (100 %)' },
          { value: 50, label: 'Parcial (50 %)' },
          { value: 0, label: 'Cerrada (0 %)' },
        ],
        showWhen: (p) => p.variant !== 'check' && p.variant !== 'relief',
      },
    ],
    getSize: () => ({ width: 72, height: 64 }),
    getPorts: (p) => {
      if (p.variant === 'relief') {
        return [
          { id: 'in', label: 'Entrada presión', x: 36, y: 58, angle: 90, kind: 'process-in', role: 'vent' },
          { id: 'out', label: 'Descarga alivio', x: 64, y: 36, angle: 0, kind: 'process-out', role: 'vent' },
        ];
      }
      return [
        { id: 'left', label: 'Entrada', x: 6, y: 40, angle: 180, kind: 'process-bi', role: 'process' },
        { id: 'right', label: 'Salida', x: 66, y: 40, angle: 0, kind: 'process-bi', role: 'process' },
      ];
    },
    meta: { isValve: true },
  },
  render: (p, _uid, prefix) => {
    const open = p.valveOpen ?? 100;
    const bodyFill =
      p.variant === 'relief'
        ? '#fef3c7'
        : open === 0
          ? '#fecaca'
          : open === 50
            ? '#fef08a'
            : '#dcfce7';

    if (p.variant === 'relief') {
      return (
        <g>
          {/* Angle relief valve body + spring */}
          <polygon points="26,56 46,56 36,36" fill={bodyFill} stroke={GLASS_STROKE} strokeWidth={1.7} strokeLinejoin="round" />
          <polygon points="58,26 58,46 36,36" fill={bodyFill} stroke={GLASS_STROKE} strokeWidth={1.7} strokeLinejoin="round" />
          <line x1={36} y1={36} x2={36} y2={10} stroke={GLASS_STROKE} strokeWidth={1.8} />
          <path d="M 30 14 L 42 18 L 30 22 L 42 26 L 30 30" fill="none" stroke="#b45309" strokeWidth={1.6} />
          <line x1={58} y1={36} x2={64} y2={36} stroke={GLASS_STROKE} strokeWidth={2.5} />
        </g>
      );
    }

    return (
      <g>
        {/* Stub ends */}
        <line x1={6} y1={40} x2={14} y2={40} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={58} y1={40} x2={66} y2={40} stroke={GLASS_STROKE} strokeWidth={3} />

        {/* Classic hourglass valve triangles */}
        <polygon points="14,28 14,52 36,40" fill={bodyFill} stroke={GLASS_STROKE} strokeWidth={1.7} strokeLinejoin="round" />
        <polygon points="58,28 58,52 36,40" fill={bodyFill} stroke={GLASS_STROKE} strokeWidth={1.7} strokeLinejoin="round" />

        {/* Variant center / actuator details */}
        {p.variant === 'globe' && <circle cx={36} cy={40} r={5} fill={GLASS_STROKE} />}
        {p.variant === 'ball' && <circle cx={36} cy={40} r={6.5} fill="#ffffff" stroke={GLASS_STROKE} strokeWidth={1.6} />}
        {p.variant === 'check' && (
          <path d="M 22 30 L 50 48 M 44 48 L 50 48 L 48 42" fill="none" stroke="#0284c7" strokeWidth={2} strokeLinecap="round" />
        )}
        {p.variant === 'control' && (
          <g>
            <line x1={36} y1={40} x2={36} y2={20} stroke={GLASS_STROKE} strokeWidth={1.8} />
            <path d="M 20 20 A 16 14 0 0 1 52 20 Z" fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
          </g>
        )}
        {p.variant === 'butterfly' && (
          <line x1={26} y1={50} x2={46} y2={30} stroke="#0f172a" strokeWidth={2.5} strokeLinecap="round" />
        )}
        {(p.variant === 'gate' || p.variant === 'globe' || p.variant === 'ball' || p.variant === 'butterfly' || !p.variant) && (
          <g>
            <line x1={36} y1={36} x2={36} y2={18} stroke={GLASS_STROKE} strokeWidth={2} />
            <line x1={23} y1={18} x2={49} y2={18} stroke={open === 0 ? '#dc2626' : '#0f172a'} strokeWidth={3.2} strokeLinecap="round" />
          </g>
        )}
      </g>
    );
  },
};

// 6. Tanque de almacenamiento / Separador Flash
const tank: EquipmentRendererEntry = {
  def: {
    type: 'tank',
    name: 'Tanque / Separador Flash',
    shortName: 'Tanque / Flash',
    category: 'process',
    tags: ['tanque', 'pulmon', 'separador', 'flash', 'decantador', 'acumulador', 'almacenamiento'],
    description: 'Recipiente vertical, horizontal o separador líquido-vapor (Flash) con nivel ajustable.',
    defaultParams: {
      variant: 'flash',
      liquidLevel: 45,
      liquidColor: '#0ea5e9',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Configuración',
        control: 'select',
        options: [
          { value: 'flash', label: 'Separador Flash (L-V)' },
          { value: 'vertical', label: 'Tanque vertical' },
          { value: 'horizontal', label: 'Tanque horizontal / acumulador' },
          { value: 'spherical', label: 'Tanque esférico (gas licuado)' },
          { value: 'silo', label: 'Silo / Tolva cónica (sólidos)' },
        ],
      },
      { key: 'liquidLevel', label: 'Nivel de líquido', control: 'range', min: 0, max: 90, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color de líquido', control: 'color' },
    ],
    getSize: (p) => (p.variant === 'horizontal' ? { width: 156, height: 84 } : { width: 98, height: 146 }),
    getPorts: (p) => {
      if (p.variant === 'horizontal') {
        return [
          { id: 'in', label: 'Entrada', x: 34, y: 10, angle: 270, kind: 'process-in', role: 'process' },
          { id: 'vent', label: 'Gas / Venteo', x: 122, y: 10, angle: 270, kind: 'process-out', role: 'vent' },
          { id: 'out', label: 'Descarga fondo', x: 122, y: 74, angle: 90, kind: 'process-out', role: 'liquid' },
        ];
      }
      return [
        { id: 'feed', label: 'Alimentación', x: 8, y: 70, angle: 180, kind: 'process-in', role: 'process' },
        { id: 'vapor', label: 'Salida vapor / venteo', x: 49, y: 10, angle: 270, kind: 'process-out', role: 'vapor' },
        { id: 'liquid', label: 'Salida líquido', x: 49, y: 136, angle: 90, kind: 'process-out', role: 'liquid' },
      ];
    },
    meta: { isVessel: true },
  },
  render: (p, uid, prefix) => {
    if (p.variant === 'spherical') {
      const sphD = 'M 14 66 A 35 35 0 1 0 84 66 A 35 35 0 1 0 14 66 Z';
      return (
        <g>
          <line x1={24} y1={94} x2={16} y2={138} stroke={METAL_STROKE} strokeWidth={3.2} />
          <line x1={49} y1={100} x2={49} y2={138} stroke={METAL_STROKE} strokeWidth={3.2} />
          <line x1={74} y1={94} x2={82} y2={138} stroke={METAL_STROKE} strokeWidth={3.2} />
          <ClippedLiquid clipId={`tks-liq-${uid}`} clipPathD={sphD} yTop={32} yBottom={100} level={p.liquidLevel ?? 45} color={p.liquidColor ?? '#0ea5e9'} width={98} />
          <circle cx={49} cy={66} r={35} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.85} />
          <line x1={49} y1={10} x2={49} y2={31} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={49} y1={101} x2={49} y2={136} stroke={GLASS_STROKE} strokeWidth={3} />
        </g>
      );
    }

    if (p.variant === 'silo') {
      return (
        <g>
          <path d="M 18 22 L 80 22 L 80 86 L 56 128 L 42 128 L 18 86 Z" fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.85} strokeLinejoin="round" />
          <line x1={49} y1={10} x2={49} y2={22} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={49} y1={128} x2={49} y2={136} stroke={GLASS_STROKE} strokeWidth={3} />
          <text x={49} y={62} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#334155">
            SILO
          </text>
        </g>
      );
    }

    if (p.variant === 'horizontal') {
      const d = 'M 28 20 L 128 20 A 20 22 0 0 1 128 64 L 28 64 A 20 22 0 0 1 28 20 Z';
      return (
        <g>
          <ClippedLiquid clipId={`tkh-liq-${uid}`} clipPathD={d} yTop={20} yBottom={64} level={p.liquidLevel ?? 45} color={p.liquidColor ?? '#0ea5e9'} width={156} />
          <path d={d} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.85} />
          <line x1={34} y1={10} x2={34} y2={20} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={122} y1={10} x2={122} y2={20} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={122} y1={64} x2={122} y2={74} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={36} y1={64} x2={36} y2={76} stroke={METAL_STROKE} strokeWidth={3} />
          <line x1={104} y1={64} x2={104} y2={76} stroke={METAL_STROKE} strokeWidth={3} />
        </g>
      );
    }

    const d = 'M 18 34 A 31 14 0 0 1 80 34 L 80 112 A 31 14 0 0 1 18 112 Z';
    return (
      <g>
        <ClippedLiquid clipId={`tkv-liq-${uid}`} clipPathD={d} yTop={24} yBottom={124} level={p.liquidLevel ?? 45} color={p.liquidColor ?? '#0ea5e9'} width={98} />
        <path d={d} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.85} />
        {p.variant === 'flash' && (
          <line x1={22} y1={42} x2={76} y2={42} stroke="#475569" strokeWidth={1.4} strokeDasharray="3 3" />
        )}
        <line x1={8} y1={70} x2={18} y2={70} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={49} y1={10} x2={49} y2={20} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={49} y1={126} x2={49} y2={136} stroke={GLASS_STROKE} strokeWidth={3} />
      </g>
    );
  },
};

// 7. Equipos de separación y operaciones unitarias (Filtro prensa, Centrífuga, Secador, Ciclón, Evaporador)
const unitOp: EquipmentRendererEntry = {
  def: {
    type: 'unit-op',
    name: 'Equipo de separación / secado',
    shortName: 'Separador / Secador',
    category: 'process',
    tags: ['filtro', 'prensa', 'centrifuga', 'secador', 'ciclon', 'evaporador', 'operaciones unitarias', 'solidos'],
    description: 'Bloque paramétrico para operaciones unitarias: ciclón, filtro prensa, centrífuga, secador o evaporador.',
    defaultParams: {
      variant: 'cyclone',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Operación unitaria',
        control: 'select',
        options: [
          { value: 'cyclone', label: 'Ciclón (separación gas-sólido)' },
          { value: 'filter-press', label: 'Filtro prensa' },
          { value: 'centrifuge', label: 'Centrífuga industrial' },
          { value: 'dryer', label: 'Secador rotatorio' },
          { value: 'spray-dryer', label: 'Secador por aspersión (Spray)' },
          { value: 'evaporator', label: 'Evaporador de efecto simple' },
          { value: 'crystallizer', label: 'Cristalizador industrial' },
        ],
      },
    ],
    getSize: (p) => {
      if (p.variant === 'cyclone' || p.variant === 'evaporator' || p.variant === 'spray-dryer' || p.variant === 'crystallizer') {
        return { width: 92, height: 146 };
      }
      return { width: 144, height: 92 };
    },
    getPorts: (p) => {
      if (p.variant === 'cyclone' || p.variant === 'evaporator' || p.variant === 'spray-dryer' || p.variant === 'crystallizer') {
        return [
          { id: 'in', label: 'Alimentación', x: 8, y: 38, angle: 180, kind: 'process-in', role: 'process' },
          { id: 'top', label: 'Gas / Vapor limpio', x: 46, y: 8, angle: 270, kind: 'process-out', role: 'vapor' },
          { id: 'bottom', label: 'Sólidos / Cristales', x: 46, y: 138, angle: 90, kind: 'process-out', role: 'liquid' },
        ];
      }
      return [
        { id: 'in', label: 'Entrada alimentación', x: 8, y: 46, angle: 180, kind: 'process-in', role: 'process' },
        { id: 'out1', label: 'Salida producto', x: 136, y: 34, angle: 0, kind: 'process-out', role: 'process' },
        { id: 'out2', label: 'Descarga secundaria', x: 136, y: 62, angle: 0, kind: 'process-out', role: 'liquid' },
      ];
    },
  },
  render: (p, _uid, prefix) => {
    if (p.variant === 'spray-dryer') {
      return (
        <g>
          <path d="M 18 24 L 74 24 L 74 78 L 52 128 L 40 128 L 18 78 Z" fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.85} strokeLinejoin="round" />
          {/* Atomizer spray cone */}
          <path d="M 46 28 L 30 56 M 46 28 L 46 58 M 46 28 L 62 56" stroke="#0284c7" strokeWidth={1.4} strokeDasharray="3 2" />
          <line x1={8} y1={38} x2={18} y2={38} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={46} y1={8} x2={46} y2={24} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={46} y1={128} x2={46} y2={138} stroke={GLASS_STROKE} strokeWidth={3} />
          <text x={46} y={76} textAnchor="middle" fontSize={8} fontWeight={700} fill="#0f172a">
            SPRAY
          </text>
        </g>
      );
    }

    if (p.variant === 'crystallizer') {
      return (
        <g>
          <path d="M 18 30 A 28 12 0 0 1 74 30 L 74 96 L 54 128 L 38 128 L 18 96 Z" fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.85} strokeLinejoin="round" />
          {/* Crystal diamond symbols inside */}
          {[36, 48, 58].map((x, idx) => (
            <polygon key={x} points={`${x},${80 + idx * 8} ${x + 5},${85 + idx * 8} ${x},${90 + idx * 8} ${x - 5},${85 + idx * 8}`} fill="#38bdf8" stroke="#0369a1" strokeWidth={1} />
          ))}
          <line x1={8} y1={38} x2={18} y2={38} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={46} y1={8} x2={46} y2={18} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={46} y1={128} x2={46} y2={138} stroke={GLASS_STROKE} strokeWidth={3} />
        </g>
      );
    }

    if (p.variant === 'cyclone') {
      return (
        <g>
          <path
            d="M 20 26 L 72 26 L 72 64 L 52 128 L 40 128 L 20 64 Z"
            fill={`url(#${prefix}-metal)`}
            stroke={GLASS_STROKE}
            strokeWidth={1.85}
            strokeLinejoin="round"
          />
          <rect x={39} y={8} width={14} height={36} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
          <line x1={8} y1={38} x2={20} y2={38} stroke={GLASS_STROKE} strokeWidth={3.5} />
          <line x1={46} y1={128} x2={46} y2={138} stroke={GLASS_STROKE} strokeWidth={3.5} />
          {/* Spiral vortex hint */}
          <path d="M 32 54 Q 46 62 60 54 Q 46 74 36 82" fill="none" stroke="#0284c7" strokeWidth={1.4} strokeDasharray="3 2" />
        </g>
      );
    }

    if (p.variant === 'evaporator') {
      return (
        <g>
          <path
            d="M 20 34 A 26 14 0 0 1 72 34 L 72 110 A 26 14 0 0 1 20 110 Z"
            fill={`url(#${prefix}-metal)`}
            stroke={GLASS_STROKE}
            strokeWidth={1.85}
          />
          {/* Calandria heating tubes */}
          <rect x={24} y={66} width={44} height={34} fill="#ffedd5" stroke="#c2410c" strokeWidth={1.4} />
          {[32, 41, 50, 59].map((x) => (
            <line key={x} x1={x} y1={66} x2={x} y2={100} stroke="#c2410c" strokeWidth={1.2} />
          ))}
          <line x1={8} y1={38} x2={20} y2={38} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={46} y1={8} x2={46} y2={20} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={46} y1={124} x2={46} y2={138} stroke={GLASS_STROKE} strokeWidth={3} />
        </g>
      );
    }

    if (p.variant === 'filter-press') {
      return (
        <g>
          <rect x={16} y={16} width={112} height={60} rx={6} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
          {[34, 48, 62, 76, 90, 104].map((x) => (
            <line key={x} x1={x} y1={20} x2={x} y2={72} stroke={METAL_STROKE} strokeWidth={2.5} strokeDasharray="4 2" />
          ))}
          <line x1={8} y1={46} x2={16} y2={46} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={128} y1={34} x2={136} y2={34} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={128} y1={62} x2={136} y2={62} stroke={GLASS_STROKE} strokeWidth={3} />
        </g>
      );
    }

    if (p.variant === 'centrifuge') {
      return (
        <g>
          <path d="M 18 22 L 100 22 L 126 36 L 126 56 L 100 70 L 18 70 Z" fill={`url(#${prefix}-metal-v)`} stroke={GLASS_STROKE} strokeWidth={1.8} strokeLinejoin="round" />
          <path d="M 30 30 L 94 30 L 112 40 L 112 52 L 94 62 L 30 62 Z" fill="none" stroke="#0284c7" strokeWidth={1.4} strokeDasharray="4 2" />
          <line x1={8} y1={46} x2={18} y2={46} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={126} y1={34} x2={136} y2={34} stroke={GLASS_STROKE} strokeWidth={3} />
          <line x1={126} y1={62} x2={136} y2={62} stroke={GLASS_STROKE} strokeWidth={3} />
          <text x={66} y={50} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0f172a">
            CENTRÍFUGA
          </text>
        </g>
      );
    }

    // Rotary dryer
    return (
      <g>
        <g transform="rotate(3 72 46)">
          <rect x={16} y={24} width={112} height={44} rx={8} fill={`url(#${prefix}-metal-v)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
          <line x1={38} y1={24} x2={38} y2={68} stroke="#ea580c" strokeWidth={2.5} />
          <line x1={106} y1={24} x2={106} y2={68} stroke="#ea580c" strokeWidth={2.5} />
          <text x={72} y={50} textAnchor="middle" fontSize={10} fontWeight={700} fill="#0f172a">
            SECADOR
          </text>
        </g>
        <line x1={8} y1={46} x2={16} y2={46} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={128} y1={34} x2={136} y2={34} stroke={GLASS_STROKE} strokeWidth={3} />
        <line x1={128} y1={62} x2={136} y2={62} stroke={GLASS_STROKE} strokeWidth={3} />
      </g>
    );
  },
};

// 8. Instrumento / Transmisor P&ID (TI, PI, FI, LI, pH)
const sensor: EquipmentRendererEntry = {
  def: {
    type: 'sensor',
    name: 'Instrumento / Sensor (P&ID)',
    shortName: 'Sensor P&ID',
    category: 'process',
    tags: ['sensor', 'instrumento', 'ti', 'pi', 'fi', 'li', 'ph', 'manometro', 'caudalimetro', 'control'],
    description: 'Indicador de proceso norma ISA (Temperatura TI, Presión PI, Flujo FI, Nivel LI o pH).',
    defaultParams: {
      variant: 'TI',
      temperatureC: 82,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Variable medida',
        control: 'select',
        options: [
          { value: 'TI', label: 'TI — Indicador de Temperatura' },
          { value: 'TC', label: 'TC — Controlador de Temperatura' },
          { value: 'PI', label: 'PI — Indicador de Presión' },
          { value: 'FI', label: 'FI — Indicador de Flujo' },
          { value: 'LI', label: 'LI — Indicador de Nivel' },
          { value: 'AIC', label: 'AIC — Analizador / Control Composición' },
          { value: 'pH', label: 'pH — Sensor de pH' },
        ],
      },
      { key: 'temperatureC', label: 'Valor numérico', control: 'number', min: -50, max: 1000, step: 1 },
    ],
    getSize: () => ({ width: 56, height: 66 }),
    getPorts: () => [
      { id: 'sense', label: 'Toma de medición', x: 28, y: 60, angle: 90, kind: 'probe', role: 'probe' },
    ],
    meta: { isProbe: true },
  },
  render: (p) => {
    const code = p.variant ?? 'TI';
    const unit =
      code === 'TI' || code === 'TC'
        ? '°C'
        : code === 'PI'
          ? 'bar'
          : code === 'FI'
            ? 'L/h'
            : code === 'LI' || code === 'AIC'
              ? '%'
              : '';
    return (
      <g>
        <line x1={28} y1={46} x2={28} y2={60} stroke={GLASS_STROKE} strokeWidth={1.8} />
        <circle cx={28} cy={26} r={21} fill="#ffffff" stroke={GLASS_STROKE} strokeWidth={1.8} />
        <line x1={8} y1={26} x2={48} y2={26} stroke="#94a3b8" strokeWidth={1} />
        <text x={28} y={22} textAnchor="middle" fontSize={11} fontWeight={700} fill="#0f172a">
          {code}
        </text>
        <text x={28} y={38} textAnchor="middle" fontSize={8.5} fontWeight={600} fill="#0284c7">
          {p.temperatureC ?? 82}
          {unit}
        </text>
      </g>
    );
  },
};

export const PROCESS_OPS_ENTRIES: EquipmentRendererEntry[] = [
  distillationColumn,
  heatExchanger,
  reactor,
  pump,
  valve,
  tank,
  unitOp,
  sensor,
];
