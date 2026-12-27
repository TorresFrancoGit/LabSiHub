import type { JointSize } from '../types/scene';
import type { EquipmentRendererEntry } from './glassware';
import { JOINT_OPTIONS_STD } from './jointOptions';
import { ClippedLiquid, GLASS_STROKE, GroundJoint, HoseBarb } from './svgPrimitives';

const JOINT_OPTIONS = JOINT_OPTIONS_STD;

// 1. Refrigerante / Condensador (Liebig, Allihn, Graham, Dimroth)
const condenser: EquipmentRendererEntry = {
  def: {
    type: 'condenser',
    name: 'Refrigerante / Condensador',
    shortName: 'Refrigerante',
    category: 'distillation',
    tags: ['refrigerante', 'condensador', 'liebig', 'allihn', 'graham', 'dimroth', 'destilacion', 'reflujo'],
    description: 'Condensador con camisa de agua en contracorriente (Liebig, bolas Allihn, serpentín Graham o Dimroth).',
    defaultParams: {
      variant: 'liebig',
      jointSize: '24/40',
      heightScale: 1,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de refrigerante',
        control: 'select',
        options: [
          { value: 'liebig', label: 'Liebig (tubo recto)' },
          { value: 'allihn', label: 'Allihn (de bolas — reflujo)' },
          { value: 'graham', label: 'Graham (serpentín)' },
          { value: 'dimroth', label: 'Dimroth (doble serpentín)' },
          { value: 'cold-finger', label: 'Dedo frío (sublimación)' },
        ],
      },
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS },
      { key: 'heightScale', label: 'Longitud', control: 'range', min: 0.75, max: 1.45, step: 0.05, unit: 'x' },
    ],
    getSize: (p) => ({
      width: 78,
      height: Math.round(210 * (p.heightScale ?? 1)),
    }),
    getPorts: (p) => {
      const h = Math.round(210 * (p.heightScale ?? 1));
      const j = (p.jointSize ?? '24/40') as JointSize;
      return [
        { id: 'top', label: 'Boca superior (hembra)', x: 39, y: 8, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: j },
        { id: 'bottom', label: 'Cono inferior (macho)', x: 39, y: h - 8, angle: 90, kind: 'ground-joint-male', role: 'vapor', jointSize: j },
        { id: 'coolant-upper', label: 'Salida agua (superior)', x: 69, y: Math.round(44 * (p.heightScale ?? 1)), angle: 0, kind: 'hose-barb', role: 'coolant-out' },
        { id: 'coolant-lower', label: 'Entrada agua (inferior)', x: 69, y: Math.round(h - 44 * (p.heightScale ?? 1)), angle: 0, kind: 'hose-barb', role: 'coolant-in' },
        { id: 'clamp', label: 'Sujeción (pinza)', x: 22, y: Math.round(h / 2), angle: 180, kind: 'clamp' },
      ];
    },
    meta: { isCondenser: true },
  },
  render: (p, _uid, prefix) => {
    const scale = p.heightScale ?? 1;
    const h = Math.round(210 * scale);
    const cx = 39;
    const jTop = Math.round(30 * scale);
    const jBot = h - Math.round(30 * scale);
    const jH = jBot - jTop;
    const joint = (p.jointSize ?? '24/40') as JointSize;
    const variant = p.variant ?? 'liebig';

    // Build inner tube geometry depending on variant
    const renderInnerCore = () => {
      if (variant === 'allihn') {
        const bulbs = Math.max(4, Math.round(5 * scale));
        const seg = (jH - 12) / bulbs;
        const els = [];
        for (let i = 0; i < bulbs; i++) {
          const cy = jTop + 6 + seg * (i + 0.5);
          els.push(
            <ellipse
              key={i}
              cx={cx}
              cy={cy}
              rx={9.5}
              ry={seg * 0.44}
              fill={`url(#${prefix}-glass)`}
              stroke={GLASS_STROKE}
              strokeWidth={1.35}
            />,
          );
        }
        return (
          <g>
            <line x1={cx} y1={18} x2={cx} y2={h - 18} stroke={GLASS_STROKE} strokeWidth={1.2} strokeOpacity={0.35} />
            {els}
          </g>
        );
      }

      if (variant === 'graham' || variant === 'dimroth') {
        const turns = Math.max(6, Math.round(8 * scale));
        const step = (jH - 16) / turns;
        let d = `M ${cx} ${18} L ${cx} ${jTop + 8}`;
        for (let i = 0; i < turns; i++) {
          const y1 = jTop + 8 + i * step;
          const yMid = y1 + step / 2;
          const y2 = y1 + step;
          d += ` C ${cx + 12} ${y1 + 2}, ${cx + 12} ${yMid - 1}, ${cx} ${yMid} C ${cx - 12} ${yMid + 1}, ${cx - 12} ${y2 - 2}, ${cx} ${y2}`;
        }
        d += ` L ${cx} ${h - 18}`;
        return (
          <g>
            <path d={d} fill="none" stroke="#e0f2fe" strokeWidth={5} strokeLinecap="round" />
            <path d={d} fill="none" stroke={GLASS_STROKE} strokeWidth={1.45} strokeLinecap="round" />
            {variant === 'dimroth' && (
              <line x1={cx} y1={jTop + 6} x2={cx} y2={jBot - 6} stroke="#0284c7" strokeWidth={2.2} strokeOpacity={0.6} />
            )}
          </g>
        );
      }

      if (variant === 'cold-finger') {
        return (
          <g>
            <path
              d={`M ${cx - 8} ${jTop} L ${cx - 8} ${jBot - 22} A 8 8 0 0 0 ${cx + 8} ${jBot - 22} L ${cx + 8} ${jTop} Z`}
              fill="#bae6fd"
              fillOpacity={0.7}
              stroke="#0284c7"
              strokeWidth={1.5}
            />
            <line x1={cx} y1={jTop} x2={cx} y2={jBot - 28} stroke="#0369a1" strokeWidth={2} />
          </g>
        );
      }

      // Liebig straight inner tube
      return (
        <rect
          x={cx - 5.5}
          y={18}
          width={11}
          height={h - 36}
          fill="#ffffff"
          fillOpacity={0.55}
          stroke={GLASS_STROKE}
          strokeWidth={1.4}
        />
      );
    };

    return (
      <g>
        {/* Hose barbs for coolant */}
        <HoseBarb x={cx + 17} y={Math.round(44 * scale)} angle={0} length={13} />
        <HoseBarb x={cx + 17} y={Math.round(h - 44 * scale)} angle={0} length={13} />

        {/* Outer cooling jacket */}
        <rect
          x={cx - 17}
          y={jTop}
          width={34}
          height={jH}
          rx={10}
          fill={`url(#${prefix}-coolant)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.75}
        />

        {/* Inner condensing core */}
        {renderInnerCore()}

        {/* Specular highlight on outer jacket */}
        <line
          x1={cx - 12}
          y1={jTop + 10}
          x2={cx - 12}
          y2={jBot - 10}
          stroke="#ffffff"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeOpacity={0.72}
        />

        {/* Upper female joint & lower male joint */}
        <GroundJoint cx={cx} y={8} topWidth={18} height={15} direction="female-up" jointSize={joint} prefix={prefix} />
        <GroundJoint cx={cx} y={h - 8} topWidth={18} height={15} direction="male-down" jointSize={joint} prefix={prefix} />
      </g>
    );
  },
};

// 2. Columna de fraccionamiento (Vigreux / Rellena / Platos)
const fractionatingColumn: EquipmentRendererEntry = {
  def: {
    type: 'fractionating-column',
    name: 'Columna de fraccionamiento',
    shortName: 'Columna Vigreux',
    category: 'distillation',
    tags: ['columna', 'vigreux', 'fraccionamiento', 'destilacion', 'relleno', 'platos'],
    description: 'Columna de vidrio para destilación fraccionada (Vigreux, empacada o platos perforados).',
    defaultParams: {
      variant: 'vigreux',
      jointSize: '24/40',
      heightScale: 1,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo interno',
        control: 'select',
        options: [
          { value: 'vigreux', label: 'Vigreux (púas de vidrio)' },
          { value: 'packed', label: 'Columna rellena (anillos/bolas)' },
          { value: 'trays', label: 'Platos perforados' },
        ],
      },
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS },
      { key: 'heightScale', label: 'Altura', control: 'range', min: 0.75, max: 1.5, step: 0.05, unit: 'x' },
    ],
    getSize: (p) => ({ width: 52, height: Math.round(186 * (p.heightScale ?? 1)) }),
    getPorts: (p) => {
      const h = Math.round(186 * (p.heightScale ?? 1));
      const j = (p.jointSize ?? '24/40') as JointSize;
      return [
        { id: 'top', label: 'Boca superior (hembra)', x: 26, y: 8, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: j },
        { id: 'bottom', label: 'Cono inferior (macho)', x: 26, y: h - 8, angle: 90, kind: 'ground-joint-male', role: 'vapor', jointSize: j },
        { id: 'clamp', label: 'Sujeción (pinza)', x: 14, y: Math.round(h / 2), angle: 180, kind: 'clamp' },
      ];
    },
  },
  render: (p, _uid, prefix) => {
    const s = p.heightScale ?? 1;
    const h = Math.round(186 * s);
    const cx = 26;
    const top = 24;
    const bot = h - 24;
    const innerH = bot - top;
    const variant = p.variant ?? 'vigreux';
    const joint = (p.jointSize ?? '24/40') as JointSize;

    const internals = () => {
      if (variant === 'packed') {
        return <rect x={cx - 10} y={top + 8} width={20} height={innerH - 16} fill={`url(#${prefix}-packing)`} stroke="#64748b" strokeWidth={0.8} />;
      }
      if (variant === 'trays') {
        const count = Math.max(4, Math.round(6 * s));
        const step = (innerH - 18) / count;
        return (
          <g>
            {Array.from({ length: count }).map((_, i) => {
              const y = top + 12 + i * step;
              return (
                <line
                  key={i}
                  x1={cx - 10}
                  y1={y}
                  x2={cx + 10}
                  y2={y}
                  stroke="#334155"
                  strokeWidth={1.3}
                  strokeDasharray="2.5 2"
                />
              );
            })}
          </g>
        );
      }
      // Vigreux glass indentations
      const pairs = Math.max(5, Math.round(7 * s));
      const step = (innerH - 16) / pairs;
      return (
        <g>
          {Array.from({ length: pairs }).map((_, i) => {
            const y = top + 10 + i * step;
            return (
              <g key={i} stroke={GLASS_STROKE} strokeWidth={1.2} fill="none">
                <path d={`M ${cx - 11} ${y} L ${cx - 2} ${y + 5} L ${cx - 11} ${y + 7}`} />
                <path d={`M ${cx + 11} ${y + step * 0.4} L ${cx + 2} ${y + step * 0.4 + 5} L ${cx + 11} ${y + step * 0.4 + 7}`} />
              </g>
            );
          })}
        </g>
      );
    };

    return (
      <g>
        <rect
          x={cx - 11}
          y={top}
          width={22}
          height={innerH}
          rx={5}
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.75}
        />
        {internals()}
        <line x1={cx - 7} y1={top + 6} x2={cx - 7} y2={bot - 6} stroke="#ffffff" strokeWidth={2.2} strokeOpacity={0.7} />
        <GroundJoint cx={cx} y={8} topWidth={18} height={15} direction="female-up" jointSize={joint} prefix={prefix} />
        <GroundJoint cx={cx} y={h - 8} topWidth={18} height={15} direction="male-down" jointSize={joint} prefix={prefix} />
      </g>
    );
  },
};

