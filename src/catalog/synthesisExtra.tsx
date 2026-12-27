import type { JointSize } from '../types/scene';
import type { EquipmentRendererEntry } from './glassware';
import { JOINT_OPTIONS_STD } from './jointOptions';
import {
  ClippedLiquid,
  GLASS_STROKE,
  GraduationMarks,
  GroundJoint,
  HoseBarb,
} from './svgPrimitives';

// 1. Adaptador reductor / ampliador (2 esmerilados independientes!)
const reducingAdapter: EquipmentRendererEntry = {
  def: {
    type: 'reducing-adapter',
    name: 'Adaptador reductor / ampliador',
    shortName: 'Adaptador reductor',
    category: 'distillation',
    tags: ['reductor', 'ampliador', 'adaptador', 'esmerilado', 'compatibilidad', '14/20', '24/40', '29/32'],
    description: 'Conecta piezas con distintos tamaños o normas de boca esmerilada (ej. 14/20 arriba a 24/40 abajo).',
    defaultParams: {
      topJointSize: '14/20',
      bottomJointSize: '24/40',
    },
    paramSchema: [
      { key: 'topJointSize', label: 'Boca superior (hembra)', control: 'select', options: JOINT_OPTIONS_STD },
      { key: 'bottomJointSize', label: 'Cono inferior (macho)', control: 'select', options: JOINT_OPTIONS_STD },
    ],
    getSize: () => ({ width: 52, height: 68 }),
    getPorts: (p) => [
      {
        id: 'top',
        label: `Hembra ${p.topJointSize ?? '14/20'}`,
        x: 26,
        y: 8,
        angle: 270,
        kind: 'ground-joint-female',
        role: 'vapor',
        jointSize: (p.topJointSize ?? '14/20') as JointSize,
      },
      {
        id: 'bottom',
        label: `Macho ${p.bottomJointSize ?? '24/40'}`,
        x: 26,
        y: 60,
        angle: 90,
        kind: 'ground-joint-male',
        role: 'vapor',
        jointSize: (p.bottomJointSize ?? '24/40') as JointSize,
      },
    ],
    meta: { isReducingAdapter: true },
  },
  render: (p, _uid, prefix) => {
    const topJ = (p.topJointSize ?? '14/20') as JointSize;
    const botJ = (p.bottomJointSize ?? '24/40') as JointSize;
    return (
      <g>
        <path
          d="M 18 20 L 34 20 L 38 46 L 14 46 Z"
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.7}
          strokeLinejoin="round"
        />
        <GroundJoint cx={26} y={8} topWidth={16} height={14} direction="female-up" jointSize={topJ} prefix={prefix} />
        <GroundJoint cx={26} y={60} topWidth={22} height={15} direction="male-down" jointSize={botJ} prefix={prefix} />
        <text x={26} y={36} textAnchor="middle" fontSize={6.8} fontWeight={700} fill="#334155">
          {topJ.split('/')[0]}→{botJ.split('/')[0]}
        </text>
      </g>
    );
  },
};

