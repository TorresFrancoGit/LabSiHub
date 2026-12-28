export type EquipmentCategory =
  | 'glassware'
  | 'distillation'
  | 'separation'
  | 'support'
  | 'measurement'
  | 'process'
  | 'custom';

export type PortKind =
  | 'ground-joint-male'
  | 'ground-joint-female'
  | 'hose-barb'
  | 'process-in'
  | 'process-out'
  | 'process-bi'
  | 'probe'
  | 'clamp';

export type PortRole =
  | 'vapor'
  | 'liquid'
  | 'coolant-in'
  | 'coolant-out'
  | 'vacuum'
  | 'gas'
  | 'vent'
  | 'probe'
  | 'process'
  | 'generic';

/**
 * Standard ground-glass joints based on Pyrex/Chemglass (ASTM E-676),
 * DWK Duran/Quickfit (ISO 383 / DIN 12242), spherical ball-and-socket, and plain rims.
 */
export type JointSize =
  | '10/19'
  | '14/20'
  | '14/23'
  | '19/22'
  | '19/26'
  | '24/29'
  | '24/40'
  | '29/32'
  | '29/42'
  | '34/45'
  | 'S18/9'
  | 'S28/15'
  | 'liso';

export interface PortDefinition {
  id: string;
  label: string;
  x: number;
  y: number;
  /** Outward direction in degrees: 0=right, 90=down, 180=left, 270=up */
  angle: number;
  kind: PortKind;
  role?: PortRole;
  jointSize?: JointSize;
}

export interface WorldPort extends PortDefinition {
  nodeId: string;
  worldX: number;
  worldY: number;
  worldAngle: number;
}

export type FluidType =
  | 'water-cold'
  | 'water-hot'
  | 'vapor'
  | 'condensate'
  | 'vacuum'
  | 'process'
  | 'gas'
  | 'generic';

export type RouteStyle = 'bezier' | 'orthogonal' | 'straight';

export interface EquipmentParams {
  volumeMl?: number;
  necks?: 1 | 2 | 3;
  jointSize?: JointSize;
  /** Independent top/bottom joint sizes for reducing/expanding adapters */
  topJointSize?: JointSize;
  bottomJointSize?: JointSize;
  variant?: string;
  liquidLevel?: number;
  liquidColor?: string;
  liquidLevel2?: number;
  liquidColor2?: string;
  substanceName?: string;
  graduated?: boolean;
  isOn?: boolean;
  heatLevel?: number;
  stirring?: boolean;
  valveOpen?: number;
  heightScale?: number;
  trays?: number;
  temperatureC?: number;
  pressureBar?: number;
  rpm?: number;
  phValue?: number;
  massGrams?: number;
  wavelengthNm?: number;
  portsCount?: number;
  hasRegulator?: boolean;
  hasStopper?: boolean;
  jacketed?: boolean;
  hasCondenserReboiler?: boolean;
  showDrop?: boolean;
}

export interface EquipmentNode {
  id: string;
  /** Catalog type id or `custom:<id>` */
  type: string;
  x: number;
  y: number;
  rotation: number;
  flipX: boolean;
  flipY?: boolean;
  scale: number;
  zIndex: number;
  label: string;
  showLabel: boolean;
  groupId?: string;
  locked?: boolean;
  params: EquipmentParams;
}

export interface Connection {
  id: string;
  fromNodeId: string;
  fromPortId: string;
  toNodeId: string | null;
  toPortId: string | null;
  freeEnd?: { x: number; y: number };
  kind: 'hose' | 'pipe' | 'joint-mate';
  fluid: FluidType;
  routeStyle: RouteStyle;
  flowDirection: 'forward' | 'reverse' | 'bidirectional' | 'none';
  strokeWidth: number;
  label?: string;
  animated?: boolean;
}

export type AnnotationKind = 'text' | 'rect' | 'ellipse' | 'arrow' | 'line' | 'zone';

export interface Annotation {
  id: string;
  kind: AnnotationKind;
  x: number;
  y: number;
  width: number;
  height: number;
  x2?: number;
  y2?: number;
  text?: string;
  strokeColor: string;
  fillColor: string;
  fontSize?: number;
  dashed?: boolean;
  zIndex: number;
  groupId?: string;
}

export interface CustomEquipmentDef {
  id: string;
  name: string;
  description?: string;
  width: number;
  height: number;
  sourceKind: 'svg' | 'composite';
  svgMarkup?: string;
  compositeNodes?: EquipmentNode[];
  compositeAnnotations?: Annotation[];
  ports: PortDefinition[];
  createdAt: string;
}

export type ToolMode =
  | 'select'
  | 'pan'
  | 'connect'
  | 'text'
  | 'rect'
  | 'ellipse'
  | 'arrow'
  | 'line'
  | 'zone';

export type GridStyle = 'dots' | 'lines' | 'none';

export interface ViewportState {
  x: number;
  y: number;
  zoom: number;
}

export interface SceneSnapshot {
  nodes: EquipmentNode[];
  connections: Connection[];
  annotations: Annotation[];
}

export interface ProjectFile {
  format: 'labsihub-scene';
  version: 1;
  name: string;
  savedAt: string;
  scene: SceneSnapshot;
  customEquipment: CustomEquipmentDef[];
}

export type ValidationSeverity = 'error' | 'warning' | 'info';

export interface ValidationIssue {
  id: string;
  severity: ValidationSeverity;
  code: string;
  title: string;
  message: string;
  tip?: string;
  nodeIds: string[];
  connectionIds: string[];
}

export interface ParamSchemaField {
  key: keyof EquipmentParams;
  label: string;
  control: 'select' | 'range' | 'toggle' | 'color' | 'text' | 'number';
  options?: { value: string | number; label: string }[];
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  showWhen?: (params: EquipmentParams) => boolean;
}

export interface CatalogEquipmentDef {
  type: string;
  name: string;
  shortName: string;
  category: Exclude<EquipmentCategory, 'custom'>;
  tags: string[];
  description: string;
  defaultParams: EquipmentParams;
  paramSchema: ParamSchemaField[];
  getSize: (params: EquipmentParams) => { width: number; height: number };
  getPorts: (params: EquipmentParams) => PortDefinition[];
  meta?: {
    isHeatSource?: boolean;
    isVessel?: boolean;
    isCondenser?: boolean;
    isPump?: boolean;
    isValve?: boolean;
    isWaterSource?: boolean;
    isVacuumSource?: boolean;
    isOpenTop?: boolean;
    isVent?: boolean;
    isStopper?: boolean;
    isProbe?: boolean;
    isSupport?: boolean;
    isColdTrap?: boolean;
    isGasCylinder?: boolean;
    isAdditionFunnel?: boolean;
    isReducingAdapter?: boolean;
  };
}

export interface TemplateDef {
  id: string;
  name: string;
  category: 'destilacion' | 'laboratorio' | 'bioprocesos' | 'operaciones' | 'didactico';
  difficulty?: 'simple' | 'media' | 'compleja';
  description: string;
  badge?: string;
  scene: SceneSnapshot;
}

export type Locale = 'es' | 'en';

export interface SavedProject {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  scene: SceneSnapshot;
}

export interface SharedPayload {
  v: 1;
  name: string;
  scene: SceneSnapshot;
  customEquipment?: CustomEquipmentDef[];
}
