import type {
  Annotation,
  Connection,
  EquipmentNode,
  EquipmentParams,
  FluidType,
  RouteStyle,
  TemplateDef,
} from '../types/scene';

function n(
  id: string,
  type: string,
  x: number,
  y: number,
  params: EquipmentParams = {},
  label = '',
  opts: Partial<EquipmentNode> = {},
): EquipmentNode {
  return {
    id,
    type,
    x,
    y,
    rotation: opts.rotation ?? 0,
    flipX: opts.flipX ?? false,
    scale: opts.scale ?? 1,
    zIndex: opts.zIndex ?? 2,
    label,
    showLabel: opts.showLabel ?? Boolean(label),
    params,
  };
}

function c(
  id: string,
  fromNodeId: string,
  fromPortId: string,
  toNodeId: string,
  toPortId: string,
  fluid: FluidType = 'process',
  routeStyle: RouteStyle = 'orthogonal',
  label?: string,
  kind: 'hose' | 'pipe' = routeStyle === 'orthogonal' ? 'pipe' : 'hose',
): Connection {
  return {
    id,
    fromNodeId,
    fromPortId,
    toNodeId,
    toPortId,
    kind,
    fluid,
    routeStyle,
    flowDirection: 'forward',
    strokeWidth: 3,
    label,
    animated: true,
  };
}

function zone(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  color = '#0284c7',
): Annotation {
  return {
    id,
    kind: 'zone',
    x,
    y,
    width,
    height,
    text,
    strokeColor: color,
    fillColor: color === '#7c3aed' ? 'rgba(139,92,246,0.06)' : color === '#16a34a' ? 'rgba(34,197,94,0.06)' : 'rgba(14,165,233,0.05)',
    fontSize: 11,
    dashed: true,
    zIndex: 0,
  };
}