// 3. Adaptador / Cabezal de destilación / Alargadera de vacío
const adapter: EquipmentRendererEntry = {
  def: {
    type: 'adapter',
    name: 'Adaptador / Cabezal de destilación',
    shortName: 'Cabezal / Adaptador',
    category: 'distillation',
    tags: ['adaptador', 'cabezal', 'claisen', 'alargadera', 'cola', 'vacio', 'destilacion', 'termometro'],
    description: 'Cabezal de destilación 3 vías, Claisen o alargadera/cola con toma de vacío o venteo.',
    defaultParams: {
      variant: 'distillation-head',
      jointSize: '24/40',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo de pieza',
        control: 'select',
        options: [
          { value: 'distillation-head', label: 'Cabezal de destilación (3 vías)' },
          { value: 'claisen', label: 'Cabezal Claisen (doble cuello)' },
          { value: 'vacuum-takeoff', label: 'Alargadera / Cola con toma vacío' },
          { value: 'thermometer-adapter', label: 'Adaptador porta-termómetro' },
          { value: 'splash-head', label: 'Trampa antiespuma (Splash Head)' },
        ],
      },
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS },
    ],
    getSize: (p) => {
      if (p.variant === 'claisen') return { width: 96, height: 108 };
      if (p.variant === 'vacuum-takeoff') return { width: 88, height: 96 };
      if (p.variant === 'thermometer-adapter') return { width: 42, height: 52 };
      if (p.variant === 'splash-head') return { width: 84, height: 112 };
      return { width: 96, height: 96 };
    },
    getPorts: (p) => {
      const j = (p.jointSize ?? '24/40') as JointSize;
      if (p.variant === 'vacuum-takeoff') {
        return [
          { id: 'inlet', label: 'Entrada desde refrigerante', x: 18, y: 20, angle: 210, kind: 'ground-joint-female', role: 'liquid', jointSize: j },
          { id: 'outlet', label: 'Salida a colector', x: 54, y: 88, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: j },
          { id: 'vacuum', label: 'Toma de vacío / venteo', x: 82, y: 40, angle: 0, kind: 'hose-barb', role: 'vacuum' },
        ];
      }
      if (p.variant === 'thermometer-adapter') {
        return [
          { id: 'probe', label: 'Paso termómetro', x: 21, y: 8, angle: 270, kind: 'probe', role: 'probe' },
          { id: 'bottom', label: 'Cono macho', x: 21, y: 46, angle: 90, kind: 'ground-joint-male', role: 'vapor', jointSize: j },
        ];
      }
      if (p.variant === 'splash-head') {
        return [
          { id: 'top', label: 'Salida superior (hembra)', x: 42, y: 8, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: j },
          { id: 'bottom', label: 'Cono inferior (macho)', x: 42, y: 104, angle: 90, kind: 'ground-joint-male', role: 'vapor', jointSize: j },
        ];
      }
      if (p.variant === 'claisen') {
        return [
          { id: 'top-left', label: 'Boca superior izq.', x: 28, y: 10, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: j },
          { id: 'top-right', label: 'Boca superior der.', x: 68, y: 18, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: j },
          { id: 'bottom', label: 'Cono inferior', x: 28, y: 100, angle: 90, kind: 'ground-joint-male', role: 'vapor', jointSize: j },
        ];
      }
      // distillation-head (3-way)
      return [
        { id: 'top', label: 'Boca termómetro', x: 28, y: 10, angle: 270, kind: 'ground-joint-female', role: 'probe', jointSize: j },
        { id: 'bottom', label: 'Cono inferior', x: 28, y: 88, angle: 90, kind: 'ground-joint-male', role: 'vapor', jointSize: j },
        { id: 'side', label: 'Brazo lateral (al refrigerante)', x: 86, y: 58, angle: 30, kind: 'ground-joint-male', role: 'vapor', jointSize: j },
      ];
    },
  },
  render: (p, _uid, prefix) => {
    const j = (p.jointSize ?? '24/40') as JointSize;
    if (p.variant === 'splash-head') {
      return (
        <g>
          <circle cx={42} cy={56} r={28} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.75} />
          <path d="M 36 86 L 36 46 Q 42 38 48 46 L 48 86" fill="none" stroke={GLASS_STROKE} strokeWidth={1.35} />
          <GroundJoint cx={42} y={8} topWidth={18} height={15} direction="female-up" jointSize={j} prefix={prefix} />
          <GroundJoint cx={42} y={104} topWidth={18} height={15} direction="male-down" jointSize={j} prefix={prefix} />
        </g>
      );
    }
    if (p.variant === 'vacuum-takeoff') {
      return (
        <g>
          <HoseBarb x={64} y={40} angle={0} length={18} />
          <path
            d="M 16 14 L 58 38 Q 64 42 62 52 L 62 88 L 46 88 L 46 50 L 10 28 Z"
            fill={`url(#${prefix}-glass)`}
            stroke={GLASS_STROKE}
            strokeWidth={1.75}
            strokeLinejoin="round"
          />
          <g transform="translate(18, 20) rotate(-60)">
            <GroundJoint cx={0} y={0} topWidth={17} height={13} direction="female-up" jointSize={j} prefix={prefix} />
          </g>
          <GroundJoint cx={54} y={88} topWidth={16} height={14} direction="male-down" jointSize={j} prefix={prefix} />
        </g>
      );
    }

    if (p.variant === 'thermometer-adapter') {
      return (
        <g>
          <rect x={12} y={8} width={18} height={12} rx={3} fill={`url(#${prefix}-rubber)`} stroke={GLASS_STROKE} strokeWidth={1.3} />
          <rect x={14} y={20} width={14} height={14} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
          <GroundJoint cx={21} y={46} topWidth={16} height={14} direction="male-down" jointSize={j} prefix={prefix} />
        </g>
      );
    }

    if (p.variant === 'claisen') {
      return (
        <g>
          <path
            d="M 20 10 L 36 10 L 36 52 Q 52 50 60 36 L 60 18 L 76 18 L 76 42 Q 74 68 36 68 L 36 100 L 20 100 Z"
            fill={`url(#${prefix}-glass)`}
            stroke={GLASS_STROKE}
            strokeWidth={1.75}
            strokeLinejoin="round"
          />
          <GroundJoint cx={28} y={10} topWidth={16} height={13} direction="female-up" jointSize={j} prefix={prefix} />
          <GroundJoint cx={68} y={18} topWidth={16} height={13} direction="female-up" jointSize={j} prefix={prefix} />
          <GroundJoint cx={28} y={100} topWidth={16} height={14} direction="male-down" jointSize={j} prefix={prefix} />
        </g>
      );
    }

    // 3-way distillation head
    return (
      <g>
        <path
          d="M 20 10 L 36 10 L 36 32 L 88 54 L 82 66 L 36 48 L 36 88 L 20 88 Z"
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.75}
          strokeLinejoin="round"
        />
        <GroundJoint cx={28} y={10} topWidth={16} height={14} direction="female-up" jointSize={j} prefix={prefix} />
        <GroundJoint cx={28} y={88} topWidth={16} height={14} direction="male-down" jointSize={j} prefix={prefix} />
        <g transform="translate(86, 58) rotate(-65)">
          <GroundJoint cx={0} y={0} topWidth={15} height={14} direction="male-down" jointSize={j} prefix={prefix} />
        </g>
      </g>
    );
  },
};

