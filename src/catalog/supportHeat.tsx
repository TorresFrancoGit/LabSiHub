import type { EquipmentRendererEntry } from './glassware';
import { GLASS_STROKE, HoseBarb, METAL_STROKE } from './svgPrimitives';

// 1. Soporte universal
const stand: EquipmentRendererEntry = {
  def: {
    type: 'stand',
    name: 'Soporte universal',
    shortName: 'Soporte universal',
    category: 'support',
    tags: ['soporte', 'pie', 'varilla', 'universal', 'sujecion'],
    description: 'Base metálica pesada con varilla vertical regulable para fijar pinzas y aros.',
    defaultParams: {
      heightScale: 1,
    },
    paramSchema: [
      { key: 'heightScale', label: 'Altura de varilla', control: 'range', min: 0.7, max: 1.5, step: 0.05, unit: 'x' },
    ],
    getSize: (p) => ({
      width: 112,
      height: Math.round(310 * (p.heightScale ?? 1)),
    }),
    getPorts: (p) => {
      const h = Math.round(310 * (p.heightScale ?? 1));
      return [
        { id: 'rod-high', label: 'Varilla (altura alta)', x: 24, y: Math.round(h * 0.28), angle: 0, kind: 'clamp' },
        { id: 'rod-mid', label: 'Varilla (altura media)', x: 24, y: Math.round(h * 0.52), angle: 0, kind: 'clamp' },
        { id: 'rod-low', label: 'Varilla (altura baja)', x: 24, y: Math.round(h * 0.74), angle: 0, kind: 'clamp' },
      ];
    },
    meta: { isSupport: true },
  },
  render: (p, _uid, prefix) => {
    const h = Math.round(310 * (p.heightScale ?? 1));
    return (
      <g>
        {/* Vertical stainless steel rod */}
        <rect
          x={20}
          y={10}
          width={8}
          height={h - 24}
          rx={3}
          fill={`url(#${prefix}-metal)`}
          stroke={METAL_STROKE}
          strokeWidth={1.4}
        />
        {/* Rod mounting collar */}
        <rect x={16} y={h - 24} width={16} height={10} rx={2} fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.3} />
        {/* Heavy cast-iron base */}
        <path
          d={`M 6 ${h - 14} L 106 ${h - 14} L 102 ${h - 4} L 10 ${h - 4} Z`}
          fill={`url(#${prefix}-housing)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      </g>
    );
  },
};

// 2. Pinza con nuez / Aro metálico
const clamp: EquipmentRendererEntry = {
  def: {
    type: 'clamp',
    name: 'Pinza con nuez / Aro metálico',
    shortName: 'Pinza / Aro',
    category: 'support',
    tags: ['pinza', 'nuez', 'aro', 'soporte', 'sujecion', 'bureta'],
    description: 'Pinza de tres dedos con doble nuez o aro metálico para sostener balones, embudos y refrigerantes.',
    defaultParams: {
      variant: 'clamp',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo',
        control: 'select',
        options: [
          { value: 'clamp', label: 'Pinza con doble nuez' },
          { value: 'ring', label: 'Aro metálico' },
          { value: 'double-burette', label: 'Pinza doble para buretas' },
        ],
      },
    ],
    getSize: () => ({ width: 92, height: 34 }),
    getPorts: () => [
      { id: 'rod', label: 'Acople a varilla', x: 10, y: 17, angle: 180, kind: 'clamp' },
      { id: 'grip', label: 'Sujeción equipo', x: 80, y: 17, angle: 0, kind: 'clamp' },
    ],
    meta: { isSupport: true },
  },
  render: (p, _uid, prefix) => {
    if (p.variant === 'double-burette') {
      return (
        <g>
          <rect x={38} y={9} width={16} height={16} rx={3} fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.4} />
          <line x1={12} y1={17} x2={80} y2={17} stroke={METAL_STROKE} strokeWidth={3.5} />
          <path d="M 14 14 Q 6 6 2 12 M 14 20 Q 6 28 2 22" fill="none" stroke="#334155" strokeWidth={3.2} strokeLinecap="round" />
          <path d="M 78 14 Q 86 6 90 12 M 78 20 Q 86 28 90 22" fill="none" stroke="#334155" strokeWidth={3.2} strokeLinecap="round" />
        </g>
      );
    }
    if (p.variant === 'ring') {
      return (
        <g>
          <rect x={4} y={10} width={14} height={14} rx={3} fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.4} />
          <line x1={18} y1={17} x2={52} y2={17} stroke={METAL_STROKE} strokeWidth={4} strokeLinecap="round" />
          <ellipse cx={70} cy={17} rx={18} ry={8} fill="none" stroke={METAL_STROKE} strokeWidth={3.2} />
        </g>
      );
    }
    return (
      <g>
        {/* Bosshead (doble nuez) */}
        <rect x={4} y={9} width={16} height={16} rx={3} fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.4} />
        <line x1={0} y1={17} x2={6} y2={17} stroke={METAL_STROKE} strokeWidth={3} strokeLinecap="round" />
        {/* Extension rod */}
        <rect x={20} y={14.5} width={44} height={5} rx={2} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.2} />
        {/* Rubber-coated jaws */}
        <path d="M 64 15 Q 76 6 86 11" fill="none" stroke="#334155" strokeWidth={4} strokeLinecap="round" />
        <path d="M 64 19 Q 76 28 86 23" fill="none" stroke="#334155" strokeWidth={4} strokeLinecap="round" />
      </g>
    );
  },
};

// 3. Fuente de calor / Agitación (Manta, Plancha con agitador, Mechero Bunsen, Baño térmico)
const heater: EquipmentRendererEntry = {
  def: {
    type: 'heater',
    name: 'Calefacción y agitación',
    shortName: 'Calefactor / Agitador',
    category: 'support',
    tags: ['manta', 'calefactora', 'plancha', 'agitador', 'magnetico', 'mechero', 'bunsen', 'bano', 'calor'],
    description: 'Manta calefactora, plancha con agitador magnético, mechero Bunsen o baño maría/aceite.',
    defaultParams: {
      variant: 'mantle',
      isOn: true,
      heatLevel: 65,
      stirring: true,
      temperatureC: 110,
      liquidColor: '#fbbf24',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de equipo',
        control: 'select',
        options: [
          { value: 'mantle', label: 'Manta calefactora' },
          { value: 'hotplate', label: 'Plancha con agitador magnético' },
          { value: 'bunsen', label: 'Mechero Bunsen' },
          { value: 'bath', label: 'Baño maría / de aceite' },
          { value: 'ice-bath', label: 'Baño de hielo / enfriamiento (0 °C)' },
        ],
      },
      { key: 'isOn', label: 'Calentamiento encendido', control: 'toggle' },
      {
        key: 'temperatureC',
        label: 'Temperatura (°C)',
        control: 'number',
        min: 25,
        max: 350,
        step: 5,
        unit: '°C',
        showWhen: (p) => p.variant === 'hotplate' || p.variant === 'mantle' || p.variant === 'bath',
      },
      {
        key: 'stirring',
        label: 'Agitación magnética',
        control: 'toggle',
        showWhen: (p) => p.variant === 'hotplate' || p.variant === 'mantle',
      },
      {
        key: 'heatLevel',
        label: 'Intensidad llama / calor',
        control: 'range',
        min: 10,
        max: 100,
        step: 5,
        unit: '%',
      },
      {
        key: 'liquidColor',
        label: 'Fluido del baño',
        control: 'color',
        showWhen: (p) => p.variant === 'bath',
      },
    ],
    getSize: (p) => {
      if (p.variant === 'bunsen') return { width: 74, height: 112 };
      if (p.variant === 'bath' || p.variant === 'ice-bath') return { width: 132, height: 78 };
      if (p.variant === 'hotplate') return { width: 136, height: 74 };
      return { width: 126, height: 84 };
    },
    getPorts: (p) => {
      if (p.variant === 'bunsen') {
        return [
          { id: 'gas', label: 'Entrada de gas', x: 68, y: 92, angle: 0, kind: 'hose-barb', role: 'gas' },
        ];
      }
      return [];
    },
    meta: { isHeatSource: true },
  },
  render: (p, _uid, prefix) => {
    const isOn = p.isOn !== false;
    const heat = (p.heatLevel ?? 65) / 100;

    if (p.variant === 'bunsen') {
      const flameH = 22 + heat * 24;
      return (
        <g>
          {/* Gas inlet barb */}
          <HoseBarb x={46} y={92} angle={0} length={22} />
          {/* Animated flame when on */}
          {isOn && (
            <g className="flame-flicker">
              <path
                d={`M 37 ${42 - flameH} C 48 ${42 - flameH * 0.45}, 46 38, 37 42 C 28 38, 26 ${42 - flameH * 0.45}, 37 ${42 - flameH} Z`}
                fill={`url(#${prefix}-flame-outer)`}
              />
              <path
                d={`M 37 ${42 - flameH * 0.58} C 42 ${42 - flameH * 0.25}, 41 40, 37 42 C 33 40, 32 ${42 - flameH * 0.25}, 37 ${42 - flameH * 0.58} Z`}
                fill={`url(#${prefix}-flame-inner)`}
              />
            </g>
          )}
          {/* Chimney barrel */}
          <rect x={31} y={42} width={12} height={52} rx={2} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.5} />
          {/* Air intake collar */}
          <rect x={29} y={76} width={16} height={11} rx={2} fill={`url(#${prefix}-housing)`} stroke={METAL_STROKE} strokeWidth={1.2} />
          <circle cx={37} cy={81.5} r={2.4} fill="#0f172a" />
          {/* Base */}
          <path d="M 10 106 L 22 94 L 52 94 L 64 106 Z" fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.6} strokeLinejoin="round" />
        </g>
      );
    }

    if (p.variant === 'hotplate') {
      return (
        <g>
          {/* Heat glow above ceramic plate */}
          {isOn && (
            <ellipse
              cx={68}
              cy={16}
              rx={46}
              ry={10}
              fill={`url(#${prefix}-heat-glow)`}
              opacity={0.35 + heat * 0.5}
              className="heat-glow"
            />
          )}
          {/* Ceramic plate */}
          <rect x={16} y={12} width={104} height={10} rx={3} fill={`url(#${prefix}-ceramic)`} stroke={METAL_STROKE} strokeWidth={1.5} />
          {isOn && (
            <rect x={28} y={14} width={80} height={4} rx={2} fill="#ef4444" fillOpacity={0.25 + heat * 0.55} />
          )}
          {/* Main slanted console */}
          <path
            d="M 10 22 L 126 22 L 132 64 Q 132 68 126 68 L 10 68 Q 4 68 4 64 Z"
            fill={`url(#${prefix}-housing)`}
            stroke={GLASS_STROKE}
            strokeWidth={1.6}
          />
          {/* Digital display */}
          <rect x={18} y={32} width={44} height={22} rx={4} fill="#0f172a" stroke="#475569" strokeWidth={1} />
          <text x={40} y={46.5} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={isOn ? '#f97316' : '#64748b'}>
            {isOn ? `${p.temperatureC ?? 110}°C` : 'OFF'}
          </text>
          {/* Heat & Stir knobs */}
          <circle cx={86} cy={44} r={9} fill="#e2e8f0" stroke={GLASS_STROKE} strokeWidth={1.4} />
          <line x1={86} y1={44} x2={86 + (isOn ? 5 : -5)} y2={38} stroke="#ef4444" strokeWidth={2} strokeLinecap="round" />
          <circle cx={112} cy={44} r={9} fill="#e2e8f0" stroke={GLASS_STROKE} strokeWidth={1.4} />
          <line x1={112} y1={44} x2={112 + (p.stirring ? 5 : -5)} y2={38} stroke="#0284c7" strokeWidth={2} strokeLinecap="round" />
          {/* Status LEDs */}
          <circle cx={86} cy={59} r={2.5} fill={isOn ? '#f97316' : '#475569'} />
          <circle cx={112} cy={59} r={2.5} fill={p.stirring ? '#38bdf8' : '#475569'} />
        </g>
      );
    }

    if (p.variant === 'ice-bath') {
      return (
        <g>
          <path
            d="M 10 18 L 122 18 L 114 66 Q 112 72 104 72 L 28 72 Q 20 72 18 66 Z"
            fill="#e0f2fe"
            stroke={GLASS_STROKE}
            strokeWidth={1.8}
          />
          <rect x={18} y={24} width={96} height={40} rx={4} fill="#7dd3fc" fillOpacity={0.55} />
          {/* Floating ice cubes */}
          <rect x={24} y={20} width={16} height={14} rx={2} transform="rotate(-8 32 27)" fill="#ffffff" stroke="#0284c7" strokeWidth={1.2} />
          <rect x={54} y={19} width={18} height={14} rx={2} transform="rotate(6 63 26)" fill="#ffffff" stroke="#0284c7" strokeWidth={1.2} />
          <rect x={86} y={21} width={16} height={14} rx={2} transform="rotate(-12 94 28)" fill="#ffffff" stroke="#0284c7" strokeWidth={1.2} />
          <text x={66} y={56} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#0369a1">
            BAÑO DE HIELO (0 °C)
          </text>
        </g>
      );
    }

    if (p.variant === 'bath') {
      return (
        <g>
          {/* Thermal bath vessel */}
          <rect x={12} y={14} width={108} height={54} rx={7} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
          <rect x={18} y={18} width={96} height={18} rx={3} fill={p.liquidColor ?? '#fbbf24'} fillOpacity={0.55} stroke="#b45309" strokeWidth={1} />
          {isOn && (
            <ellipse cx={66} cy={14} rx={44} ry={8} fill={`url(#${prefix}-heat-glow)`} opacity={0.5} className="heat-glow" />
          )}
          <rect x={22} y={42} width={44} height={18} rx={3} fill="#0f172a" />
          <text x={44} y={54} textAnchor="middle" fontSize={9.5} fontWeight={600} fill={isOn ? '#fb923c' : '#64748b'}>
            {isOn ? `${p.temperatureC ?? 85}°C` : 'OFF'}
          </text>
          <circle cx={96} cy={51} r={7} fill={`url(#${prefix}-housing)`} stroke="#94a3b8" strokeWidth={1.2} />
          <circle cx={110} cy={51} r={3} fill={isOn ? '#22c55e' : '#64748b'} />
        </g>
      );
    }

    // Heating mantle (manta calefactora con cuna semiesférica)
    return (
      <g>
        {isOn && (
          <ellipse
            cx={63}
            cy={24}
            rx={38}
            ry={14}
            fill={`url(#${prefix}-heat-glow)`}
            opacity={0.4 + heat * 0.5}
            className="heat-glow"
          />
        )}
        {/* Ceramic fiber cradle */}
        <path
          d="M 16 20 Q 63 54 110 20 L 116 68 Q 116 78 106 78 L 20 78 Q 10 78 10 68 Z"
          fill={`url(#${prefix}-housing)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.7}
          strokeLinejoin="round"
        />
        {/* Inner heated fabric rim */}
        <path
          d="M 20 20 Q 63 50 106 20"
          fill="none"
          stroke={isOn ? '#fb923c' : '#94a3b8'}
          strokeWidth={4}
          strokeLinecap="round"
        />
        {/* Front control badge */}
        <rect x={24} y={48} width={38} height={18} rx={3} fill="#0f172a" />
        <text x={43} y={60} textAnchor="middle" fontSize={9.5} fontWeight={600} fill={isOn ? '#f97316' : '#64748b'}>
          {isOn ? `${p.temperatureC ?? 110}°C` : 'OFF'}
        </text>
        <circle cx={82} cy={57} r={7.5} fill="#e2e8f0" stroke={GLASS_STROKE} strokeWidth={1.3} />
        <line x1={82} y1={57} x2={86} y2={52} stroke="#ef4444" strokeWidth={1.8} strokeLinecap="round" />
        <circle cx={102} cy={57} r={3.5} fill={isOn ? '#22c55e' : '#64748b'} />
      </g>
    );
  },
};

// 4. Termómetro / Sonda de temperatura
const thermometer: EquipmentRendererEntry = {
  def: {
    type: 'thermometer',
    name: 'Termómetro / Sonda',
    shortName: 'Termómetro',
    category: 'support',
    tags: ['termometro', 'temperatura', 'sonda', 'destilacion', 'medicion'],
    description: 'Termómetro de vidrio (alcohol/mercurio) o sonda digital insertable en cabezales y recipientes.',
    defaultParams: {
      variant: 'alcohol',
      temperatureC: 78,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo',
        control: 'select',
        options: [
          { value: 'alcohol', label: 'Alcohol (rojo)' },
          { value: 'mercury', label: 'Mercurio (gris)' },
          { value: 'digital', label: 'Sonda digital (°C)' },
        ],
      },
      { key: 'temperatureC', label: 'Lectura (°C)', control: 'number', min: -20, max: 350, step: 1, unit: '°C' },
    ],
    getSize: (p) => (p.variant === 'digital' ? { width: 58, height: 152 } : { width: 26, height: 156 }),
    getPorts: (p) => {
      const cx = p.variant === 'digital' ? 29 : 13;
      return [
        { id: 'insert', label: 'Acople / inserción', x: cx, y: 112, angle: 90, kind: 'probe', role: 'probe' },
      ];
    },
    meta: { isProbe: true },
  },
  render: (p, _uid, prefix) => {
    if (p.variant === 'digital') {
      return (
        <g>
          {/* Digital head */}
          <rect x={4} y={6} width={50} height={28} rx={6} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
          <rect x={9} y={11} width={40} height={18} rx={3} fill="#0f172a" />
          <text x={29} y={23.5} textAnchor="middle" fontSize={10} fontWeight={600} fill="#38bdf8">
            {p.temperatureC ?? 78}°C
          </text>
          {/* Stainless probe stem */}
          <rect x={27} y={34} width={4} height={112} rx={2} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.1} />
          <rect x={22} y={106} width={14} height={10} rx={2} fill={`url(#${prefix}-rubber)`} stroke={GLASS_STROKE} strokeWidth={1} />
        </g>
      );
    }

    const colColor = p.variant === 'mercury' ? '#64748b' : '#ef4444';
    const pct = Math.max(0.15, Math.min(0.9, ((p.temperatureC ?? 78) + 10) / 160));
    const colTop = 136 - pct * 112;
    return (
      <g>
        <rect x={9} y={8} width={8} height={132} rx={4} fill="#f8fafc" stroke={GLASS_STROKE} strokeWidth={1.4} />
        {/* Capillary column */}
        <line x1={13} y1={colTop} x2={13} y2={140} stroke={colColor} strokeWidth={2.5} strokeLinecap="round" />
        {/* Bulb */}
        <circle cx={13} cy={144} r={5.2} fill={colColor} stroke={GLASS_STROKE} strokeWidth={1.3} />
        {/* Rubber sleeve at insertion point */}
        <rect x={7} y={107} width={12} height={9} rx={2} fill={`url(#${prefix}-rubber)`} />
        {/* Fine ticks */}
        {[24, 40, 56, 72, 88, 102].map((y) => (
          <line key={y} x1={14} y1={y} x2={17} y2={y} stroke="#475569" strokeWidth={0.85} />
        ))}
      </g>
    );
  },
};

