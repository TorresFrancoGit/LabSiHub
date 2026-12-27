import React from 'react';
import type { CatalogEquipmentDef, EquipmentParams, JointSize, PortDefinition } from '../types/scene';
import {
  ClippedLiquid,
  GLASS_STROKE,
  GraduationMarks,
  GroundJoint,
  HoseBarb,
} from './svgPrimitives';

import { JOINT_OPTIONS_WITH_PLAIN, VOLUME_OPTIONS_LAB } from './jointOptions';

export interface EquipmentRendererEntry {
  def: CatalogEquipmentDef;
  render: (params: EquipmentParams, uid: string, prefix: string) => React.ReactNode;
}

const JOINT_OPTIONS = JOINT_OPTIONS_WITH_PLAIN;
const VOLUME_OPTIONS = VOLUME_OPTIONS_LAB;

function volFactor(vol = 250): number {
  if (vol <= 50) return 0.8;
  if (vol <= 100) return 0.9;
  if (vol <= 250) return 1.0;
  if (vol <= 500) return 1.14;
  if (vol <= 1000) return 1.26;
  return 1.38;
}

// 1. Balón de fondo redondo (1, 2 o 3 bocas)
const roundFlask: EquipmentRendererEntry = {
  def: {
    type: 'round-flask',
    name: 'Balón de fondo redondo',
    shortName: 'Balón fondo redondo',
    category: 'glassware',
    tags: ['balon', 'matraz', 'destilacion', 'reflujo', 'vidrio', 'bocas'],
    description: 'Balón de borosilicato configurable en volumen, cantidad de bocas (1 a 3), esmerilado y líquido.',
    defaultParams: {
      volumeMl: 250,
      necks: 1,
      jointSize: '24/40',
      liquidLevel: 45,
      liquidColor: '#38bdf8',
      substanceName: '',
    },
    paramSchema: [
      { key: 'volumeMl', label: 'Capacidad', control: 'select', options: VOLUME_OPTIONS },
      {
        key: 'necks',
        label: 'Cantidad de bocas',
        control: 'select',
        options: [
          { value: 1, label: '1 boca (clásico)' },
          { value: 2, label: '2 bocas' },
          { value: 3, label: '3 bocas' },
        ],
      },
      { key: 'jointSize', label: 'Esmerilado', control: 'select', options: JOINT_OPTIONS },
      { key: 'liquidLevel', label: 'Nivel de líquido', control: 'range', min: 0, max: 90, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color de líquido', control: 'color' },
      { key: 'substanceName', label: 'Sustancia', control: 'text' },
    ],
    getSize: (p) => {
      const f = volFactor(p.volumeMl);
      return { width: Math.round(112 * f), height: Math.round(136 * f) };
    },
    getPorts: (p) => {
      const f = volFactor(p.volumeMl);
      const w = Math.round(112 * f);
      const h = Math.round(136 * f);
      const cx = w / 2;
      const joint = (p.jointSize ?? '24/40') as JointSize;
      const necks = p.necks ?? 1;
      const ports: PortDefinition[] = [
        {
          id: 'top',
          label: 'Boca central',
          x: cx,
          y: 12 * f,
          angle: 270,
          kind: 'ground-joint-female',
          role: 'vapor',
          jointSize: joint,
        },
        {
          id: 'clamp',
          label: 'Cuello (pinza)',
          x: cx,
          y: 34 * f,
          angle: 180,
          kind: 'clamp',
        },
      ];
      if (necks >= 2) {
        ports.push({
          id: 'side-left',
          label: 'Boca lateral izq.',
          x: cx - 34 * f,
          y: 34 * f,
          angle: 242,
          kind: 'ground-joint-female',
          role: 'vapor',
          jointSize: joint === '24/40' ? '19/22' : joint,
        });
      }
      if (necks >= 3) {
        ports.push({
          id: 'side-right',
          label: 'Boca lateral der.',
          x: cx + 34 * f,
          y: 34 * f,
          angle: 298,
          kind: 'ground-joint-female',
          role: 'vapor',
          jointSize: joint === '24/40' ? '19/22' : joint,
        });
      }
      void h;
      return ports;
    },
    meta: { isVessel: true },
  },
  render: (p, uid, prefix) => {
    const f = volFactor(p.volumeMl);
    const w = Math.round(112 * f);
    const cx = w / 2;
    const bulbCy = 90 * f;
    const r = 40 * f;
    const neckHalfW = 10.5 * f;
    const neckTopY = 12 * f;
    const neckJoinY = bulbCy - Math.sqrt(Math.max(1, r * r - neckHalfW * neckHalfW));
    const necks = p.necks ?? 1;
    const joint = (p.jointSize ?? '24/40') as JointSize;

    const bulbClipPath = `M ${cx - r + 2} ${bulbCy} A ${r - 2} ${r - 2} 0 1 0 ${cx + r - 2} ${bulbCy} A ${r - 2} ${r - 2} 0 1 0 ${cx - r + 2} ${bulbCy} Z`;
    const bodyPath = `
      M ${cx - neckHalfW} ${neckTopY}
      L ${cx - neckHalfW} ${neckJoinY}
      A ${r} ${r} 0 1 0 ${cx + neckHalfW} ${neckJoinY}
      L ${cx + neckHalfW} ${neckTopY}
      Z
    `;

    return (
      <g>
        {/* Optional left & right angled necks */}
        {necks >= 2 && (
          <g transform={`translate(${cx - 34 * f}, ${34 * f}) rotate(-28)`}>
            <rect
              x={-7.5 * f}
              y={0}
              width={15 * f}
              height={32 * f}
              fill={`url(#${prefix}-glass)`}
              stroke={GLASS_STROKE}
              strokeWidth={1.6}
            />
            <GroundJoint
              cx={0}
              y={0}
              topWidth={15 * f}
              height={11 * f}
              direction="female-up"
              jointSize={joint}
              prefix={prefix}
            />
          </g>
        )}
        {necks >= 3 && (
          <g transform={`translate(${cx + 34 * f}, ${34 * f}) rotate(28)`}>
            <rect
              x={-7.5 * f}
              y={0}
              width={15 * f}
              height={32 * f}
              fill={`url(#${prefix}-glass)`}
              stroke={GLASS_STROKE}
              strokeWidth={1.6}
            />
            <GroundJoint
              cx={0}
              y={0}
              topWidth={15 * f}
              height={11 * f}
              direction="female-up"
              jointSize={joint}
              prefix={prefix}
            />
          </g>
        )}

        {/* Liquid clipped inside spherical body */}
        <ClippedLiquid
          clipId={`rf-liq-${uid}`}
          clipPathD={bulbClipPath}
          yTop={bulbCy - r + 4}
          yBottom={bulbCy + r - 2}
          level={p.liquidLevel ?? 0}
          color={p.liquidColor ?? '#38bdf8'}
          width={w}
        />

        {/* Glass body */}
        <path
          d={bodyPath}
          fill={`url(#${prefix}-glass-bulb)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.85}
          strokeLinejoin="round"
        />

        {/* Specular highlight arc */}
        <path
          d={`M ${cx - r * 0.62} ${bulbCy - r * 0.25} A ${r * 0.72} ${r * 0.72} 0 0 0 ${cx - r * 0.35} ${bulbCy + r * 0.52}`}
          fill="none"
          stroke="#ffffff"
          strokeWidth={3.2}
          strokeLinecap="round"
          strokeOpacity={0.72}
        />

        {/* Central ground glass joint */}
        <GroundJoint
          cx={cx}
          y={neckTopY}
          topWidth={neckHalfW * 2}
          height={15 * f}
          direction="female-up"
          jointSize={joint}
          prefix={prefix}
        />

        {/* Volume stamp */}
        <text
          x={cx}
          y={bulbCy + 5}
          textAnchor="middle"
          fontSize={Math.max(9, 10 * f)}
          fontWeight={600}
          fill="#334155"
          fillOpacity={0.78}
        >
          {p.volumeMl ?? 250} mL
        </text>
      </g>
    );
  },
};

// 2. Matraz Erlenmeyer
const erlenmeyer: EquipmentRendererEntry = {
  def: {
    type: 'erlenmeyer',
    name: 'Matraz Erlenmeyer',
    shortName: 'Erlenmeyer',
    category: 'glassware',
    tags: ['erlenmeyer', 'matraz', 'titulacion', 'colector', 'vidrio'],
    description: 'Matraz cónico graduado ideal para titulaciones, agitación y recolección de destilados.',
    defaultParams: {
      volumeMl: 250,
      jointSize: 'liso',
      graduated: true,
      liquidLevel: 35,
      liquidColor: '#ec4899',
      substanceName: '',
    },
    paramSchema: [
      { key: 'volumeMl', label: 'Capacidad', control: 'select', options: VOLUME_OPTIONS },
      { key: 'jointSize', label: 'Tipo de boca', control: 'select', options: JOINT_OPTIONS },
      { key: 'graduated', label: 'Graduación visible', control: 'toggle' },
      { key: 'liquidLevel', label: 'Nivel de líquido', control: 'range', min: 0, max: 85, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color de líquido', control: 'color' },
      { key: 'substanceName', label: 'Sustancia', control: 'text' },
    ],
    getSize: (p) => {
      const f = volFactor(p.volumeMl);
      return { width: Math.round(104 * f), height: Math.round(134 * f) };
    },
    getPorts: (p) => {
      const f = volFactor(p.volumeMl);
      const w = Math.round(104 * f);
      const joint = (p.jointSize ?? 'liso') as JointSize;
      return [
        {
          id: 'top',
          label: 'Boca superior',
          x: w / 2,
          y: 12 * f,
          angle: 270,
          kind: 'ground-joint-female',
          role: 'liquid',
          jointSize: joint,
        },
        {
          id: 'clamp',
          label: 'Cuello (pinza)',
          x: w / 2,
          y: 28 * f,
          angle: 180,
          kind: 'clamp',
        },
      ];
    },
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, uid, prefix) => {
    const f = volFactor(p.volumeMl);
    const w = Math.round(104 * f);
    const h = Math.round(134 * f);
    const cx = w / 2;
    const nw = 11 * f;
    const neckTop = 12 * f;
    const neckBot = 42 * f;
    const baseY = h - 8 * f;
    const baseHalf = 42 * f;

    const outline = `
      M ${cx - nw} ${neckTop}
      L ${cx - nw} ${neckBot}
      L ${cx - baseHalf} ${baseY - 10 * f}
      Q ${cx - baseHalf - 2} ${baseY} ${cx - baseHalf + 10 * f} ${baseY}
      L ${cx + baseHalf - 10 * f} ${baseY}
      Q ${cx + baseHalf + 2} ${baseY} ${cx + baseHalf} ${baseY - 10 * f}
      L ${cx + nw} ${neckBot}
      L ${cx + nw} ${neckTop}
      Z
    `;

    return (
      <g>
        <ClippedLiquid
          clipId={`erl-liq-${uid}`}
          clipPathD={outline}
          yTop={neckBot + 4}
          yBottom={baseY - 1}
          level={p.liquidLevel ?? 0}
          color={p.liquidColor ?? '#ec4899'}
          width={w}
        />
        <path
          d={outline}
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.85}
          strokeLinejoin="round"
        />
        {/* Specular highlight */}
        <line
          x1={cx - nw - 6 * f}
          y1={neckBot + 16 * f}
          x2={cx - baseHalf + 12 * f}
          y2={baseY - 12 * f}
          stroke="#ffffff"
          strokeWidth={3}
          strokeLinecap="round"
          strokeOpacity={0.72}
        />
        {p.graduated !== false && (
          <GraduationMarks x={cx + 10 * f} yTop={neckBot + 24 * f} yBottom={baseY - 12 * f} ticks={6} />
        )}
        <GroundJoint
          cx={cx}
          y={neckTop}
          topWidth={nw * 2}
          height={14 * f}
          direction="female-up"
          jointSize={(p.jointSize ?? 'liso') as JointSize}
          prefix={prefix}
        />
        <text
          x={cx - 4 * f}
          y={baseY - 14 * f}
          textAnchor="middle"
          fontSize={Math.max(8.5, 9.5 * f)}
          fontWeight={600}
          fill="#334155"
          fillOpacity={0.8}
        >
          {p.volumeMl ?? 250} mL
        </text>
      </g>
    );
  },
};

// 3. Vaso de precipitados (Beaker)
const beaker: EquipmentRendererEntry = {
  def: {
    type: 'beaker',
    name: 'Vaso de precipitados',
    shortName: 'Vaso de precipitados',
    category: 'glassware',
    tags: ['vaso', 'beaker', 'precipitados', 'vidrio', 'mezcla'],
    description: 'Vaso cilíndrico con pico vertedor y escala graduada.',
    defaultParams: {
      volumeMl: 250,
      graduated: true,
      liquidLevel: 55,
      liquidColor: '#0ea5e9',
      substanceName: '',
    },
    paramSchema: [
      {
        key: 'volumeMl',
        label: 'Capacidad',
        control: 'select',
        options: [...VOLUME_OPTIONS, { value: 2000, label: '2000 mL' }],
      },
      { key: 'graduated', label: 'Graduación', control: 'toggle' },
      { key: 'liquidLevel', label: 'Nivel de líquido', control: 'range', min: 0, max: 90, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color de líquido', control: 'color' },
      { key: 'substanceName', label: 'Sustancia', control: 'text' },
    ],
    getSize: (p) => {
      const f = volFactor(p.volumeMl);
      return { width: Math.round(92 * f), height: Math.round(108 * f) };
    },
    getPorts: (p) => {
      const f = volFactor(p.volumeMl);
      const w = Math.round(92 * f);
      return [
        {
          id: 'top',
          label: 'Boca superior',
          x: w / 2,
          y: 12 * f,
          angle: 270,
          kind: 'ground-joint-female',
          role: 'liquid',
          jointSize: 'liso',
        },
        {
          id: 'probe',
          label: 'Inserción sonda/agitador',
          x: w * 0.65,
          y: 14 * f,
          angle: 270,
          kind: 'probe',
          role: 'probe',
        },
      ];
    },
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, uid, prefix) => {
    const f = volFactor(p.volumeMl);
    const w = Math.round(92 * f);
    const h = Math.round(108 * f);
    const left = 14 * f;
    const right = w - 12 * f;
    const top = 14 * f;
    const bot = h - 8 * f;
    const r = 8 * f;

    const outline = `
      M ${left - 6 * f} ${top}
      Q ${left - 1} ${top + 4 * f} ${left} ${top + 10 * f}
      L ${left} ${bot - r}
      Q ${left} ${bot} ${left + r} ${bot}
      L ${right - r} ${bot}
      Q ${right} ${bot} ${right} ${bot - r}
      L ${right} ${top + 4 * f}
      Q ${right + 2} ${top} ${right + 4 * f} ${top}
      Z
    `;

    return (
      <g>
        <ClippedLiquid
          clipId={`bkr-liq-${uid}`}
          clipPathD={outline}
          yTop={top + 8 * f}
          yBottom={bot - 1}
          level={p.liquidLevel ?? 0}
          color={p.liquidColor ?? '#0ea5e9'}
          width={w}
        />
        <path
          d={outline}
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.85}
          strokeLinejoin="round"
        />
        <line
          x1={left + 7 * f}
          y1={top + 14 * f}
          x2={left + 7 * f}
          y2={bot - 12 * f}
          stroke="#ffffff"
          strokeWidth={3.2}
          strokeLinecap="round"
          strokeOpacity={0.72}
        />
        {p.graduated !== false && (
          <GraduationMarks x={right - 14 * f} yTop={top + 20 * f} yBottom={bot - 12 * f} ticks={6} />
        )}
        <text
          x={(left + right) / 2 - 4 * f}
          y={bot - 12 * f}
          textAnchor="middle"
          fontSize={Math.max(8.5, 9.5 * f)}
          fontWeight={600}
          fill="#334155"
          fillOpacity={0.8}
        >
          {p.volumeMl ?? 250} mL
        </text>
      </g>
    );
  },
};

// 4. Probeta graduada
const graduatedCylinder: EquipmentRendererEntry = {
  def: {
    type: 'graduated-cylinder',
    name: 'Probeta graduada',
    shortName: 'Probeta',
    category: 'glassware',
    tags: ['probeta', 'volumen', 'medicion', 'graduada', 'vidrio'],
    description: 'Cilindro volumétrico graduado sobre base hexagonal estable.',
    defaultParams: {
      volumeMl: 100,
      graduated: true,
      liquidLevel: 62,
      liquidColor: '#22c55e',
    },
    paramSchema: [
      {
        key: 'volumeMl',
        label: 'Capacidad',
        control: 'select',
        options: [
          { value: 25, label: '25 mL' },
          { value: 50, label: '50 mL' },
          { value: 100, label: '100 mL' },
          { value: 250, label: '250 mL' },
          { value: 500, label: '500 mL' },
        ],
      },
      { key: 'graduated', label: 'Graduación', control: 'toggle' },
      { key: 'liquidLevel', label: 'Nivel de líquido', control: 'range', min: 0, max: 95, step: 2, unit: '%' },
      { key: 'liquidColor', label: 'Color de líquido', control: 'color' },
    ],
    getSize: (p) => {
      const f = volFactor(p.volumeMl);
      return { width: Math.round(64 * f), height: Math.round(168 * f) };
    },
    getPorts: (p) => {
      const f = volFactor(p.volumeMl);
      return [
        {
          id: 'top',
          label: 'Boca superior',
          x: Math.round(32 * f),
          y: 12 * f,
          angle: 270,
          kind: 'ground-joint-female',
          role: 'liquid',
          jointSize: 'liso',
        },
      ];
    },
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, uid, prefix) => {
    const f = volFactor(p.volumeMl);
    const w = Math.round(64 * f);
    const h = Math.round(168 * f);
    const cx = w / 2;
    const hw = 12 * f;
    const top = 14 * f;
    const bot = h - 14 * f;

    const cylPath = `M ${cx - hw - 3} ${top} L ${cx - hw} ${top + 6} L ${cx - hw} ${bot} L ${cx + hw} ${bot} L ${cx + hw} ${top + 4} L ${cx + hw + 2} ${top} Z`;
    return (
      <g>
        <ClippedLiquid
          clipId={`cyl-liq-${uid}`}
          clipPathD={cylPath}
          yTop={top + 10}
          yBottom={bot - 1}
          level={p.liquidLevel ?? 0}
          color={p.liquidColor ?? '#22c55e'}
          width={w}
        />
        <path
          d={cylPath}
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.7}
          strokeLinejoin="round"
        />
        {/* Base */}
        <path
          d={`M ${cx - hw - 12 * f} ${h - 5 * f} L ${cx - hw - 6 * f} ${bot} L ${cx + hw + 6 * f} ${bot} L ${cx + hw + 12 * f} ${h - 5 * f} Z`}
          fill="#e2e8f0"
          stroke={GLASS_STROKE}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        {p.graduated !== false && (
          <GraduationMarks x={cx - hw + 3} yTop={top + 18 * f} yBottom={bot - 10 * f} ticks={10} />
        )}
        <line
          x1={cx + hw - 4.5}
          y1={top + 12}
          x2={cx + hw - 4.5}
          y2={bot - 10}
          stroke="#ffffff"
          strokeWidth={2.4}
          strokeOpacity={0.7}
        />
      </g>
    );
  },
};

// 5. Bureta
const burette: EquipmentRendererEntry = {
  def: {
    type: 'burette',
    name: 'Bureta graduada',
    shortName: 'Bureta',
    category: 'glassware',
    tags: ['bureta', 'titulacion', 'valoracion', 'volumetria', 'llave'],
    description: 'Bureta de precisión con llave de teflón/vidrio regulable y gota de titulación.',
    defaultParams: {
      volumeMl: 50,
      liquidLevel: 72,
      liquidColor: '#0284c7',
      valveOpen: 100,
      showDrop: true,
    },
    paramSchema: [
      {
        key: 'volumeMl',
        label: 'Capacidad',
        control: 'select',
        options: [
          { value: 25, label: '25 mL' },
          { value: 50, label: '50 mL' },
        ],
      },
      { key: 'liquidLevel', label: 'Nivel de titulante', control: 'range', min: 0, max: 95, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color', control: 'color' },
      {
        key: 'valveOpen',
        label: 'Llave de paso',
        control: 'select',
        options: [
          { value: 100, label: 'Abierta' },
          { value: 50, label: 'Goteo lento' },
          { value: 0, label: 'Cerrada' },
        ],
      },
      { key: 'showDrop', label: 'Mostrar gota', control: 'toggle' },
    ],
    getSize: () => ({ width: 48, height: 220 }),
    getPorts: () => [
      { id: 'top', label: 'Carga superior', x: 24, y: 10, angle: 270, kind: 'ground-joint-female', role: 'liquid', jointSize: 'liso' },
      { id: 'tip', label: 'Punta de descarga', x: 24, y: 208, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: 'liso' },
      { id: 'clamp', label: 'Sujeción (pinza)', x: 24, y: 95, angle: 180, kind: 'clamp' },
    ],
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, uid, prefix) => {
    const cx = 24;
    const isOpen = (p.valveOpen ?? 100) > 0;
    const tubePath = `M 16 10 L 18 14 L 18 166 L 22 184 L 22 206 L 26 206 L 26 184 L 30 166 L 30 14 L 32 10 Z`;
    return (
      <g>
        <ClippedLiquid
          clipId={`bur-liq-${uid}`}
          clipPathD={tubePath}
          yTop={18}
          yBottom={168}
          level={p.liquidLevel ?? 0}
          color={p.liquidColor ?? '#0284c7'}
          width={48}
        />
        <path d={tubePath} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.6} strokeLinejoin="round" />
        <GraduationMarks x={19} yTop={24} yBottom={156} ticks={12} />
        {/* Stopcock (llave de PTFE) */}
        <rect x={14} y={170} width={20} height={8} rx={3} fill="#f8fafc" stroke={GLASS_STROKE} strokeWidth={1.4} />
        {isOpen ? (
          <rect x={33} y={166} width={5} height={16} rx={2} fill="#0284c7" stroke={GLASS_STROKE} strokeWidth={1.2} />
        ) : (
          <rect x={31} y={171.5} width={14} height={5} rx={2} fill="#ef4444" stroke={GLASS_STROKE} strokeWidth={1.2} />
        )}
        {/* Falling drop */}
        {isOpen && p.showDrop !== false && (p.liquidLevel ?? 0) > 0 && (
          <path
            d={`M ${cx} 209 C ${cx - 3.5} 214 ${cx - 3} 218 ${cx} 218 C ${cx + 3} 218 ${cx + 3.5} 214 ${cx} 209 Z`}
            fill={p.liquidColor ?? '#0284c7'}
            fillOpacity={0.85}
          />
        )}
      </g>
    );
  },
};

// 6. Matraz Kitasato (filtración al vacío)
const kitasato: EquipmentRendererEntry = {
  def: {
    type: 'kitasato',
    name: 'Matraz Kitasato',
    shortName: 'Kitasato',
    category: 'glassware',
    tags: ['kitasato', 'filtracion', 'vacio', 'buchner', 'matraz'],
    description: 'Matraz de paredes gruesas con oliva lateral para filtración al vacío.',
    defaultParams: {
      volumeMl: 500,
      liquidLevel: 30,
      liquidColor: '#38bdf8',
      graduated: true,
    },
    paramSchema: [
      { key: 'volumeMl', label: 'Capacidad', control: 'select', options: VOLUME_OPTIONS },
      { key: 'liquidLevel', label: 'Nivel de filtrado', control: 'range', min: 0, max: 75, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color de filtrado', control: 'color' },
      { key: 'graduated', label: 'Graduación', control: 'toggle' },
    ],
    getSize: (p) => {
      const f = volFactor(p.volumeMl);
      return { width: Math.round(126 * f), height: Math.round(140 * f) };
    },
    getPorts: (p) => {
      const f = volFactor(p.volumeMl);
      const cx = Math.round(54 * f);
      return [
        { id: 'top', label: 'Boca superior (embudo)', x: cx, y: 12 * f, angle: 270, kind: 'ground-joint-female', role: 'liquid', jointSize: '24/40' },
        { id: 'vacuum', label: 'Oliva lateral (vacío)', x: Math.round(cx + 34 * f), y: Math.round(36 * f), angle: 0, kind: 'hose-barb', role: 'vacuum' },
        { id: 'clamp', label: 'Sujeción (pinza)', x: cx, y: 32 * f, angle: 180, kind: 'clamp' },
      ];
    },
    meta: { isVessel: true },
  },
  render: (p, uid, prefix) => {
    const f = volFactor(p.volumeMl);
    const w = Math.round(126 * f);
    const h = Math.round(140 * f);
    const cx = Math.round(54 * f);
    const nw = 13 * f;
    const top = 12 * f;
    const neckBot = 48 * f;
    const baseY = h - 8 * f;
    const baseHalf = 42 * f;

    const outline = `
      M ${cx - nw} ${top}
      L ${cx - nw} ${neckBot}
      L ${cx - baseHalf} ${baseY - 10 * f}
      Q ${cx - baseHalf - 2} ${baseY} ${cx - baseHalf + 10 * f} ${baseY}
      L ${cx + baseHalf - 10 * f} ${baseY}
      Q ${cx + baseHalf + 2} ${baseY} ${cx + baseHalf} ${baseY - 10 * f}
      L ${cx + nw} ${neckBot}
      L ${cx + nw} ${top}
      Z
    `;

    return (
      <g>
        <HoseBarb x={cx + nw} y={36 * f} angle={0} length={21 * f} />
        <ClippedLiquid
          clipId={`kit-liq-${uid}`}
          clipPathD={outline}
          yTop={neckBot + 6}
          yBottom={baseY - 1}
          level={p.liquidLevel ?? 0}
          color={p.liquidColor ?? '#38bdf8'}
          width={w}
        />
        <path d={outline} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={2.1} strokeLinejoin="round" />
        {/* Rubber collar / rim */}
        <rect
          x={cx - nw - 3}
          y={top - 2}
          width={(nw + 3) * 2}
          height={6}
          rx={2.5}
          fill={`url(#${prefix}-rubber)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.2}
        />
        {p.graduated !== false && (
          <GraduationMarks x={cx + 10 * f} yTop={neckBot + 24 * f} yBottom={baseY - 12 * f} ticks={5} />
        )}
        <text x={cx - 4 * f} y={baseY - 14 * f} textAnchor="middle" fontSize={9 * f} fontWeight={600} fill="#334155">
          {p.volumeMl ?? 500} mL
        </text>
      </g>
    );
  },
};

// 7. Embudo (simple, Büchner, decantación)
const funnel: EquipmentRendererEntry = {
  def: {
    type: 'funnel',
    name: 'Embudo (Simple / Büchner / Decantación)',
    shortName: 'Embudo',
    category: 'glassware',
    tags: ['embudo', 'buchner', 'decantacion', 'extraccion', 'filtracion', 'separacion'],
    description: 'Embudo configurable entre cónico de vidrio, Büchner de porcelana o embudo de decantación bifásico.',
    defaultParams: {
      variant: 'buchner',
      jointSize: '24/40',
      liquidLevel: 35,
      liquidColor: '#0284c7',
      liquidLevel2: 30,
      liquidColor2: '#facc15',
      valveOpen: 0,
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Presentación',
        control: 'select',
        options: [
          { value: 'simple', label: 'Embudo cónico simple' },
          { value: 'buchner', label: 'Embudo Büchner (porcelana)' },
          { value: 'hirsch', label: 'Embudo Hirsch (microfiltración)' },
          { value: 'separatory', label: 'Embudo de decantación (Squibb)' },
        ],
      },
      {
        key: 'liquidLevel',
        label: 'Fase inferior / líquido',
        control: 'range',
        min: 0,
        max: 80,
        step: 5,
        unit: '%',
        showWhen: (p) => p.variant === 'separatory',
      },
      {
        key: 'liquidColor',
        label: 'Color fase inferior',
        control: 'color',
        showWhen: (p) => p.variant === 'separatory',
      },
      {
        key: 'liquidLevel2',
        label: 'Fase orgánica superior',
        control: 'range',
        min: 0,
        max: 60,
        step: 5,
        unit: '%',
        showWhen: (p) => p.variant === 'separatory',
      },
      {
        key: 'liquidColor2',
        label: 'Color fase superior',
        control: 'color',
        showWhen: (p) => p.variant === 'separatory',
      },
      {
        key: 'valveOpen',
        label: 'Llave inferior',
        control: 'select',
        options: [
          { value: 0, label: 'Cerrada' },
          { value: 100, label: 'Abierta' },
        ],
        showWhen: (p) => p.variant === 'separatory',
      },
    ],
    getSize: (p) => {
      if (p.variant === 'separatory') return { width: 88, height: 176 };
      if (p.variant === 'buchner') return { width: 84, height: 96 };
      if (p.variant === 'hirsch') return { width: 72, height: 92 };
      return { width: 78, height: 100 };
    },
    getPorts: (p) => {
      if (p.variant === 'separatory') {
        return [
          { id: 'top', label: 'Boca superior', x: 44, y: 12, angle: 270, kind: 'ground-joint-female', role: 'liquid', jointSize: '24/40' },
          { id: 'bottom', label: 'Vástago salida', x: 44, y: 170, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: 'liso' },
          { id: 'clamp', label: 'Aro de sujeción', x: 44, y: 74, angle: 180, kind: 'clamp' },
        ];
      }
      if (p.variant === 'buchner') {
        return [
          { id: 'top', label: 'Carga superior', x: 42, y: 10, angle: 270, kind: 'ground-joint-female', role: 'liquid', jointSize: 'liso' },
          { id: 'bottom', label: 'Acople a Kitasato', x: 42, y: 88, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: '24/40' },
        ];
      }
      if (p.variant === 'hirsch') {
        return [
          { id: 'top', label: 'Carga microescala', x: 36, y: 10, angle: 270, kind: 'ground-joint-female', role: 'liquid', jointSize: 'liso' },
          { id: 'bottom', label: 'Acople a Kitasato', x: 36, y: 84, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: '14/20' },
        ];
      }
      return [
        { id: 'top', label: 'Boca superior', x: 39, y: 10, angle: 270, kind: 'ground-joint-female', role: 'liquid', jointSize: 'liso' },
        { id: 'bottom', label: 'Vástago', x: 39, y: 94, angle: 90, kind: 'ground-joint-male', role: 'liquid', jointSize: 'liso' },
      ];
    },
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, uid, prefix) => {
    if (p.variant === 'hirsch') {
      return (
        <g>
          <path
            d="M 10 10 L 62 10 L 42 54 L 42 84 L 30 84 L 30 54 Z"
            fill={`url(#${prefix}-ceramic)`}
            stroke={GLASS_STROKE}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <line x1={25} y1={36} x2={47} y2={36} stroke="#94a3b8" strokeWidth={1.6} strokeDasharray="2 2" />
          <polygon points="27,56 45,56 42,68 30,68" fill={`url(#${prefix}-rubber)`} stroke={GLASS_STROKE} strokeWidth={1.1} />
        </g>
      );
    }

    if (p.variant === 'buchner') {
      return (
        <g>
          {/* Porcelain cylinder + funnel cone + stem */}
          <path
            d="M 12 10 L 72 10 L 72 44 L 48 64 L 48 88 L 36 88 L 36 64 L 12 44 Z"
            fill={`url(#${prefix}-ceramic)`}
            stroke={GLASS_STROKE}
            strokeWidth={1.85}
            strokeLinejoin="round"
          />
          {/* Filter paper & perforated plate */}
          <line x1={15} y1={42} x2={69} y2={42} stroke="#94a3b8" strokeWidth={1.4} strokeDasharray="3 3" />
          <rect x={16} y={37} width={52} height={4} rx={1} fill="#fef3c7" stroke="#d97706" strokeWidth={0.8} />
          {/* Rubber adapter cone */}
          <polygon
            points="31,66 53,66 49,78 35,78"
            fill={`url(#${prefix}-rubber)`}
            stroke={GLASS_STROKE}
            strokeWidth={1.2}
          />
        </g>
      );
    }

    if (p.variant === 'separatory') {
      const pearPath = `
        M 35 12 L 53 12 L 53 26
        C 74 36, 76 74, 62 96
        L 48 124 L 48 170 L 40 170 L 40 124
        L 26 96
        C 12 74, 14 36, 35 26
        Z
      `;
      const isOpen = (p.valveOpen ?? 0) > 0;
      return (
        <g>
          <ClippedLiquid
            clipId={`sep-liq-${uid}`}
            clipPathD={pearPath}
            yTop={30}
            yBottom={124}
            level={p.liquidLevel ?? 35}
            color={p.liquidColor ?? '#0284c7'}
            level2={p.liquidLevel2 ?? 30}
            color2={p.liquidColor2 ?? '#facc15'}
            width={88}
          />
          <path d={pearPath} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.85} strokeLinejoin="round" />
          <GroundJoint cx={44} y={12} topWidth={18} height={11} direction="female-up" jointSize="24/40" prefix={prefix} />
          {/* Stopcock */}
          <rect x={33} y={134} width={22} height={8} rx={3} fill="#f8fafc" stroke={GLASS_STROKE} strokeWidth={1.4} />
          {isOpen ? (
            <rect x={54} y={130} width={5} height={16} rx={2} fill="#0284c7" stroke={GLASS_STROKE} strokeWidth={1.2} />
          ) : (
            <rect x={52} y={135.5} width={14} height={5} rx={2} fill="#ef4444" stroke={GLASS_STROKE} strokeWidth={1.2} />
          )}
        </g>
      );
    }

    // Simple glass funnel
    return (
      <g>
        <path
          d="M 8 10 L 70 10 L 44 54 L 44 94 L 34 94 L 34 54 Z"
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        {/* Filter paper cone peek */}
        <path d="M 14 14 L 39 50 L 64 14" fill="none" stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="3 2" />
      </g>
    );
  },
};

// 8. Tubo de ensayo
const testTube: EquipmentRendererEntry = {
  def: {
    type: 'test-tube',
    name: 'Tubo de ensayo',
    shortName: 'Tubo de ensayo',
    category: 'glassware',
    tags: ['tubo', 'ensayo', 'muestra', 'vial', 'vidrio'],
    description: 'Tubo cilíndrico de fondo redondo para muestras y ensayos cualitativos.',
    defaultParams: { liquidLevel: 45, liquidColor: '#a855f7' },
    paramSchema: [
      { key: 'liquidLevel', label: 'Nivel de líquido', control: 'range', min: 0, max: 90, step: 5, unit: '%' },
      { key: 'liquidColor', label: 'Color', control: 'color' },
    ],
    getSize: () => ({ width: 34, height: 112 }),
    getPorts: () => [
      { id: 'top', label: 'Boca superior', x: 17, y: 10, angle: 270, kind: 'ground-joint-female', role: 'liquid', jointSize: 'liso' },
      { id: 'clamp', label: 'Sujeción', x: 17, y: 36, angle: 180, kind: 'clamp' },
    ],
    meta: { isVessel: true, isOpenTop: true },
  },
  render: (p, uid, prefix) => {
    const tubeD = 'M 7 10 L 9 12 L 9 94 A 8 8 0 0 0 25 94 L 25 12 L 27 10 Z';
    return (
      <g>
        <ClippedLiquid clipId={`tt-liq-${uid}`} clipPathD={tubeD} yTop={16} yBottom={102} level={p.liquidLevel ?? 0} color={p.liquidColor ?? '#a855f7'} width={34} />
        <path d={tubeD} fill={`url(#${prefix}-glass)`} stroke={GLASS_STROKE} strokeWidth={1.7} strokeLinejoin="round" />
      </g>
    );
  },
};

// 9. Tapón (esmerilado / goma / septum)
const stopper: EquipmentRendererEntry = {
  def: {
    type: 'stopper',
    name: 'Tapón (Esmerilado / Goma / Septum)',
    shortName: 'Tapón',
    category: 'glassware',
    tags: ['tapon', 'septum', 'cierre', 'esmerilado', 'goma'],
    description: 'Cierre para bocas esmeriladas o lisas; evita fugas de vapor en bocas secundarias.',
    defaultParams: {
      variant: 'glass',
      jointSize: '24/40',
    },
    paramSchema: [
      {
        key: 'variant',
        label: 'Material',
        control: 'select',
        options: [
          { value: 'glass', label: 'Vidrio esmerilado' },
          { value: 'ptfe', label: 'Tapón PTFE / Teflón' },
          { value: 'rubber', label: 'Tapón de goma' },
          { value: 'septum', label: 'Septum perforable' },
        ],
      },
      { key: 'jointSize', label: 'Medida', control: 'select', options: JOINT_OPTIONS },
    ],
    getSize: () => ({ width: 36, height: 38 }),
    getPorts: (p) => [
      {
        id: 'bottom',
        label: 'Cono macho',
        x: 18,
        y: 34,
        angle: 90,
        kind: 'ground-joint-male',
        role: 'generic',
        jointSize: (p.jointSize ?? '24/40') as JointSize,
      },
    ],
    meta: { isStopper: true },
  },
  render: (p, _uid, prefix) => {
    if (p.variant === 'ptfe') {
      return (
        <g>
          <rect x={8} y={6} width={20} height={10} rx={3} fill="#ffffff" stroke={GLASS_STROKE} strokeWidth={1.4} />
          <polygon points="11,16 25,16 23,34 13,34" fill="#f8fafc" stroke={GLASS_STROKE} strokeWidth={1.5} />
          <line x1={12} y1={24} x2={24} y2={24} stroke="#0284c7" strokeWidth={1.5} />
        </g>
      );
    }
    if (p.variant === 'rubber') {
      return (
        <polygon
          points="7,10 29,10 25,34 11,34"
          fill={`url(#${prefix}-rubber)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      );
    }
    if (p.variant === 'septum') {
      return (
        <g>
          <path d="M 8 14 Q 18 6 28 14 L 26 34 L 10 34 Z" fill="#dc2626" fillOpacity={0.85} stroke={GLASS_STROKE} strokeWidth={1.5} />
          <line x1={8} y1={18} x2={28} y2={18} stroke="#7f1d1d" strokeWidth={1.2} />
        </g>
      );
    }
    return (
      <g>
        <path
          d="M 10 6 L 26 6 Q 28 12 24 17 L 12 17 Q 8 12 10 6 Z"
          fill={`url(#${prefix}-glass)`}
          stroke={GLASS_STROKE}
          strokeWidth={1.5}
        />
        <GroundJoint
          cx={18}
          y={34}
          topWidth={16}
          height={16}
          direction="male-down"
          jointSize={(p.jointSize ?? '24/40') as JointSize}
          prefix={prefix}
        />
      </g>
    );
  },
};

export const GLASSWARE_ENTRIES: EquipmentRendererEntry[] = [
  roundFlask,
  erlenmeyer,
  beaker,
  graduatedCylinder,
  burette,
  kitasato,
  funnel,
  testTube,
  stopper,
];