// 2. Embudo de adición / goteo (con compensación de presión o estándar)
const additionFunnel: EquipmentRendererEntry = {
  def: {
    type: 'addition-funnel',
    name: 'Embudo de adición (Compensado / Estándar)',
    shortName: 'Embudo de adición',
    category: 'distillation',
    tags: ['embudo', 'adicion', 'goteo', 'compensacion', 'presion', 'reactivo', 'sintesis', 'schlenk'],
    description: 'Embudo cilíndrico graduado con llave PTFE y brazo lateral opcional de compensación de presión.',
    defaultParams: {
      variant: 'pressure-equalizing',
      volumeMl: 100,
      jointSize: '24/40',
      liquidLevel: 60,
      liquidColor: '#f59e0b',
      valveOpen: 50,
      hasStopper: true,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Tipo',
        control: 'select',
        options: [
          { value: 'pressure-equalizing', label: 'Con compensación de presión' },
          { value: 'standard', label: 'Embudo de goteo estándar' },
        ],
      },
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS_STD },
      { key: 'hasStopper', label: 'Tapón superior colocado', control: 'toggle' },
      {
        key: 'valveOpen',
        label: 'Llave de goteo',
        control: 'select',
        options: [
          { value: 0, label: 'Cerrada' },
          { value: 50, label: 'Goteo controlado' },
          { value: 100, label: 'Abierta' },
        ],
      },
      { key: 'liquidLevel', label: 'Nivel reactivo', control: 'range', min: 0, max: 90, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color reactivo', control: 'color' },
    ],
    getSize: () => ({ width: 84, height: 192 }),
    getPorts: (p) => {
      const j = (p.jointSize ?? '24/40') as JointSize;
      return [
        { id: 'top', label: 'Boca superior', x: 42, y: 12, angle: 270, kind: 'ground-joint-female', role: 'gas', jointSize: j },
        { id: 'bottom', label: 'Cono inferior (al balón)', x: 42, y: 184, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: j },
        { id: 'clamp', label: 'Sujeción', x: 24, y: 92, angle: 180, kind: 'clamp' },
      ];
    },
    meta: { isVessel: true, isAdditionFunnel: true },
  },
  render: (p, uid, prefix) => {
    const j = (p.jointSize ?? '24/40') as JointSize;
    const isEqualizing = p.variant !== 'standard';
    const isOpen = (p.valveOpen ?? 50) > 0;
    const bodyD = 'M 26 28 L 58 28 L 58 118 Q 58 130 46 134 L 46 184 L 38 184 L 38 134 Q 26 130 26 118 Z';

    return (
      <g>
        {/* Pressure-equalizing glass side arm */}
        {isEqualizing && (
          <g>
            <path
              d="M 58 38 L 72 38 Q 76 38 76 44 L 76 154 Q 76 160 70 160 L 46 160"
              fill="none"
              stroke={GLASS_STROKE}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <path
              d="M 58 38 L 72 38 Q 76 38 76 44 L 76 154 Q 76 160 70 160 L 46 160"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth={3.2}
              strokeLinecap="round"
            />
          </g>
        )}

        <ClippedLiquid
          clipId={`addf-liq-${uid}`}
          clipPathD={bodyD}
          yTop={34}
          yBottom={132}
          level={p.liquidLevel ?? 60}
          color={p.liquidColor ?? '#f59e0b'}
          width={84}
        />
        <path d={bodyD} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.75} />
        <GraduationMarks x={28} yTop={42} yBottom={116} ticks={6} />

        {/* Stopcock */}
        <rect x={31} y={140} width={22} height={8} rx={3} fill="#f8fafc" stroke={GLASS_STROKE} strokeWidth={1.4} />
        {isOpen ? (
          <rect x={52} y={136} width={5} height={16} rx={2} fill="#0284c7" stroke={GLASS_STROKE} strokeWidth={1.1} />
        ) : (
          <rect x={50} y={141.5} width={14} height={5} rx={2} fill="#ef4444" stroke={GLASS_STROKE} strokeWidth={1.1} />
        )}

        {/* Optional stopper graphic */}
        {p.hasStopper && (
          <path d="M 35 2 L 49 2 L 47 12 L 37 12 Z" fill="#e2e8f0" stroke={GLASS_STROKE} strokeWidth={1.3} />
        )}

        <GroundJoint cx={42} y={12} topWidth={18} height={14} direction="female-up" jointSize={j} prefix={prefix} />
        <GroundJoint cx={42} y={184} topWidth={18} height={14} direction="male-down" jointSize={j} prefix={prefix} />
      </g>
    );
  },
};