// 4. Extractor Soxhlet
const soxhlet: EquipmentRendererEntry = {
  def: {
    type: 'soxhlet',
    name: 'Extractor Soxhlet',
    shortName: 'Soxhlet',
    category: 'distillation',
    tags: ['soxhlet', 'extraccion', 'solido-liquido', 'sifon', 'dedal', 'solvente'],
    description: 'Cuerpo extractor Soxhlet con tubo de vapor lateral, cartucho/dedal y sifón de descarga.',
    defaultParams: {
      jointSize: '24/40',
      liquidLevel: 55,
      liquidColor: '#eab308',
    },
    paramSchema: [
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS },
      { key: 'liquidLevel', label: 'Nivel de solvente', control: 'range', min: 0, max: 85, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color extracto', control: 'color' },
    ],
    getSize: () => ({ width: 88, height: 178 }),
    getPorts: (p) => {
      const j = (p.jointSize ?? '24/40') as JointSize;
      return [
        { id: 'top', label: 'Boca superior (al refrigerante)', x: 44, y: 8, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: j },
        { id: 'bottom', label: 'Cono inferior (al balón)', x: 44, y: 170, angle: 90, kind: 'ground-joint-male', role: 'vapor', jointSize: j },
        { id: 'clamp', label: 'Sujeción', x: 24, y: 88, angle: 180, kind: 'clamp' },
      ];
    },
  },
  render: (p, uid, prefix) => {
    const j = (p.jointSize ?? '24/40') as JointSize;
    const chamberD = 'M 28 24 L 60 24 L 60 124 Q 60 132 44 132 Q 28 132 28 124 Z';
    return (
      <g>
        {/* Right vapor bypass tube */}
        <path
          d="M 48 150 L 72 138 Q 78 134 78 124 L 78 46 Q 78 36 68 32 L 60 28"
          fill="none"
          stroke={GLASS_STROKE}
          strokeWidth={7.5}
          strokeLinecap="round"
        />
        <path
          d="M 48 150 L 72 138 Q 78 134 78 124 L 78 46 Q 78 36 68 32 L 60 28"
          fill="none"
          stroke="#e0f2fe"
          strokeWidth={4.5}
          strokeLinecap="round"
        />

        {/* Left thin siphon loop */}
        <path
          d="M 28 124 L 15 124 Q 10 124 10 116 L 10 56 Q 10 48 16 48 Q 22 48 22 58 L 22 142 Q 22 150 38 150"
          fill="none"
          stroke={GLASS_STROKE}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
        <path
          d="M 28 124 L 15 124 Q 10 124 10 116 L 10 56 Q 10 48 16 48 Q 22 48 22 58 L 22 142 Q 22 150 38 150"
          fill="none"
          stroke={p.liquidColor ?? '#eab308'}
          strokeOpacity={0.75}
          strokeWidth={2}
          strokeLinecap="round"
        />

        {/* Extraction chamber + solvent + cellulose thimble */}
        <ClippedLiquid
          clipId={`sox-liq-${uid}`}
          clipPathD={chamberD}
          yTop={44}
          yBottom={130}
          level={p.liquidLevel ?? 55}
          color={p.liquidColor ?? '#eab308'}
          width={88}
        />
        <path d={chamberD} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.8} />

        {/* Porous thimble with solid sample */}
        <path
          d="M 35 58 L 53 58 L 53 118 Q 53 124 44 124 Q 35 124 35 118 Z"
          fill="#fef9c3"
          fillOpacity={0.85}
          stroke="#a16207"
          strokeWidth={1.2}
          strokeDasharray="3 2"
        />

        {/* Lower stem */}
        <rect x={37} y={132} width={14} height={26} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.6} />

        <GroundJoint cx={44} y={8} topWidth={24} height={15} direction="female-up" jointSize={j} prefix={prefix} />
        <GroundJoint cx={44} y={170} topWidth={17} height={15} direction="male-down" jointSize={j} prefix={prefix} />
      </g>
    );
  },
};