// 5. Bomba de vacío de laboratorio
const vacuumPump: EquipmentRendererEntry = {
  def: {
    type: 'vacuum-pump',
    name: 'Bomba de vacío',
    shortName: 'Bomba de vacío',
    category: 'support',
    tags: ['vacio', 'bomba', 'filtracion', 'destilacion', 'rotavapor', 'presion'],
    description: 'Bomba de vacío de diafragma con vacuómetro integrado para filtración o destilación a presión reducida.',
    defaultParams: {
      isOn: true,
      pressureBar: 0.15,
    },
    paramSchema: [
      { key: 'isOn', label: 'Encendida', control: 'toggle' },
      { key: 'pressureBar', label: 'Presión (bar)', control: 'number', min: 0.01, max: 1, step: 0.05, unit: 'bar' },
    ],
    getSize: () => ({ width: 120, height: 84 }),
    getPorts: () => [
      { id: 'inlet', label: 'Toma de vacío (succión)', x: 8, y: 34, angle: 180, kind: 'hose-barb', role: 'vacuum' },
    ],
    meta: { isVacuumSource: true, isPump: true },
  },
  render: (p, _uid, prefix) => {
    const isOn = p.isOn !== false;
    return (
      <g>
        <HoseBarb x={22} y={34} angle={180} length={14} />
        {/* Pump housing */}
        <rect x={22} y={24} width={88} height={48} rx={8} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
        {/* Cooling fins */}
        {[58, 66, 74, 82, 90, 98].map((x) => (
          <line key={x} x1={x} y1={32} x2={x} y2={62} stroke="#94a3b8" strokeWidth={2} strokeLinecap="round" strokeOpacity={0.5} />
        ))}
        {/* Vacuum gauge on top */}
        <line x1={38} y1={24} x2={38} y2={18} stroke={METAL_STROKE} strokeWidth={3} />
        <circle cx={38} cy={12} r={9.5} fill="#ffffff" stroke={GLASS_STROKE} strokeWidth={1.5} />
        <line x1={38} y1={12} x2={isOn ? 32 : 44} y2={8} stroke="#ef4444" strokeWidth={1.5} strokeLinecap="round" />
        {/* Power LED & label */}
        <circle cx={36} cy={58} r={4} fill={isOn ? '#22c55e' : '#64748b'} />
        <text x={72} y={70} textAnchor="middle" fontSize={8} fontWeight={600} fill="#cbd5e1">
          VACÍO
        </text>
        {/* Rubber feet */}
        <rect x={30} y={72} width={14} height={6} rx={2} fill="#1e293b" />
        <rect x={88} y={72} width={14} height={6} rx={2} fill="#1e293b" />
      </g>
    );
  },
};