// 3. Trampa Dean-Stark (eliminación azeotrópica de agua)
const deanStark: EquipmentRendererEntry = {
  def: {
    type: 'dean-stark',
    name: 'Trampa Dean-Stark',
    shortName: 'Dean-Stark',
    category: 'distillation',
    tags: ['dean-stark', 'trampa', 'azeotropo', 'esterificacion', 'agua', 'reflujo', 'sintesis'],
    description: 'Colector graduado con brazo de vapor lateral y llave inferior para separar agua en reacciones reversibles.',
    defaultParams: {
      jointSize: '24/40',
      liquidLevel: 35,
      liquidColor: '#0284c7',
      liquidLevel2: 45,
      liquidColor2: '#facc15',
      valveOpen: 0,
    },
    paramSchema: [
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS_STD },
      { key: 'liquidLevel', label: 'Fase acuosa inferior', control: 'range', min: 0, max: 60, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color agua', control: 'color' },
      { key: 'liquidLevel2', label: 'Solvente orgánico', control: 'range', min: 0, max: 55, step: 5, unit: '%' },
      { key: 'liquidColor2', label: 'Color solvente', control: 'color' },
      {
        key: 'valveOpen',
        label: 'Llave de purga',
        control: 'select',
        options: [
          { value: 0, label: 'Cerrada' },
          { value: 100, label: 'Abierta' },
        ],
      },
    ],
    getSize: () => ({ width: 102, height: 184 }),
    getPorts: (p) => {
      const j = (p.jointSize ?? '24/40') as JointSize;
      return [
        { id: 'top', label: 'Boca superior (al refrigerante)', x: 72, y: 8, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: j },
        { id: 'bottom', label: 'Cono al balón de reacción', x: 24, y: 144, angle: 90, kind: 'ground-joint-male', role: 'vapor', jointSize: j },
        { id: 'drain', label: 'Purga de agua', x: 72, y: 176, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: 'liso' },
      ];
    },
  },
  render: (p, uid, prefix) => {
    const j = (p.jointSize ?? '24/40') as JointSize;
    const isOpen = (p.valveOpen ?? 0) > 0;
    const trapTube = 'M 62 22 L 82 22 L 82 142 L 75 154 L 75 176 L 69 176 L 69 154 L 62 142 Z';
    return (
      <g>
        {/* Angled vapor arm from flask to trap top */}
        <path
          d="M 16 144 L 16 86 Q 16 74 28 66 L 62 46 L 62 62 L 32 80 L 32 144 Z"
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.7}
          strokeLinejoin="round"
        />

        {/* Graduated water trap leg */}
        <ClippedLiquid
          clipId={`ds-liq-${uid}`}
          clipPathD={trapTube}
          yTop={62}
          yBottom={146}
          level={p.liquidLevel ?? 35}
          color={p.liquidColor ?? '#0284c7'}
          level2={p.liquidLevel2 ?? 45}
          color2={p.liquidColor2 ?? '#facc15'}
          width={102}
        />
        <path d={trapTube} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.75} />
        <GraduationMarks x={64} yTop={68} yBottom={134} ticks={6} />

        {/* Drain stopcock */}
        <rect x={62} y={156} width={20} height={7} rx={2.5} fill="#f8fafc" stroke={GLASS_STROKE} strokeWidth={1.3} />
        {isOpen ? (
          <rect x={81} y={152} width={5} height={14} rx={2} fill="#0284c7" stroke={GLASS_STROKE} strokeWidth={1} />
        ) : (
          <rect x={80} y={157.5} width={12} height={4.5} rx={2} fill="#ef4444" stroke={GLASS_STROKE} strokeWidth={1} />
        )}

        <GroundJoint cx={72} y={8} topWidth={18} height={14} direction="female-up" jointSize={j} prefix={prefix} />
        <GroundJoint cx={24} y={144} topWidth={18} height={14} direction="male-down" jointSize={j} prefix={prefix} />
      </g>
    );
  },
};