// 5. Rotavapor (Evaporador rotatorio completo)
const rotavap: EquipmentRendererEntry = {
  def: {
    type: 'rotavap',
    name: 'Evaporador rotatorio (Rotavapor)',
    shortName: 'Rotavapor',
    category: 'distillation',
    tags: ['rotavapor', 'evaporador', 'rotatorio', 'concentracion', 'solvente', 'vacio'],
    description: 'Unidad completa de evaporación rotatoria al vacío con baño térmico, condensador y colector.',
    defaultParams: {
      isOn: true,
      temperatureC: 45,
      liquidLevel: 45,
      liquidColor: '#f59e0b',
    },
    paramSchema: [
      { key: 'isOn', label: 'Encendido (rotación + baño)', control: 'toggle' },
      { key: 'temperatureC', label: 'Temp. baño (°C)', control: 'number', min: 20, max: 120, step: 5, unit: '°C' },
      { key: 'liquidLevel', label: 'Nivel muestra', control: 'range', min: 0, max: 75, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color solución', control: 'color' },
    ],
    getSize: () => ({ width: 240, height: 196 }),
    getPorts: () => [
      { id: 'vacuum', label: 'Conexión bomba de vacío', x: 64, y: 12, angle: 270, kind: 'hose-barb', role: 'vacuum' },
      { id: 'coolant-in', label: 'Entrada agua fría', x: 24, y: 78, angle: 180, kind: 'hose-barb', role: 'coolant-in' },
      { id: 'coolant-out', label: 'Salida agua tibia', x: 42, y: 26, angle: 180, kind: 'hose-barb', role: 'coolant-out' },
    ],
    meta: { isCondenser: true, isVessel: true },
  },
  render: (p, _uid, prefix) => {
    const isOn = p.isOn !== false;
    return (
      <g>
        {/* Main base & vertical lift column */}
        <rect x={28} y={172} width={186} height={16} rx={5} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
        <rect x={118} y={38} width={14} height={134} rx={3} fill={`url(#${prefix}-metal)`} stroke={GLASS_STROKE} strokeWidth={1.5} />

        {/* Heating bath on right */}
        <rect x={144} y={124} width={76} height={48} rx={6} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.6} />
        <rect x={150} y={128} width={64} height={12} rx={2} fill="#38bdf8" fillOpacity={0.38} stroke="#0284c7" strokeWidth={1} />
        <rect x={156} y={146} width={34} height={16} rx={3} fill="#0f172a" />
        <text x={173} y={157.5} textAnchor="middle" fontSize={9.5} fontWeight={600} fill={isOn ? '#38bdf8' : '#64748b'}>
          {p.temperatureC ?? 45}°C
        </text>
        <circle cx={204} cy={154} r={4.5} fill={isOn ? '#22c55e' : '#64748b'} />

        {/* Motor drive head */}
        <rect x={102} y={76} width={44} height={28} rx={6} fill={`url(#${prefix}-housing)`} stroke={GLASS_STROKE} strokeWidth={1.5} />
        <line x1={144} y1={94} x2={172} y2={114} stroke={GLASS_STROKE} strokeWidth={6} strokeLinecap="round" />
        <line x1={144} y1={94} x2={172} y2={114} stroke="#e0f2fe" strokeWidth={3} strokeLinecap="round" />

        {/* Rotating evaporation flask dipping in bath */}
        <circle cx={186} cy={126} r={24} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
        {(p.liquidLevel ?? 45) > 0 && (
          <path
            d="M 164 130 A 22 22 0 0 0 208 130 Z"
            fill={p.liquidColor ?? '#f59e0b'}
            fillOpacity={0.55}
          />
        )}

        {/* Diagonal condenser on left */}
        <g transform="translate(66, 56) rotate(24)">
          <rect x={-16} y={-44} width={32} height={92} rx={12} fill={`url(#${prefix}-coolant)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
          <path
            d="M 0 -36 C 10 -30 -10 -22 0 -16 C 10 -10 -10 -2 0 4 C 10 10 -10 18 0 24 C 10 30 -10 36 0 42"
            fill="none"
            stroke="#0284c7"
            strokeWidth={2}
          />
        </g>

        {/* Hose barbs */}
        <HoseBarb x={64} y={24} angle={270} length={12} />
        <HoseBarb x={36} y={78} angle={180} length={12} />
        <HoseBarb x={54} y={26} angle={180} length={12} />

        {/* Receiving flask on bottom left */}
        <line x1={52} y1={102} x2={52} y2={122} stroke={GLASS_STROKE} strokeWidth={6} />
        <line x1={52} y1={102} x2={52} y2={122} stroke="#e0f2fe" strokeWidth={3} />
        <circle cx={52} cy={142} r={22} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.7} />
        <path d="M 33 148 A 20 20 0 0 0 71 148 Z" fill="#38bdf8" fillOpacity={0.35} />
      </g>
    );
  },
};

export const DISTILLATION_ENTRIES: EquipmentRendererEntry[] = [
  condenser,
  fractionatingColumn,
  adapter,
  soxhlet,
  rotavap,
];