// 6. Toma / Canilla de agua de red
const waterSource: EquipmentRendererEntry = {
  def: {
    type: 'water-source',
    name: 'Toma de agua (red)',
    shortName: 'Agua de red',
    category: 'support',
    tags: ['agua', 'canilla', 'grifo', 'refrigeracion', 'fria', 'fuente'],
    description: 'Fuente de agua fría de laboratorio para alimentar camisas de refrigerantes.',
    defaultParams: {
      isOn: true,
    },
    paramSchema: [{ key: 'isOn', label: 'Llave abierta', control: 'toggle' }],
    getSize: () => ({ width: 72, height: 68 }),
    getPorts: () => [
      { id: 'out', label: 'Salida agua fría', x: 56, y: 54, angle: 90, kind: 'hose-barb', role: 'coolant-in' },
    ],
    meta: { isWaterSource: true },
  },
  render: (p, _uid, prefix) => {
    const isOn = p.isOn !== false;
    return (
      <g>
        {/* Wall mount plate */}
        <rect x={4} y={14} width={10} height={34} rx={3} fill={`url(#${prefix}-metal)`} stroke={METAL_STROKE} strokeWidth={1.4} />
        {/* Gooseneck faucet pipe */}
        <path
          d="M 14 30 L 42 30 Q 56 30 56 44 L 56 48"
          fill="none"
          stroke={METAL_STROKE}
          strokeWidth={8}
          strokeLinecap="round"
        />
        <path
          d="M 14 30 L 42 30 Q 56 30 56 44 L 56 48"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={4}
          strokeLinecap="round"
        />
        {/* Blue valve handle */}
        <rect x={23} y={14} width={18} height={6} rx={2.5} fill={isOn ? '#0284c7' : '#64748b'} stroke={GLASS_STROKE} strokeWidth={1.2} />
        <line x1={32} y1={20} x2={32} y2={28} stroke={METAL_STROKE} strokeWidth={3} />
        <HoseBarb x={56} y={44} angle={90} length={10} />
      </g>
    );
  },
};

export const SUPPORT_HEAT_ENTRIES: EquipmentRendererEntry[] = [
  stand,
  clamp,
  heater,
  thermometer,
  vacuumPump,
  waterSource,
];