// 4. Línea Schlenk (Doble colector vacío / gas inerte)
const schlenkLine: EquipmentRendererEntry = {
  def: {
    type: 'schlenk-line',
    name: 'Línea Schlenk (Manifold vacío / N₂)',
    shortName: 'Línea Schlenk',
    category: 'distillation',
    tags: ['schlenk', 'manifold', 'vacio', 'inerte', 'nitrogeno', 'argon', 'sintesis', 'anhidra'],
    description: 'Doble colector de borosilicato para alternar entre alto vacío y atmósfera inerte (N₂/Ar) mediante llaves de 2 vías.',
    defaultParams: {
      portsCount: 4,
    },
    paramSchema: [
      {
        key: 'portsCount',
        label: 'Cantidad de puertos',
        control: 'select',
        options: [
          { value: 3, label: '3 salidas' },
          { value: 4, label: '4 salidas' },
          { value: 5, label: '5 salidas' },
        ],
      },
    ],
    getSize: (p) => ({
      width: 68 + (p.portsCount ?? 4) * 52,
      height: 102,
    }),
    getPorts: (p) => {
      const count = p.portsCount ?? 4;
      const w = 68 + count * 52;
      const ports = [
        { id: 'vac-left', label: 'Línea de vacío (a trampa fría)', x: 8, y: 24, angle: 180, kind: 'hose-barb' as const, role: 'vacuum' as const },
        { id: 'gas-left', label: 'Entrada gas inerte (N₂/Ar)', x: 8, y: 48, angle: 180, kind: 'hose-barb' as const, role: 'gas' as const },
        { id: 'bubbler-out', label: 'Salida a burbujeador', x: w - 8, y: 48, angle: 0, kind: 'hose-barb' as const, role: 'gas' as const },
      ];
      for (let i = 0; i < count; i++) {
        ports.push({
          id: `tap-${i + 1}`,
          label: `Puerto trabajo ${i + 1}`,
          x: 56 + i * 52,
          y: 94,
          angle: 90,
          kind: 'hose-barb' as const,
          role: 'gas' as const,
        });
      }
      return ports;
    },
  },
  render: (p, _uid, prefix) => {
    const count = p.portsCount ?? 4;
    const w = 68 + count * 52;
    return (
      <g>
        {/* Top vacuum rail */}
        <HoseBarb x={24} y={24} angle={180} length={16} />
        <rect x={24} y={18} width={w - 48} height={12} rx={6} fill="#cbd5e1" fillOpacity={0.65} stroke={GLASS_STROKE} strokeWidth={1.6} />
        <text x={w - 34} y={26.5} textAnchor="end" fontSize={7.5} fontWeight={700} fill="#334155">
          VACÍO
        </text>

        {/* Bottom inert gas rail */}
        <HoseBarb x={24} y={48} angle={180} length={16} />
        <HoseBarb x={w - 24} y={48} angle={0} length={16} />
        <rect x={24} y={42} width={w - 48} height={12} rx={6} fill="#fef08a" fillOpacity={0.55} stroke={GLASS_STROKE} strokeWidth={1.6} />
        <text x={w - 34} y={50.5} textAnchor="end" fontSize={7.5} fontWeight={700} fill="#854d0e">
          N₂ / Ar
        </text>

        {/* Individual double-oblique stopcock taps */}
        {Array.from({ length: count }).map((_, i) => {
          const x = 56 + i * 52;
          return (
            <g key={i}>
              <line x1={x} y1={30} x2={x} y2={82} stroke={GLASS_STROKE} strokeWidth={4.5} />
              <line x1={x} y1={30} x2={x} y2={82} stroke={`url(#${prefix}-glass)`} strokeWidth={2.2} />
              <circle cx={x} cy={68} r={8.5} fill="#ffffff" stroke={GLASS_STROKE} strokeWidth={1.5} />
              <line x1={x - 6} y1={64} x2={x + 6} y2={72} stroke="#0284c7" strokeWidth={2.2} strokeLinecap="round" />
              <HoseBarb x={x} y={82} angle={90} length={12} />
            </g>
          );
        })}
      </g>
    );
  },
};