export const EXTRA_TEMPLATES: TemplateDef[] = [
  // ========== TIPOS DE DESTILACIÓN (6 NUEVAS) ==========
  {
    id: 'steam-distillation',
    name: 'Destilación por arrastre de vapor',
    category: 'destilacion',
    badge: 'Arrastre vapor',
    description:
      'Generador de vapor con tubo de seguridad alimentando balón de 2 bocas con material vegetal, cabezal, refrigerante Liebig y colector.',
    scene: {
      nodes: [
        n('sd_h1', 'heater', 48, 384, { variant: 'bunsen', isOn: true, heatLevel: 70 }, 'Calentamiento vapor', { zIndex: 1 }),
        n('sd_gen', 'steam-generator', 24, 240, { liquidLevel: 60, liquidColor: '#38bdf8' }, 'Generador de vapor', { zIndex: 2 }),
        n('sd_h2', 'heater', 223, 382, { variant: 'mantle', isOn: true, heatLevel: 55, temperatureC: 100 }, 'Manta auxiliar', { zIndex: 1 }),
        n('sd_fl', 'round-flask', 230, 290, { volumeMl: 250, necks: 2, jointSize: '24/40', liquidLevel: 45, liquidColor: '#22c55e', substanceName: 'Hojas / Aceite' }, 'Balón muestra vegetal', { zIndex: 3 }),
        n('sd_hd', 'adapter', 258, 214, { variant: 'distillation-head', jointSize: '24/40' }, '', { zIndex: 4 }),
        n('sd_th', 'thermometer', 273, 112, { variant: 'alcohol', temperatureC: 99 }, '99 °C', { zIndex: 5 }),
        n('sd_cd', 'condenser', 389, 216, { variant: 'liebig', jointSize: '24/40', heightScale: 1 }, 'Liebig', { rotation: 300, zIndex: 6 }),
        n('sd_tk', 'adapter', 494, 350, { variant: 'vacuum-takeoff', jointSize: '24/40' }, '', { zIndex: 7 }),
        n('sd_rc', 'erlenmeyer', 496, 426, { volumeMl: 250, jointSize: '24/40', liquidLevel: 35, liquidColor: '#facc15' }, 'Hidrolato + Aceite', { zIndex: 8 }),
        n('sd_wt', 'water-source', 596, 266, { isOn: true }, 'Agua fría', { zIndex: 9 }),
        n('sd_dr', 'beaker', 410, 92, { volumeMl: 100, graduated: false, liquidLevel: 30, liquidColor: '#fb923c' }, 'Desagüe', { scale: 0.78, zIndex: 9 }),
      ],
      connections: [
        c('sd_c0', 'sd_gen', 'steam-out', 'sd_fl', 'side-left', 'vapor', 'bezier', 'Vapor H₂O'),
        c('sd_c1', 'sd_wt', 'out', 'sd_cd', 'coolant-lower', 'water-cold', 'bezier'),
        c('sd_c2', 'sd_cd', 'coolant-upper', 'sd_dr', 'top', 'water-hot', 'bezier'),
      ],
      annotations: [],
    },
  },
  {
    id: 'vacuum-distillation',
    name: 'Destilación al vacío (presión reducida)',
    category: 'destilacion',
    badge: 'Vacío',
    description:
      'Destilación para compuestos termolábiles con cabezal Claisen, refrigerante Liebig, alargadera de vacío, trampa fría Dewar y bomba.',
    scene: {
      nodes: [
        n('vd_h', 'heater', 153, 382, { variant: 'bath', isOn: true, temperatureC: 95, liquidColor: '#fbbf24' }, 'Baño de aceite', { zIndex: 1 }),
        n('vd_fl', 'round-flask', 160, 290, { volumeMl: 250, necks: 1, jointSize: '24/40', liquidLevel: 50, liquidColor: '#a855f7' }, 'Muestra termolábil', { zIndex: 2 }),
        n('vd_hd', 'adapter', 188, 214, { variant: 'distillation-head', jointSize: '24/40' }, 'Cabezal', { zIndex: 3 }),
        n('vd_th', 'thermometer', 187, 112, { variant: 'digital', temperatureC: 62 }, '62 °C', { zIndex: 4 }),
        n('vd_cd', 'condenser', 319, 216, { variant: 'liebig', jointSize: '24/40', heightScale: 1 }, 'Liebig', { rotation: 300, zIndex: 5 }),
        n('vd_tk', 'adapter', 424, 350, { variant: 'vacuum-takeoff', jointSize: '24/40' }, 'Toma vacío', { zIndex: 6 }),
        n('vd_rc', 'round-flask', 422, 426, { volumeMl: 250, necks: 1, jointSize: '24/40', liquidLevel: 30, liquidColor: '#c084fc' }, 'Destilado puro', { zIndex: 7 }),
        n('vd_tr', 'cold-trap', 580, 310, { variant: 'ln2', liquidLevel: 30, liquidColor: '#bae6fd' }, 'Trampa fría N₂', { zIndex: 7 }),
        n('vd_vp', 'vacuum-pump', 744, 344, { isOn: true, pressureBar: 0.05 }, 'Bomba de vacío', { zIndex: 8 }),
        n('vd_wt', 'water-source', 494, 218, { isOn: true }, 'Agua fría', { zIndex: 8 }),
      ],
      connections: [
        c('vd_c1', 'vd_tk', 'vacuum', 'vd_tr', 'in', 'vacuum', 'bezier', 'Vacío'),
        c('vd_c2', 'vd_tr', 'out', 'vd_vp', 'inlet', 'vacuum', 'bezier'),
        c('vd_c3', 'vd_wt', 'out', 'vd_cd', 'coolant-lower', 'water-cold', 'bezier'),
      ],
      annotations: [],
    },
  },
  {
    id: 'short-path-distillation',
    name: 'Destilación de camino corto (molecular)',
    category: 'destilacion',
    badge: 'Camino corto',
    description:
      'Cabezal integrado de camino corto bajo alto vacío con trampa criogénica para compuestos de muy alto punto de ebullición.',
    scene: {
      nodes: [
        n('sp_h', 'heater', 173, 392, { variant: 'mantle', isOn: true, temperatureC: 165 }, 'Manta alta temp.', { zIndex: 1 }),
        n('sp_fl', 'round-flask', 180, 300, { volumeMl: 250, necks: 1, jointSize: '24/40', liquidLevel: 45, liquidColor: '#f59e0b' }, 'Extracto crudo', { zIndex: 2 }),
        n('sp_hd', 'short-path-head', 206, 190, { jointSize: '24/40' }, 'Cabezal camino corto', { zIndex: 3 }),
        n('sp_th', 'thermometer', 207, 88, { variant: 'digital', temperatureC: 142 }, '', { zIndex: 4 }),
        n('sp_rc', 'round-flask', 268, 316, { volumeMl: 250, necks: 1, jointSize: '24/40', liquidLevel: 25, liquidColor: '#fde047' }, 'Fracción pura', { zIndex: 4 }),
        n('sp_tr', 'cold-trap', 432, 260, { variant: 'dry-ice', liquidLevel: 25, liquidColor: '#bae6fd' }, 'Trampa -78 °C', { zIndex: 5 }),
        n('sp_vp', 'vacuum-pump', 596, 290, { isOn: true, pressureBar: 0.01 }, 'Alto vacío', { zIndex: 6 }),
        n('sp_wt', 'water-source', 430, 146, { isOn: true }, 'Agua fría', { zIndex: 6 }),
      ],
      connections: [
        c('sp_c1', 'sp_hd', 'vacuum', 'sp_tr', 'in', 'vacuum', 'bezier'),
        c('sp_c2', 'sp_tr', 'out', 'sp_vp', 'inlet', 'vacuum', 'bezier'),
        c('sp_c3', 'sp_wt', 'out', 'sp_hd', 'coolant-lower', 'water-cold', 'bezier'),
      ],
      annotations: [],
    },
  },
  {
    id: 'clevenger-hydrodistillation',
    name: 'Hidrodestilación de aceites esenciales (Clevenger)',
    category: 'destilacion',
    badge: 'Clevenger',
    description:
      'Extracción y cuantificación directa de aceites esenciales con aparato Clevenger, retorno de agua y refrigerante Allihn.',
    scene: {
      nodes: [
        n('cl_h', 'heater', 193, 446, { variant: 'mantle', isOn: true, temperatureC: 105 }, 'Manta calefactora', { zIndex: 1 }),
        n('cl_fl', 'round-flask', 200, 354, { volumeMl: 500, necks: 1, jointSize: '24/40', liquidLevel: 55, liquidColor: '#22c55e', substanceName: 'Hierbas + H₂O' }, 'Balón 500 mL', { zIndex: 2 }),
        n('cl_cv', 'clevenger', 240, 186, { variant: 'light-oil', jointSize: '24/40', liquidLevel: 55, liquidLevel2: 24, liquidColor2: '#facc15' }, 'Aparato Clevenger', { zIndex: 3 }),
        n('cl_cd', 'condenser', 281, -8, { variant: 'allihn', jointSize: '24/40', heightScale: 1 }, 'Allihn', { zIndex: 4 }),
        n('cl_wt', 'water-source', 432, 136, { isOn: true }, 'Agua fría', { zIndex: 5 }),
        n('cl_dr', 'beaker', 440, 14, { volumeMl: 100, graduated: false, liquidLevel: 25, liquidColor: '#fb923c' }, 'Salida agua', { scale: 0.78, zIndex: 5 }),
      ],
      connections: [
        c('cl_c1', 'cl_wt', 'out', 'cl_cd', 'coolant-lower', 'water-cold', 'bezier'),
        c('cl_c2', 'cl_cd', 'coolant-upper', 'cl_dr', 'top', 'water-hot', 'bezier'),
      ],
      annotations: [],
    },
  },
  {
    id: 'extractive-distillation',
    name: 'Destilación extractiva / azeotrópica industrial',
    category: 'destilacion',
    badge: 'Azeotrópica',
    description:
      'Separación de mezclas azeotrópicas mediante columna extractiva con solvente (entrainer) y columna recuperadora de solvente.',
    scene: {
      nodes: [
        n('exd_t1', 'tank', 40, 230, { variant: 'vertical', liquidLevel: 65, liquidColor: '#38bdf8' }, 'Mezcla azeotrópica'),
        n('exd_p1', 'pump', 176, 304, { variant: 'centrifugal', isOn: true }, 'P-201'),
        n('exd_c1', 'distillation-column', 310, 160, { variant: 'trays', trays: 10, hasCondenserReboiler: true }, 'T-201 Col. Extractiva'),
        n('exd_ts', 'tank', 174, 82, { variant: 'vertical', liquidLevel: 70, liquidColor: '#eab308' }, 'Solvente (Entrainer)'),
        n('exd_hx', 'heat-exchanger', 530, 326, { variant: 'shell-tube' }, 'E-201 Intercambiador'),
        n('exd_c2', 'distillation-column', 756, 160, { variant: 'trays', trays: 8, hasCondenserReboiler: true }, 'T-202 Recuperación'),
      ],
      connections: [
        c('exd_l1', 'exd_t1', 'liquid', 'exd_p1', 'in', 'process', 'orthogonal'),
        c('exd_l2', 'exd_p1', 'out', 'exd_c1', 'feed', 'process', 'orthogonal'),
        c('exd_l3', 'exd_c1', 'bottom', 'exd_hx', 'tube-in', 'process', 'orthogonal', 'Fondo + Solv.'),
        c('exd_l4', 'exd_hx', 'tube-out', 'exd_c2', 'feed', 'water-hot', 'orthogonal'),
        c('exd_l5', 'exd_c2', 'bottom', 'exd_ts', 'feed', 'gas', 'orthogonal', 'Reciclo solvente'),
      ],
      annotations: [
        zone('exd_z1', 292, 130, 210, 310, 'DESTILACIÓN EXTRACTIVA'),
        zone('exd_z2', 738, 130, 210, 310, 'RECUPERACIÓN SOLVENTE', '#7c3aed'),
      ],
    },
  },
  {
    id: 'flash-distillation',
    name: 'Destilación Flash continua isotérmica',
    category: 'destilacion',
    badge: 'Flash L-V',
    description:
      'Alimentación bombeada, precalentamiento, expansión isoentálpica en válvula estranguladora y separación líquido-vapor en tambor Flash.',
    scene: {
      nodes: [
        n('fl_t1', 'tank', 48, 224, { variant: 'vertical', liquidLevel: 70, liquidColor: '#0ea5e9' }, 'Alimentación'),
        n('fl_p1', 'pump', 188, 294, { variant: 'centrifugal', isOn: true }, 'P-101'),
        n('fl_hx', 'heat-exchanger', 316, 270, { variant: 'shell-tube' }, 'E-101 Calentador'),
        n('fl_vl', 'valve', 524, 272, { variant: 'globe', valveOpen: 50 }, 'Válv. expansión'),
        n('fl_fl', 'tank', 648, 212, { variant: 'flash', liquidLevel: 45, liquidColor: '#0284c7' }, 'V-101 Tambor Flash'),
        n('fl_pi', 'sensor', 710, 134, { variant: 'PI', temperatureC: 2 }, 'PI-101'),
        n('fl_t2', 'tank', 806, 260, { variant: 'horizontal', liquidLevel: 50, liquidColor: '#06b6d4' }, 'Producto líquido'),
      ],
      connections: [
        c('fl_c1', 'fl_t1', 'liquid', 'fl_p1', 'in', 'process', 'orthogonal'),
        c('fl_c2', 'fl_p1', 'out', 'fl_hx', 'tube-in', 'process', 'orthogonal'),
        c('fl_c3', 'fl_hx', 'tube-out', 'fl_vl', 'left', 'water-hot', 'orthogonal', 'Alta P / T'),
        c('fl_c4', 'fl_vl', 'right', 'fl_fl', 'feed', 'vapor', 'orthogonal', 'Expansión'),
        c('fl_c5', 'fl_fl', 'liquid', 'fl_t2', 'in', 'condensate', 'orthogonal', 'Líquido Flash'),
      ],
      annotations: [],
    },
  },

  // ========== BIORREACTORES Y BIOPROCESOS (3 NUEVAS) ==========
  {
    id: 'aerobic-bioreactor',
    name: 'Biorreactor agitado aerobio (STR)',
    category: 'bioprocesos',
    badge: 'Biorreactor',
    description:
      'Sistema de cultivo celular/fermentación aerobia con aireación estéril (0,22 µm), bomba de sustrato, control T/pH y filtro de gases.',
    scene: {
      nodes: [
        n('br_air', 'gas-cylinder', 44, 290, { variant: 'O2', hasRegulator: true, pressureBar: 120 }, 'Aire / O₂'),
        n('br_f1', 'sterile-filter', 180, 356, {}, 'Filtro aire 0,22 µm'),
        n('br_fed', 'carboy', 44, 96, { volumeMl: 10000, liquidLevel: 75, liquidColor: '#f59e0b', substanceName: 'Sustrato' }, 'Medio estéril'),
        n('br_pm', 'pump', 200, 198, { variant: 'positive', isOn: true }, 'Bomba peristáltica'),
        n('br_bio', 'bioreactor', 356, 224, { variant: 'stirred', liquidLevel: 70, liquidColor: '#22c55e', temperatureC: 37, phValue: 7.0 }, 'BR-101 Biorreactor'),
        n('br_f2', 'sterile-filter', 474, 128, {}, 'Filtro venteo'),
        n('br_ph', 'sensor', 540, 232, { variant: 'pH', temperatureC: 7 }, 'pH-101'),
        n('br_har', 'tank', 540, 344, { variant: 'vertical', liquidLevel: 30, liquidColor: '#16a34a' }, 'Tanque cosecha'),
      ],
      connections: [
        c('br_c1', 'br_air', 'out', 'br_f1', 'in', 'gas', 'orthogonal', 'Aire'),
        c('br_c2', 'br_f1', 'out', 'br_bio', 'gas-in', 'gas', 'orthogonal', 'Sparger'),
        c('br_c3', 'br_fed', 'spigot', 'br_pm', 'in', 'process', 'orthogonal'),
        c('br_c4', 'br_pm', 'out', 'br_bio', 'feed', 'process', 'orthogonal', 'Feed'),
        c('br_c5', 'br_bio', 'vent', 'br_f2', 'in', 'vapor', 'orthogonal', 'Off-gas'),
        c('br_c6', 'br_bio', 'harvest', 'br_har', 'feed', 'process', 'orthogonal', 'Cosecha'),
      ],
      annotations: [
        zone('br_z1', 330, 108, 290, 396, 'ZONA ESTÉRIL DE FERMENTACIÓN', '#16a34a'),
      ],
    },
  },
  {
    id: 'airlift-fermentation',
    name: 'Fermentación Airlift con trampa de CO₂',
    category: 'bioprocesos',
    badge: 'Fermentación',
    description:
      'Biorreactor neumático Airlift con compresor de aire filtrado, lavador de CO₂ (Drechsel) y burbujeador de salida.',
    scene: {
      nodes: [
        n('al_cp', 'pump', 52, 316, { variant: 'compressor', isOn: true }, 'Soplador aire'),
        n('al_f1', 'sterile-filter', 180, 326, {}, 'Filtro 0,22 µm'),
        n('al_bio', 'bioreactor', 320, 224, { variant: 'airlift', liquidLevel: 72, liquidColor: '#84cc16', temperatureC: 30, phValue: 5.5 }, 'Biorreactor Airlift'),
        n('al_dr', 'gas-washing-bottle', 520, 178, { liquidLevel: 50, liquidColor: '#38bdf8', substanceName: 'NaOH 1M' }, 'Trampa CO₂'),
        n('al_bb', 'gas-bubbler', 674, 210, { liquidLevel: 40, liquidColor: '#fde047' }, 'Burbujeador'),
      ],
      connections: [
        c('al_c1', 'al_cp', 'out', 'al_f1', 'in', 'gas', 'orthogonal'),
        c('al_c2', 'al_f1', 'out', 'al_bio', 'gas-in', 'gas', 'orthogonal'),
        c('al_c3', 'al_bio', 'vent', 'al_dr', 'in', 'gas', 'bezier', 'CO₂ + Gases'),
        c('al_c4', 'al_dr', 'out', 'al_bb', 'in', 'gas', 'bezier'),
      ],
      annotations: [],
    },
  },
  {
    id: 'photobioreactor-microalgae',
    name: 'Fotobiorreactor tubular (Microalgas + Cosecha)',
    category: 'bioprocesos',
    badge: 'Microalgas',
    description:
      'Cultivo fotosintético alimentado con CO₂ filtrado y cosecha continua de biomasa mediante centrífuga industrial.',
    scene: {
      nodes: [
        n('pb_co2', 'gas-cylinder', 40, 260, { variant: 'CO2', hasRegulator: true, pressureBar: 60 }, 'CO₂'),
        n('pb_f1', 'sterile-filter', 176, 306, {}, 'Filtro gas'),
        n('pb_med', 'carboy', 40, 74, { volumeMl: 20000, liquidLevel: 80, liquidColor: '#38bdf8', substanceName: 'Nutrientes' }, 'Medio cultivo'),
        n('pb_pbr', 'bioreactor', 316, 224, { variant: 'photobioreactor', liquidColor: '#16a34a', temperatureC: 26 }, 'Fotobiorreactor'),
        n('pb_cnt', 'unit-op', 548, 254, { variant: 'centrifuge' }, 'Centrífuga biomasa'),
      ],
      connections: [
        c('pb_c1', 'pb_co2', 'out', 'pb_f1', 'in', 'gas', 'orthogonal'),
        c('pb_c2', 'pb_f1', 'out', 'pb_pbr', 'gas-in', 'gas', 'orthogonal'),
        c('pb_c3', 'pb_med', 'spigot', 'pb_pbr', 'feed', 'process', 'orthogonal'),
        c('pb_c4', 'pb_pbr', 'harvest', 'pb_cnt', 'in', 'process', 'orthogonal', 'Suspensión algas'),
      ],
      annotations: [],
    },
  },

  // ========== LABORATORIO CLÁSICO, SEPARACIONES Y ANALÍTICA (10 NUEVAS) ==========
  {
    id: 'liquid-liquid-extraction',
    name: 'Extracción líquido-líquido (Embudo decantación)',
    category: 'laboratorio',
    badge: 'Extracción L-L',
    description:
      'Embudo de decantación bifásico en aro metálico sobre soporte universal para separar fase orgánica y fase acuosa.',
    scene: {
      nodes: [
        n('ll_st', 'stand', 150, 128, { heightScale: 1.2 }, '', { zIndex: 1 }),
        n('ll_rg', 'clamp', 166, 240, { variant: 'ring' }, 'Aro metálico', { zIndex: 2 }),
        n('ll_sp', 'funnel', 200, 180, { variant: 'separatory', liquidLevel: 38, liquidColor: '#0284c7', liquidLevel2: 34, liquidColor2: '#facc15', valveOpen: 0 }, 'Embudo decantación', { zIndex: 3 }),
        n('ll_er', 'erlenmeyer', 192, 366, { volumeMl: 250, jointSize: 'liso', liquidLevel: 25, liquidColor: '#0284c7' }, 'Fase acuosa', { zIndex: 4 }),
        n('ll_bk', 'beaker', 350, 386, { volumeMl: 250, liquidLevel: 20, liquidColor: '#facc15' }, 'Fase orgánica', { zIndex: 4 }),
        n('ll_rb', 'reagent-bottle', 358, 224, { variant: 'amber', volumeMl: 500, liquidLevel: 70, liquidColor: '#eab308', substanceName: 'AcOEt' }, 'Solvente extracción', { zIndex: 4 }),
      ],
      connections: [],
      annotations: [],
    },
  },
  {
    id: 'flash-chromatography',
    name: 'Cromatografía en columna Flash',
    category: 'laboratorio',
    badge: 'Cromatografía',
    description:
      'Columna de sílica gel con reservorio presurizada con N₂ y gradilla colectora de fracciones coloreadas.',
    scene: {
      nodes: [
        n('fc_st', 'stand', 194, 118, { heightScale: 1.3 }, '', { zIndex: 1 }),
        n('fc_cl', 'clamp', 210, 266, { variant: 'clamp' }, '', { zIndex: 2 }),
        n('fc_n2', 'gas-cylinder', 52, 120, { variant: 'N2', hasRegulator: true, pressureBar: 120 }, 'Presión N₂'),
        n('fc_col', 'chromatography-column', 260, 148, { variant: 'reservoir', jointSize: '24/40', liquidLevel: 75, liquidColor: '#0ea5e9', liquidColor2: '#f59e0b', valveOpen: 50 }, 'Columna Sílica Flash', { zIndex: 3 }),
        n('fc_rk', 'test-tube-rack', 226, 404, { portsCount: 6, liquidColor: '#0ea5e9', liquidColor2: '#f59e0b' }, 'Fracciones colectadas', { zIndex: 4 }),
      ],
      connections: [
        c('fc_c1', 'fc_n2', 'out', 'fc_col', 'top', 'gas', 'bezier', 'N₂ suave'),
      ],
      annotations: [],
    },
  },
  {
    id: 'gravity-filtration',
    name: 'Filtración por gravedad',
    category: 'laboratorio',
    badge: 'Filtración',
    description:
      'Embudo cónico con papel de filtro sostenido en aro metálico sobre soporte universal, vaso colector y varilla guía.',
    scene: {
      nodes: [
        n('gf_st', 'stand', 164, 150, { heightScale: 1.05 }, '', { zIndex: 1 }),
        n('gf_rg', 'clamp', 180, 260, { variant: 'ring' }, '', { zIndex: 2 }),
        n('gf_fn', 'funnel', 218, 224, { variant: 'simple' }, 'Embudo + papel', { zIndex: 3 }),
        n('gf_bk', 'beaker', 211, 332, { volumeMl: 250, liquidLevel: 40, liquidColor: '#38bdf8' }, 'Filtrado', { zIndex: 4 }),
        n('gf_rd', 'lab-tools', 274, 142, { variant: 'stir-rod' }, 'Varilla guía', { rotation: 25, zIndex: 4 }),
        n('gf_wb', 'reagent-bottle', 354, 304, { variant: 'wash', volumeMl: 500, liquidLevel: 65, liquidColor: '#38bdf8', substanceName: 'H₂O dest.' }, 'Piseta lavado', { zIndex: 4 }),
      ],
      connections: [],
      annotations: [],
    },
  },
  {
    id: 'gooch-gravimetry',
    name: 'Filtración gravimétrica (Crisol Gooch + Desecador)',
    category: 'laboratorio',
    badge: 'Gravimetría',
    description:
      'Flujo analítico completo: filtración al vacío en crisol Gooch, secado en desecador con sílica y pesada en balanza analítica.',
    scene: {
      nodes: [
        n('gg_kt', 'kitasato', 72, 236, { volumeMl: 500, liquidLevel: 30, liquidColor: '#38bdf8' }, 'Kitasato'),
        n('gg_gc', 'gooch-crucible', 100, 174, { variant: 'porcelain' }, 'Crisol Gooch'),
        n('gg_vp', 'vacuum-pump', 256, 294, { isOn: true, pressureBar: 0.2 }, 'Vacío'),
        n('gg_ds', 'desiccator', 432, 236, { variant: 'vacuum', liquidColor: '#3b82f6' }, 'Desecador'),
        n('gg_bl', 'analytical-balance', 610, 244, { massGrams: 0.842, isOn: true }, 'Balanza 0,1 mg'),
      ],
      connections: [
        c('gg_c1', 'gg_kt', 'vacuum', 'gg_vp', 'inlet', 'vacuum', 'bezier'),
      ],
      annotations: [],
    },
  },
  {
    id: 'recrystallization-workflow',
    name: 'Recristalización (Caliente → Baño hielo → Büchner)',
    category: 'laboratorio',
    badge: 'Purificación',
    description:
      'Tres etapas de purificación de sólidos: disolución en solvente caliente, cristalización en baño de hielo y filtración al vacío.',
    scene: {
      nodes: [
        n('rc_h1', 'heater', 54, 344, { variant: 'hotplate', isOn: true, stirring: true, temperatureC: 85 }, '1. Disolución caliente'),
        n('rc_e1', 'erlenmeyer', 70, 224, { volumeMl: 250, liquidLevel: 45, liquidColor: '#f59e0b' }, 'Solución saturada'),
        n('rc_ib', 'heater', 248, 344, { variant: 'ice-bath', isOn: true }, '2. Cristalización 0 °C'),
        n('rc_e2', 'erlenmeyer', 262, 228, { volumeMl: 250, liquidLevel: 45, liquidColor: '#fde047' }, 'Cristales formados'),
        n('rc_kt', 'kitasato', 448, 258, { volumeMl: 500, liquidLevel: 30, liquidColor: '#fef08a' }, '3. Filtrado vacío'),
        n('rc_bc', 'funnel', 468, 184, { variant: 'buchner' }, 'Büchner'),
        n('rc_vp', 'vacuum-pump', 636, 316, { isOn: true, pressureBar: 0.15 }, 'Bomba vacío'),
      ],
      connections: [
        c('rc_c1', 'rc_kt', 'vacuum', 'rc_vp', 'inlet', 'vacuum', 'bezier'),
      ],
      annotations: [],
    },
  },
  {
    id: 'vacuum-sublimation',
    name: 'Sublimación al vacío con dedo frío',
    category: 'laboratorio',
    badge: 'Sublimación',
    description:
      'Purificación de sólidos volátiles mediante calentamiento suave en baño, condensación sobre dedo frío y trampa criogénica.',
    scene: {
      nodes: [
        n('sb_bt', 'heater', 160, 356, { variant: 'bath', isOn: true, temperatureC: 110, liquidColor: '#fbbf24' }, 'Baño térmico', { zIndex: 1 }),
        n('sb_ap', 'sublimation-apparatus', 170, 198, { liquidColor: '#ffffff', liquidColor2: '#f59e0b' }, 'Sublimador dedo frío', { zIndex: 2 }),
        n('sb_wt', 'water-source', 52, 108, { isOn: true }, 'Agua fría'),
        n('sb_dr', 'beaker', 298, 92, { volumeMl: 100, graduated: false, liquidLevel: 30, liquidColor: '#fb923c' }, 'Salida agua', { scale: 0.75 }),
        n('sb_tr', 'cold-trap', 362, 238, { variant: 'dry-ice', liquidLevel: 20, liquidColor: '#bae6fd' }, 'Trampa fría'),
        n('sb_vp', 'vacuum-pump', 524, 270, { isOn: true, pressureBar: 0.05 }, 'Bomba vacío'),
      ],
      connections: [
        c('sb_c1', 'sb_wt', 'out', 'sb_ap', 'coolant-in', 'water-cold', 'bezier'),
        c('sb_c2', 'sb_ap', 'coolant-out', 'sb_dr', 'top', 'water-hot', 'bezier'),
        c('sb_c3', 'sb_ap', 'vacuum', 'sb_tr', 'in', 'vacuum', 'bezier'),
        c('sb_c4', 'sb_tr', 'out', 'sb_vp', 'inlet', 'vacuum', 'bezier'),
      ],
      annotations: [],
    },
  },
  {
    id: 'kjeldahl-nitrogen',
    name: 'Destilación Kjeldahl (Determinación de nitrógeno)',
    category: 'laboratorio',
    badge: 'Kjeldahl',
    description:
      'Matraz Kjeldahl con trampa antiespuma (Splash Head), cabezal, refrigerante Liebig y recolección de NH₃ en ácido bórico.',
    scene: {
      nodes: [
        n('kj_h', 'heater', 162, 466, { variant: 'mantle', isOn: true, temperatureC: 120 }, 'Manta calefactora', { zIndex: 1 }),
        n('kj_fl', 'kjeldahl-flask', 180, 300, { jointSize: '29/32', liquidLevel: 40, liquidColor: '#22c55e' }, 'Matraz Kjeldahl', { zIndex: 2 }),
        n('kj_sp', 'adapter', 184, 208, { variant: 'splash-head', jointSize: '29/32' }, 'Trampa antiespuma', { zIndex: 3 }),
        n('kj_hd', 'adapter', 198, 128, { variant: 'distillation-head', jointSize: '29/32' }, '', { zIndex: 4 }),
        n('kj_st', 'stopper', 208, 104, { variant: 'glass', jointSize: '29/32' }, '', { zIndex: 5 }),
        n('kj_cd', 'condenser', 329, 130, { variant: 'liebig', jointSize: '29/32', heightScale: 1 }, 'Liebig', { rotation: 300, zIndex: 6 }),
        n('kj_tk', 'adapter', 434, 264, { variant: 'vacuum-takeoff', jointSize: '29/32' }, '', { zIndex: 7 }),
        n('kj_er', 'erlenmeyer', 436, 340, { volumeMl: 250, jointSize: '29/32', liquidLevel: 40, liquidColor: '#ec4899' }, 'H₃BO₃ + Indicador', { zIndex: 8 }),
        n('kj_wt', 'water-source', 524, 186, { isOn: true }, 'Agua fría', { zIndex: 8 }),
      ],
      connections: [
        c('kj_c1', 'kj_wt', 'out', 'kj_cd', 'coolant-lower', 'water-cold', 'bezier'),
      ],
      annotations: [],
    },
  },
  {
    id: 'kipp-gas-generation',
    name: 'Generación y lavado de gases (Kipp + Drechsel)',
    category: 'laboratorio',
    badge: 'Gases',
    description:
      'Aparato de Kipp generando gas a demanda, lavado en frasco Drechsel, secado con H₂SO₄ y control en burbujeador.',
    scene: {
      nodes: [
        n('kp_kp', 'kipp-apparatus', 64, 198, { liquidLevel: 65, liquidColor: '#eab308', valveOpen: 100 }, 'Aparato de Kipp'),
        n('kp_w1', 'gas-washing-bottle', 240, 232, { liquidLevel: 50, liquidColor: '#38bdf8', substanceName: 'H₂O lavado' }, 'Lavador H₂O'),
        n('kp_w2', 'gas-washing-bottle', 410, 232, { liquidLevel: 50, liquidColor: '#facc15', substanceName: 'H₂SO₄ conc.' }, 'Secador gas'),
        n('kp_bb', 'gas-bubbler', 580, 264, { liquidLevel: 40, liquidColor: '#fde047' }, 'Burbujeador'),
      ],
      connections: [
        c('kp_c1', 'kp_kp', 'gas-out', 'kp_w1', 'in', 'gas', 'bezier', 'Gas crudo'),
        c('kp_c2', 'kp_w1', 'out', 'kp_w2', 'in', 'gas', 'bezier', 'Gas lavado'),
        c('kp_c3', 'kp_w2', 'out', 'kp_bb', 'in', 'gas', 'bezier', 'Gas seco'),
      ],
      annotations: [],
    },
  },
  {
    id: 'potentiometric-titration',
    name: 'Titulación potenciométrica y solución estándar',
    category: 'laboratorio',
    badge: 'Analítica',
    description:
      'Preparación en balanza y matraz aforado, valoración con bureta en soporte, agitación magnética y lectura en pH-metro.',
    scene: {
      nodes: [
        n('pt_bl', 'analytical-balance', 40, 290, { massGrams: 0.402, isOn: true }, 'Pesada patrón'),
        n('pt_vf', 'volumetric-flask', 194, 250, { volumeMl: 250, liquidLevel: 76, liquidColor: '#38bdf8', hasStopper: true }, 'Matraz aforado'),
        n('pt_st', 'stand', 344, 108, { heightScale: 1.25 }, '', { zIndex: 1 }),
        n('pt_cl', 'clamp', 358, 190, { variant: 'clamp' }, '', { zIndex: 2 }),
        n('pt_bu', 'burette', 414, 112, { volumeMl: 50, liquidLevel: 72, liquidColor: '#0284c7', valveOpen: 50, showDrop: true }, 'Titulante', { zIndex: 3 }),
        n('pt_hp', 'heater', 370, 424, { variant: 'hotplate', isOn: false, stirring: true, temperatureC: 25 }, 'Agitador', { zIndex: 2 }),
        n('pt_bk', 'beaker', 392, 326, { volumeMl: 250, liquidLevel: 48, liquidColor: '#a855f7' }, 'Analito', { zIndex: 4 }),
        n('pt_ph', 'ph-meter', 540, 324, { variant: 'ph', phValue: 7.12, isOn: true }, 'pH-metro'),
      ],
      connections: [
        c('pt_c1', 'pt_ph', 'electrode', 'pt_bk', 'probe', 'generic', 'bezier', 'Electrodo pH'),
      ],
      annotations: [],
    },
  },
  {
    id: 'melting-density-physicochem',
    name: 'Caracterización fisicoquímica (Thiele, Picnómetro, Ostwald)',
    category: 'laboratorio',
    badge: 'Fisicoquímica',
    description:
      'Estación de ensayos físicos: punto de fusión en tubo de Thiele con mechero, densidad con picnómetro y viscosidad con Ostwald.',
    scene: {
      nodes: [
        n('pc_st', 'stand', 110, 128, { heightScale: 1.1 }, '', { zIndex: 1 }),
        n('pc_cl', 'clamp', 124, 200, { variant: 'clamp' }, '', { zIndex: 2 }),
        n('pc_tl', 'thiele-tube', 184, 174, { liquidLevel: 72, liquidColor: '#fde047' }, 'Tubo de Thiele', { zIndex: 3 }),
        n('pc_th', 'thermometer', 199, 74, { variant: 'mercury', temperatureC: 122 }, 'P. fusión', { zIndex: 4 }),
        n('pc_bn', 'heater', 226, 330, { variant: 'bunsen', isOn: true, heatLevel: 45 }, 'Mechero'),
        n('pc_py', 'pycnometer', 376, 326, { variant: 'pycnometer', volumeMl: 25, liquidColor: '#0ea5e9' }, 'Picnómetro (ρ)'),
        n('pc_os', 'pycnometer', 494, 274, { variant: 'ostwald', liquidColor: '#38bdf8' }, 'Ostwald (η)'),
        n('pc_mp', 'mortar-pestle', 626, 344, { variant: 'porcelain', liquidColor: '#eab308' }, 'Mortero muestra'),
      ],
      connections: [],
      annotations: [],
    },
  },

  // ========== OPERACIONES UNITARIAS INDUSTRIALES ISO 10628 (11 NUEVAS) ==========
  {
    id: 'gas-absorption-scrubbing',
    name: 'Absorción de gases / Torre lavadora (Scrubbing)',
    category: 'operaciones',
    badge: 'Absorción',
    description:
      'Torre empacada contracorriente para absorción de gases ácidos con recirculación de solvente y depurador húmedo.',
    scene: {
      nodes: [
        n('ab_cp', 'pump', 54, 348, { variant: 'compressor', isOn: true }, 'Gas a tratar'),
        n('ab_tk', 'tank', 54, 126, { variant: 'vertical', liquidLevel: 75, liquidColor: '#0284c7' }, 'Solvente fresco'),
        n('ab_p1', 'pump', 192, 198, { variant: 'centrifugal', isOn: true }, 'P-301'),
        n('ab_cl', 'distillation-column', 340, 152, { variant: 'packed', hasCondenserReboiler: false }, 'T-301 Torre Absorción'),
        n('ab_sc', 'baghouse-scrubber', 524, 148, { variant: 'scrubber' }, 'Scrubber final'),
        n('ab_t2', 'tank', 524, 328, { variant: 'horizontal', liquidLevel: 45, liquidColor: '#0ea5e9' }, 'Solvente rico'),
      ],
      connections: [
        c('ab_c1', 'ab_cp', 'out', 'ab_cl', 'feed', 'gas', 'orthogonal', 'Gas rico'),
        c('ab_c2', 'ab_tk', 'liquid', 'ab_p1', 'in', 'process', 'orthogonal'),
        c('ab_c3', 'ab_p1', 'out', 'ab_cl', 'top', 'water-cold', 'orthogonal', 'Solvente'),
        c('ab_c4', 'ab_cl', 'bottom', 'ab_t2', 'in', 'process', 'orthogonal'),
        c('ab_c5', 'ab_cl', 'top', 'ab_sc', 'gas-in', 'gas', 'orthogonal', 'Gas tratado'),
      ],
      annotations: [],
    },
  },
  {
    id: 'steam-stripping',
    name: 'Desorción / Stripping con vapor',
    category: 'operaciones',
    badge: 'Stripping',
    description:
      'Remoción de volátiles disueltos mediante inyección de vapor desde caldera en columna de platos y condensación de tope.',
    scene: {
      nodes: [
        n('st_tk', 'tank', 44, 210, { variant: 'vertical', liquidLevel: 70, liquidColor: '#0ea5e9' }, 'Corriente rica'),
        n('st_p1', 'pump', 180, 286, { variant: 'centrifugal', isOn: true }, 'P-401'),
        n('st_hx', 'heat-exchanger', 304, 268, { variant: 'plate' }, 'E-401 Precalent.'),
        n('st_cl', 'distillation-column', 488, 160, { variant: 'trays', trays: 8, hasCondenserReboiler: false }, 'T-401 Stripper'),
        n('st_bl', 'furnace-boiler', 298, 412, { variant: 'boiler', isOn: true, temperatureC: 180 }, 'Caldera vapor'),
        n('st_fl', 'tank', 670, 174, { variant: 'flash', liquidLevel: 35, liquidColor: '#06b6d4' }, 'Condensado volátiles'),
      ],
      connections: [
        c('st_c1', 'st_tk', 'liquid', 'st_p1', 'in', 'process', 'orthogonal'),
        c('st_c2', 'st_p1', 'out', 'st_hx', 'hot-in', 'process', 'orthogonal'),
        c('st_c3', 'st_hx', 'hot-out', 'st_cl', 'feed', 'water-hot', 'orthogonal'),
        c('st_c4', 'st_bl', 'out', 'st_cl', 'bottom', 'vapor', 'orthogonal', 'Vapor vivo'),
        c('st_c5', 'st_cl', 'top', 'st_fl', 'feed', 'vapor', 'orthogonal', 'Volátiles'),
      ],
      annotations: [],
    },
  },
  {
    id: 'll-extraction-column',
    name: 'Extracción líquido-líquido en columna contracorriente',
    category: 'operaciones',
    badge: 'Columna L-L',
    description:
      'Operación industrial de extracción con dos bombas, columna de etapas contracorriente y recuperación de solvente.',
    scene: {
      nodes: [
        n('le_tf', 'tank', 44, 118, { variant: 'vertical', liquidLevel: 70, liquidColor: '#0284c7' }, 'Alimentación'),
        n('le_pf', 'pump', 184, 190, { variant: 'centrifugal', isOn: true }, 'P-501'),
        n('le_ts', 'tank', 44, 306, { variant: 'vertical', liquidLevel: 65, liquidColor: '#facc15' }, 'Solvente'),
        n('le_ps', 'pump', 184, 378, { variant: 'centrifugal', isOn: true }, 'P-502'),
        n('le_ec', 'extraction-column', 344, 190, { trays: 7, liquidColor: '#0284c7', liquidColor2: '#facc15' }, 'E-501 Col. L-L'),
        n('le_dc', 'distillation-column', 536, 146, { variant: 'trays', trays: 6, hasCondenserReboiler: true }, 'Recup. Solvente'),
        n('le_rf', 'tank', 540, 412, { variant: 'horizontal', liquidLevel: 45, liquidColor: '#38bdf8' }, 'Refinado'),
      ],
      connections: [
        c('le_c1', 'le_tf', 'liquid', 'le_pf', 'in', 'process', 'orthogonal'),
        c('le_c2', 'le_pf', 'out', 'le_ec', 'heavy-in', 'process', 'orthogonal', 'Fase pesada'),
        c('le_c3', 'le_ts', 'liquid', 'le_ps', 'in', 'gas', 'orthogonal'),
        c('le_c4', 'le_ps', 'out', 'le_ec', 'light-in', 'gas', 'orthogonal', 'Solvente'),
        c('le_c5', 'le_ec', 'extract-out', 'le_dc', 'feed', 'gas', 'orthogonal', 'Extracto'),
        c('le_c6', 'le_ec', 'raffinate-out', 'le_rf', 'in', 'process', 'orthogonal', 'Refinado'),
      ],
      annotations: [],
    },
  },
  {
    id: 'evaporation-crystallization',
    name: 'Evaporación, cristalización y secado industrial',
    category: 'operaciones',
    badge: 'Cristalización',
    description:
      'Concentración de licor en evaporador, formación de cristales en cristalizador, centrifugado y secado rotatorio final.',
    scene: {
      nodes: [
        n('ev_tk', 'tank', 40, 224, { variant: 'vertical', liquidLevel: 75, liquidColor: '#38bdf8' }, 'Licor diluido'),
        n('ev_pm', 'pump', 176, 294, { variant: 'centrifugal', isOn: true }, 'P-601'),
        n('ev_ev', 'unit-op', 300, 212, { variant: 'evaporator' }, 'EV-601 Evaporador'),
        n('ev_cr', 'unit-op', 464, 212, { variant: 'crystallizer' }, 'CR-601 Cristalizador'),
        n('ev_cf', 'unit-op', 628, 250, { variant: 'centrifuge' }, 'CF-601 Centrífuga'),
        n('ev_dr', 'unit-op', 836, 250, { variant: 'dryer' }, 'DR-601 Secador'),
      ],
      connections: [
        c('ev_c1', 'ev_tk', 'liquid', 'ev_pm', 'in', 'process', 'orthogonal'),
        c('ev_c2', 'ev_pm', 'out', 'ev_ev', 'in', 'process', 'orthogonal'),
        c('ev_c3', 'ev_ev', 'bottom', 'ev_cr', 'in', 'water-hot', 'orthogonal', 'Concentrado'),
        c('ev_c4', 'ev_cr', 'bottom', 'ev_cf', 'in', 'process', 'orthogonal', 'Magma cristales'),
        c('ev_c5', 'ev_cf', 'out1', 'ev_dr', 'in', 'process', 'orthogonal', 'Torta húmeda'),
      ],
      annotations: [],
    },
  },
  {
    id: 'spray-drying-emissions',
    name: 'Secado Spray + Ciclón + Filtro de mangas',
    category: 'operaciones',
    badge: 'Secado',
    description:
      'Atomización en secador spray, recuperación primaria de polvo en ciclón, filtración final en filtro de mangas y silo.',
    scene: {
      nodes: [
        n('sy_tk', 'tank', 40, 236, { variant: 'vertical', liquidLevel: 65, liquidColor: '#f59e0b' }, 'Suspensión'),
        n('sy_pm', 'pump', 174, 306, { variant: 'positive', isOn: true }, 'Bomba alta P'),
        n('sy_sd', 'unit-op', 300, 216, { variant: 'spray-dryer' }, 'Secador Spray'),
        n('sy_cy', 'unit-op', 474, 216, { variant: 'cyclone' }, 'Ciclón'),
        n('sy_bg', 'baghouse-scrubber', 654, 210, { variant: 'baghouse' }, 'Filtro de mangas'),
        n('sy_sl', 'tank', 470, 412, { variant: 'silo' }, 'Silo polvo seco'),
      ],
      connections: [
        c('sy_c1', 'sy_tk', 'liquid', 'sy_pm', 'in', 'process', 'orthogonal'),
        c('sy_c2', 'sy_pm', 'out', 'sy_sd', 'in', 'process', 'orthogonal'),
        c('sy_c3', 'sy_sd', 'top', 'sy_cy', 'in', 'gas', 'orthogonal', 'Aire + Polvo'),
        c('sy_c4', 'sy_cy', 'top', 'sy_bg', 'gas-in', 'gas', 'orthogonal', 'Finos'),
        c('sy_c5', 'sy_cy', 'bottom', 'sy_sl', 'vapor', 'process', 'orthogonal', 'Polvo'),
      ],
      annotations: [],
    },
  },
  {
    id: 'solids-milling-screening',
    name: 'Reducción de tamaño: Trituración, Molienda y Tamizado',
    category: 'operaciones',
    badge: 'Sólidos',
    description:
      'Línea de procesamiento de sólidos: silo tolva, cinta transportadora, trituradora de mandíbulas, molino de bolas y tamiz.',
    scene: {
      nodes: [
        n('ms_sl', 'tank', 40, 120, { variant: 'silo' }, 'Silo mineral'),
        n('ms_cv', 'mixer-conveyor', 150, 260, { variant: 'belt' }, 'Cinta transp.'),
        n('ms_cr', 'crusher-mill', 340, 240, { variant: 'crusher' }, 'Trituradora'),
        n('ms_bm', 'crusher-mill', 524, 240, { variant: 'ball-mill' }, 'Molino de bolas'),
        n('ms_sc', 'crusher-mill', 710, 240, { variant: 'screen' }, 'Tamiz vibratorio'),
        n('ms_sw', 'mixer-conveyor', 704, 396, { variant: 'screw' }, 'Tornillo descarga'),
      ],
      connections: [
        c('ms_c1', 'ms_sl', 'liquid', 'ms_cv', 'in', 'generic', 'orthogonal'),
        c('ms_c2', 'ms_cv', 'out', 'ms_cr', 'in', 'generic', 'orthogonal'),
        c('ms_c3', 'ms_cr', 'out', 'ms_bm', 'in', 'generic', 'orthogonal'),
        c('ms_c4', 'ms_bm', 'out', 'ms_sc', 'in', 'generic', 'orthogonal'),
        c('ms_c5', 'ms_sc', 'out', 'ms_sw', 'in', 'generic', 'orthogonal', 'Finos'),
      ],
      annotations: [],
    },
  },
  {
    id: 'reverse-osmosis-plant',
    name: 'Ósmosis inversa (RO) y tratamiento por membranas',
    category: 'operaciones',
    badge: 'Membranas',
    description:
      'Pretratamiento por filtración, bombeo de alta presión, módulo de ósmosis inversa con medición de presión y tanque de permeado.',
    scene: {
      nodes: [
        n('ro_t1', 'tank', 40, 224, { variant: 'vertical', liquidLevel: 75, liquidColor: '#0284c7' }, 'Agua bruta'),
        n('ro_p1', 'pump', 176, 294, { variant: 'centrifugal', isOn: true }, 'Bomba baja P'),
        n('ro_fl', 'unit-op', 298, 270, { variant: 'filter-press' }, 'Pre-filtración'),
        n('ro_p2', 'pump', 488, 286, { variant: 'positive', isOn: true }, 'Bomba alta P'),
        n('ro_ro', 'membrane-unit', 626, 266, { variant: 'ro' }, 'Módulo RO'),
        n('ro_pi', 'sensor', 558, 174, { variant: 'PI', temperatureC: 45 }, 'PI-701'),
        n('ro_t2', 'tank', 816, 134, { variant: 'vertical', liquidLevel: 60, liquidColor: '#38bdf8' }, 'Permeado puro'),
      ],
      connections: [
        c('ro_c1', 'ro_t1', 'liquid', 'ro_p1', 'in', 'water-cold', 'orthogonal'),
        c('ro_c2', 'ro_p1', 'out', 'ro_fl', 'in', 'water-cold', 'orthogonal'),
        c('ro_c3', 'ro_fl', 'out1', 'ro_p2', 'in', 'water-cold', 'orthogonal'),
        c('ro_c4', 'ro_p2', 'out', 'ro_ro', 'feed', 'process', 'orthogonal', '45 bar'),
        c('ro_c5', 'ro_ro', 'permeate', 'ro_t2', 'feed', 'water-cold', 'orthogonal', 'Permeado'),
      ],
      annotations: [],
    },
  },
  {
    id: 'cooling-tower-loop',
    name: 'Circuito industrial de Torre de Enfriamiento',
    category: 'operaciones',
    badge: 'Térmica',
    description:
      'Lazo cerrado de agua de enfriamiento entre intercambiador de placas, torre de tiro inducido, bomba y válvula reguladora.',
    scene: {
      nodes: [
        n('ct_hx', 'heat-exchanger', 120, 240, { variant: 'plate' }, 'Intercambiador proceso'),
        n('ct_tw', 'cooling-tower', 420, 148, { variant: 'induced' }, 'CT-101 Torre enfriamiento'),
        n('ct_pm', 'pump', 432, 366, { variant: 'centrifugal', isOn: true }, 'Bomba recirculación'),
        n('ct_vl', 'valve', 274, 376, { variant: 'butterfly', valveOpen: 100 }, 'Válv. mariposa'),
        n('ct_ti', 'sensor', 284, 154, { variant: 'TI', temperatureC: 42 }, 'TI retorno'),
      ],
      connections: [
        c('ct_c1', 'ct_hx', 'cold-out', 'ct_tw', 'hot-in', 'water-hot', 'orthogonal', 'Agua caliente 42 °C'),
        c('ct_c2', 'ct_tw', 'cold-out', 'ct_pm', 'in', 'water-cold', 'orthogonal', 'Agua fría 26 °C'),
        c('ct_c3', 'ct_pm', 'out', 'ct_vl', 'right', 'water-cold', 'orthogonal'),
        c('ct_c4', 'ct_vl', 'left', 'ct_hx', 'cold-in', 'water-cold', 'orthogonal'),
      ],
      annotations: [],
    },
  },
  {
    id: 'catalytic-fixed-bed-plant',
    name: 'Reactor catalítico de lecho fijo + Horno + Flash',
    category: 'operaciones',
    badge: 'Catálisis',
    description:
      'Mezclado de reactivos, calentamiento en horno de fuego directo, reacción catalítica heterogénea, enfriamiento y separación Flash.',
    scene: {
      nodes: [
        n('cf_mx', 'mixer-conveyor', 36, 290, { variant: 'static-mixer' }, 'Mezclador carga'),
        n('cf_fn', 'furnace-boiler', 238, 224, { variant: 'furnace', isOn: true, temperatureC: 440 }, 'H-801 Horno'),
        n('cf_rx', 'reactor', 442, 232, { variant: 'fixed-bed' }, 'R-801 Lecho fijo'),
        n('cf_hx', 'heat-exchanger', 626, 268, { variant: 'air-cooler' }, 'Aeroenfriador'),
        n('cf_fl', 'tank', 844, 224, { variant: 'flash', liquidLevel: 40, liquidColor: '#14b8a6' }, 'Separador Flash'),
      ],
      connections: [
        c('cf_c1', 'cf_mx', 'out', 'cf_fn', 'in', 'process', 'orthogonal'),
        c('cf_c2', 'cf_fn', 'out', 'cf_rx', 'feed', 'water-hot', 'orthogonal', '440 °C'),
        c('cf_c3', 'cf_rx', 'side-out', 'cf_hx', 'tube-in', 'water-hot', 'orthogonal'),
        c('cf_c4', 'cf_hx', 'tube-out', 'cf_fl', 'feed', 'process', 'orthogonal'),
      ],
      annotations: [],
    },
  },
  {
    id: 'adsorption-ion-exchange',
    name: 'Adsorción / Intercambio iónico en paralelo',
    category: 'operaciones',
    badge: 'Adsorción',
    description:
      'Batería de dos columnas de adsorción/resina en paralelo con divisor de corriente y válvulas de conmutación servicio/regeneración.',
    scene: {
      nodes: [
        n('ad_t1', 'tank', 36, 220, { variant: 'vertical', liquidLevel: 70, liquidColor: '#0284c7' }, 'Efluente carga'),
        n('ad_pm', 'pump', 176, 290, { variant: 'centrifugal', isOn: true }, 'P-901'),
        n('ad_sp', 'steam-splitter', 304, 276, { variant: 'splitter' }, 'Divisor'),
        n('ad_v1', 'valve', 416, 174, { variant: 'ball', valveOpen: 100 }, 'V-901 (Servicio)'),
        n('ad_v2', 'valve', 416, 366, { variant: 'ball', valveOpen: 50 }, 'V-902 (Regen.)'),
        n('ad_c1', 'adsorption-column', 540, 118, { variant: 'carbon' }, 'A-901 Carbón'),
        n('ad_c2', 'adsorption-column', 540, 316, { variant: 'resin' }, 'A-902 Resina'),
        n('ad_t2', 'tank', 710, 224, { variant: 'vertical', liquidLevel: 55, liquidColor: '#38bdf8' }, 'Agua purificada'),
      ],
      connections: [
        c('ad_l1', 'ad_t1', 'liquid', 'ad_pm', 'in', 'process', 'orthogonal'),
        c('ad_l2', 'ad_pm', 'out', 'ad_sp', 'in', 'process', 'orthogonal'),
        c('ad_l3', 'ad_sp', 'out-top', 'ad_v1', 'left', 'process', 'orthogonal'),
        c('ad_l4', 'ad_sp', 'out-bot', 'ad_v2', 'left', 'process', 'orthogonal'),
        c('ad_l5', 'ad_v1', 'right', 'ad_c1', 'in', 'process', 'orthogonal'),
        c('ad_l6', 'ad_v2', 'right', 'ad_c2', 'in', 'process', 'orthogonal'),
        c('ad_l7', 'ad_c1', 'out', 'ad_t2', 'feed', 'water-cold', 'orthogonal'),
        c('ad_l8', 'ad_c2', 'out', 'ad_t2', 'feed', 'water-cold', 'orthogonal'),
      ],
      annotations: [],
    },
  },
  {
    id: 'clarification-sludge-treatment',
    name: 'Clarificación, sedimentación y deshidratado de lodos',
    category: 'operaciones',
    badge: 'Efluentes',
    description:
      'Floculación en línea, sedimentación continua en clarificador circular, tanque de agua clarificada y filtro prensa de lodos.',
    scene: {
      nodes: [
        n('cl2_mx', 'mixer-conveyor', 36, 220, { variant: 'static-mixer' }, 'Floculador'),
        n('cl2_cl', 'clarifier', 240, 198, { liquidColor: '#0ea5e9' }, 'Clarificador circular'),
        n('cl2_tw', 'tank', 488, 134, { variant: 'vertical', liquidLevel: 65, liquidColor: '#38bdf8' }, 'Agua clarificada'),
        n('cl2_pm', 'pump', 364, 344, { variant: 'positive', isOn: true }, 'Bomba lodos'),
        n('cl2_fp', 'unit-op', 514, 336, { variant: 'filter-press' }, 'Filtro prensa lodos'),
      ],
      connections: [
        c('cl2_c1', 'cl2_mx', 'out', 'cl2_cl', 'feed', 'process', 'orthogonal'),
        c('cl2_c2', 'cl2_cl', 'overflow', 'cl2_tw', 'feed', 'water-cold', 'orthogonal', 'Clarificado'),
        c('cl2_c3', 'cl2_cl', 'sludge', 'cl2_pm', 'in', 'generic', 'orthogonal', 'Lodos'),
        c('cl2_c4', 'cl2_pm', 'out', 'cl2_fp', 'in', 'generic', 'orthogonal'),
      ],
      annotations: [],
    },
  },
];