// 5. Matraz / Tubo Schlenk
const schlenkFlask: EquipmentRendererEntry = {
  def: {
    type: 'schlenk-flask',
    name: 'Matraz / Tubo Schlenk',
    shortName: 'Matraz Schlenk',
    category: 'distillation',
    tags: ['schlenk', 'matraz', 'tubo', 'inerte', 'vacio', 'llave', 'sintesis'],
    description: 'Recipiente de pared gruesa con brazo lateral y llave PTFE para reacciones bajo atmósfera inerte.',
    defaultParams: {
      variant: 'flask',
      volumeMl: 100,
      jointSize: '24/40',
      liquidLevel: 40,
      liquidColor: '#14b8a6',
      valveOpen: 100,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Geometría',
        control: 'select',
        options: [
          { value: 'flask', label: 'Matraz Schlenk (esférico)' },
          { value: 'tube', label: 'Tubo Schlenk (cilíndrico)' },
        ],
      },
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS_STD },
      {
        key: 'valveOpen',
        label: 'Llave lateral',
        control: 'select',
        options: [
          { value: 100, label: 'Abierta' },
          { value: 0, label: 'Cerrada (sellado)' },
        ],
      },
      { key: 'liquidLevel', label: 'Nivel líquido', control: 'range', min: 0, max: 85, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color solución', control: 'color' },
    ],
    getSize: () => ({ width: 122, height: 146 }),
    getPorts: (p) => [
      { id: 'top', label: 'Boca superior', x: 48, y: 12, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: (p.jointSize ?? '24/40') as JointSize },
      { id: 'sidearm', label: 'Brazo vacío / gas inerte', x: 114, y: 38, angle: 0, kind: 'hose-barb', role: 'gas' },
      { id: 'clamp', label: 'Sujeción', x: 48, y: 36, angle: 180, kind: 'clamp' },
    ],
    meta: { isVessel: true },
  },
  render: (p, uid, prefix) => {
    const j = (p.jointSize ?? '24/40') as JointSize;
    const isOpen = (p.valveOpen ?? 100) > 0;
    const isTube = p.variant === 'tube';
    const bodyD = isTube
      ? 'M 34 12 L 62 12 L 62 122 A 14 14 0 0 1 34 122 Z'
      : 'M 38 12 L 58 12 L 58 58 A 38 38 0 1 1 38 58 Z';

    return (
      <g>
        {/* Sidearm with PTFE high-vac stopcock */}
        <line x1={58} y1={38} x2={100} y2={38} stroke={GLASS_STROKE} strokeWidth={5.5} />
        <line x1={58} y1={38} x2={100} y2={38} stroke="#e0f2fe" strokeWidth={2.6} />
        <HoseBarb x={98} y={38} angle={0} length={16} />
        <circle cx={78} cy={38} r={7.5} fill="#ffffff" stroke={GLASS_STROKE} strokeWidth={1.4} />
        <line
          x1={isOpen ? 72 : 78}
          y1={isOpen ? 38 : 32}
          x2={isOpen ? 84 : 78}
          y2={isOpen ? 38 : 44}
          stroke={isOpen ? '#0284c7' : '#ef4444'}
          strokeWidth={2.4}
          strokeLinecap="round"
        />

        <ClippedLiquid
          clipId={`sch-liq-${uid}`}
          clipPathD={bodyD}
          yTop={isTube ? 44 : 58}
          yBottom={134}
          level={p.liquidLevel ?? 40}
          color={p.liquidColor ?? '#14b8a6'}
          width={122}
        />
        <path d={bodyD} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
        <GroundJoint cx={48} y={12} topWidth={20} height={14} direction="female-up" jointSize={j} prefix={prefix} />
      </g>
    );
  },
};

// 6. Matraz Kjeldahl
const kjeldahlFlask: EquipmentRendererEntry = {
  def: {
    type: 'kjeldahl-flask',
    name: 'Matraz Kjeldahl',
    shortName: 'Matraz Kjeldahl',
    category: 'distillation',
    tags: ['kjeldahl', 'nitrogeno', 'digestion', 'proteinas', 'matraz', 'analitica'],
    description: 'Matraz periforme de cuello largo resistente a choque térmico para digestión y determinación de nitrógeno.',
    defaultParams: {
      volumeMl: 500,
      jointSize: '29/32',
      liquidLevel: 35,
      liquidColor: '#22c55e',
    },
    paramSchema: [
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS_STD },
      { key: 'liquidLevel', label: 'Nivel digerido', control: 'range', min: 0, max: 75, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color', control: 'color' },
    ],
    getSize: () => ({ width: 92, height: 196 }),
    getPorts: (p) => [
      { id: 'top', label: 'Boca superior', x: 46, y: 12, angle: 270, kind: 'ground-joint-female', role: 'vapor', jointSize: (p.jointSize ?? '29/32') as JointSize },
      { id: 'clamp', label: 'Cuello (pinza)', x: 46, y: 54, angle: 180, kind: 'clamp' },
    ],
    meta: { isVessel: true },
  },
  render: (p, uid, prefix) => {
    const d = 'M 36 12 L 56 12 L 56 102 C 74 118, 82 146, 76 168 C 70 184, 58 188, 46 188 C 34 188, 22 184, 16 168 C 10 146, 18 118, 36 102 Z';
    return (
      <g>
        <ClippedLiquid clipId={`kj-liq-${uid}`} clipPathD={d} yTop={104} yBottom={187} level={p.liquidLevel ?? 35} color={p.liquidColor ?? '#22c55e'} width={92} />
        <path d={d} fill={`url(#${prefix}-glass-bulb)`} stroke={GLASS_STROKE} strokeWidth={1.8} />
        <GroundJoint cx={46} y={12} topWidth={20} height={14} direction="female-up" jointSize={(p.jointSize ?? '29/32') as JointSize} prefix={prefix} />
      </g>
    );
  },
};

// 7. Tubo desecador (CaCl2 / Sílica — venteo libre de humedad!)
const dryingTube: EquipmentRendererEntry = {
  def: {
    type: 'drying-tube',
    name: 'Tubo desecador (CaCl₂ / Sílica)',
    shortName: 'Tubo desecador',
    category: 'distillation',
    tags: ['tubo', 'desecador', 'cacl2', 'cloruro de calcio', 'humedad', 'reflujo', 'venteo', 'anhidro'],
    description: 'Tubo relleno de desecante que permite el venteo atmosférico seguro sin ingreso de humedad al montaje.',
    defaultParams: {
      variant: 'bent',
      jointSize: '24/40',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Forma',
        control: 'select',
        options: [
          { value: 'bent', label: 'Acodado (75°)' },
          { value: 'straight', label: 'Recto vertical' },
        ],
      },
      { key: 'jointSize', label: 'Esmerilado inferior', control: 'select', options: JOINT_OPTIONS_STD },
    ],
    getSize: (p) => (p.variant === 'straight' ? { width: 42, height: 102 } : { width: 84, height: 92 }),
    getPorts: (p) => [
      {
        id: 'bottom',
        label: 'Cono macho (al refrigerante)',
        x: p.variant === 'straight' ? 21 : 22,
        y: p.variant === 'straight' ? 94 : 84,
        angle: 90,
        kind: 'ground-joint-male',
        role: 'vent',
        jointSize: (p.jointSize ?? '24/40') as JointSize,
      },
    ],
    meta: { isVent: true },
  },
  render: (p, _uid, prefix) => {
    const j = (p.jointSize ?? '24/40') as JointSize;
    if (p.variant === 'straight') {
      return (
        <g>
          <path d="M 16 10 L 26 10 L 26 22 Q 34 32 34 48 Q 34 64 26 74 L 26 94 L 16 94 L 16 74 Q 8 64 8 48 Q 8 32 16 22 Z" fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.65} />
          <ellipse cx={21} cy={48} rx={10} ry={18} fill="#fef3c7" stroke="#d97706" strokeWidth={1} strokeDasharray="2 2" />
          <GroundJoint cx={21} y={94} topWidth={16} height={14} direction="male-down" jointSize={j} prefix={prefix} />
        </g>
      );
    }
    return (
      <g>
        <path
          d="M 15 84 L 15 44 Q 15 30 30 24 L 68 12 L 74 26 L 32 42 L 32 84 Z"
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.65}
          strokeLinejoin="round"
        />
        {/* Desiccant granules + cotton plugs */}
        <path d="M 32 30 L 62 20 L 66 28 L 36 38 Z" fill="#fef3c7" stroke="#d97706" strokeWidth={0.9} strokeDasharray="2 2" />
        <GroundJoint cx={22} y={84} topWidth={17} height={14} direction="male-down" jointSize={j} prefix={prefix} />
      </g>
    );
  },
};

export const SYNTHESIS_EXTRA_ENTRIES: EquipmentRendererEntry[] = [
  reducingAdapter,
  additionFunnel,
  deanStark,
  schlenkLine,
  schlenkFlask,
  kjeldahlFlask,
  dryingTube,
];
