import type {
  Connection,
  CustomEquipmentDef,
  EquipmentNode,
  Locale,
  ValidationIssue,
} from '../types/scene';
import type { CatalogLookup } from './geometry';
import { buildLabGraph, getProcessComponents, portKey } from './flowGraph';

function nodeDisplayName(
  node: EquipmentNode,
  lookup: CatalogLookup,
  customMap: Record<string, CustomEquipmentDef>,
  locale: Locale,
): string {
  if (node.label.trim()) return node.label.trim();
  if (node.type.startsWith('custom:')) {
    const cid = node.type.slice('custom:'.length);
    return customMap[cid]?.name ?? (locale === 'en' ? 'Custom piece' : 'Pieza personalizada');
  }
  return lookup(node.type)?.shortName ?? node.type;
}

export function validateScene(
  nodes: EquipmentNode[],
  connections: Connection[],
  lookup: CatalogLookup,
  customMap: Record<string, CustomEquipmentDef>,
  locale: Locale = 'es',
): ValidationIssue[] {
  const isEn = locale === 'en';
  const issues: ValidationIssue[] = [];
  if (nodes.length === 0 && connections.length === 0) return issues;

  const graph = buildLabGraph(nodes, connections, lookup, customMap);
  const nameOf = (id: string) => {
    const n = graph.nodeMap.get(id);
    return n ? nodeDisplayName(n, lookup, customMap, locale) : id;
  };

  // 1. Physical ground-joint compatibility (diameter, spherical vs conical, ASTM vs ISO length, same gender)
  for (const mate of graph.physicalMates) {
    if (mate.kind === 'ground-joint' && mate.sizeMismatch) {
      issues.push({
        id: `joint-mismatch-${mate.portA.nodeId}-${mate.portB.nodeId}-${mate.portA.id}`,
        severity: 'error',
        code: 'JOINT_SIZE_MISMATCH',
        title: isEn ? 'Incompatible ground-glass joints' : 'Esmerilados incompatibles',
        message: isEn
          ? `${nameOf(mate.portA.nodeId)} (${mate.portA.jointSize}) is mated to ${nameOf(mate.portB.nodeId)} (${mate.portB.jointSize}).`
          : `${nameOf(mate.portA.nodeId)} (${mate.portA.jointSize}) está acoplado a ${nameOf(mate.portB.nodeId)} (${mate.portB.jointSize}).`,
        tip: isEn
          ? 'Match the ground-joint size in the inspector or place a Reducing / Expanding Adapter between both pieces.'
          : 'Igualá la medida de esmerilado desde el inspector o intercalá un "Adaptador reductor / ampliador" entre ambas piezas.',
        nodeIds: [mate.portA.nodeId, mate.portB.nodeId],
        connectionIds: [],
      });
    } else if (mate.kind === 'ground-joint' && mate.standardLengthWarning) {
      issues.push({
        id: `joint-std-${mate.portA.nodeId}-${mate.portB.nodeId}-${mate.portA.id}`,
        severity: 'warning',
        code: 'JOINT_STANDARD_MISMATCH',
        title: isEn
          ? 'Different ground-joint length standard (ASTM vs ISO/DIN)'
          : 'Distinta norma de longitud de esmerilado (ASTM vs ISO/DIN)',
        message: isEn
          ? `${nameOf(mate.portA.nodeId)} (${mate.portA.jointSize}) and ${nameOf(mate.portB.nodeId)} (${mate.portB.jointSize}) share nominal diameter but differ in cone length.`
          : `${nameOf(mate.portA.nodeId)} (${mate.portA.jointSize}) y ${nameOf(mate.portB.nodeId)} (${mate.portB.jointSize}) comparten diámetro nominal, pero distinta longitud de cono.`,
        tip: isEn
          ? 'For vacuum-tight or hot-vapor sealing, use the same standard on both joints (e.g. both 24/40 ASTM or both 24/29 ISO).'
          : 'Para sellado hermético al vacío o con vapores calientes conviene usar la misma norma (ej. ambos 24/40 ASTM o ambos 24/29 ISO).',
        nodeIds: [mate.portA.nodeId, mate.portB.nodeId],
        connectionIds: [],
      });
    } else if (mate.kind === 'same-gender-joint') {
      issues.push({
        id: `same-gender-${mate.portA.nodeId}-${mate.portB.nodeId}-${mate.portA.id}`,
        severity: 'error',
        code: 'SAME_GENDER_JOINT',
        title: isEn ? 'Same-gender joint mate' : 'Acople de mismo género',
        message: isEn
          ? `${nameOf(mate.portA.nodeId)} and ${nameOf(mate.portB.nodeId)} have two joints of the same gender (${mate.portA.kind === 'ground-joint-male' ? 'male–male' : 'female–female'}).`
          : `${nameOf(mate.portA.nodeId)} y ${nameOf(mate.portB.nodeId)} tienen dos bocas del mismo tipo (${mate.portA.kind === 'ground-joint-male' ? 'macho–macho' : 'hembra–hembra'}).`,
        tip: isEn
          ? 'A ground-glass mate requires fitting a male cone into a female socket (or adding an adapter).'
          : 'Una unión esmerilada requiere encastrar un cono macho en una boca hembra (o intercalar un adaptador).',
        nodeIds: [mate.portA.nodeId, mate.portB.nodeId],
        connectionIds: [],
      });
    } else if (mate.kind === 'ground-joint' && mate.angleMismatch) {
      issues.push({
        id: `joint-angle-${mate.portA.nodeId}-${mate.portB.nodeId}-${mate.portA.id}`,
        severity: 'warning',
        code: 'JOINT_ANGLE_MISMATCH',
        title: isEn
          ? 'Physically misaligned joint angle'
          : 'Ángulo de acople físicamente desalineado',
        message: isEn
          ? `Ground joints between ${nameOf(mate.portA.nodeId)} and ${nameOf(mate.portB.nodeId)} are not coaxially aligned.`
          : `Los esmerilados entre ${nameOf(mate.portA.nodeId)} y ${nameOf(mate.portB.nodeId)} no están enfrentados en eje.`,
        tip: isEn
          ? 'Rotate or mirror one piece to align cones coaxially, or insert an angled adapter (75° elbow / head).'
          : 'Rotá o espejá una de las piezas para alinear los conos coaxialmente, o intercalá un adaptador angular (codo 75° / cabezal).',
        nodeIds: [mate.portA.nodeId, mate.portB.nodeId],
        connectionIds: [],
      });
    }
  }

  // 1b. Gravity & Orientation Physics Checks (inverted open vessels spilling liquid & uphill distillation condenser!)
  for (const node of nodes) {
    const def = lookup(node.type);
    const normRot = ((node.rotation % 360) + 360) % 360;
    const isUpsideDown = Boolean(node.flipY) !== (normRot >= 115 && normRot <= 245);

    // Open vessel with liquid inverted -> gravity spill!
    if (
      def?.meta?.isVessel &&
      def?.meta?.isOpenTop &&
      isUpsideDown &&
      (node.params.liquidLevel ?? 0) > 0 &&
      !node.params.hasStopper
    ) {
      issues.push({
        id: `gravity-spill-${node.id}`,
        severity: 'warning',
        code: 'VESSEL_INVERTED_SPILL',
        title: isEn
          ? 'Gravity spill (inverted open vessel)'
          : 'Derrame por gravedad (recipiente invertido)',
        message: isEn
          ? `${nameOf(node.id)} contains liquid (${node.params.liquidLevel}%) while upside down with an open top.`
          : `${nameOf(node.id)} contiene líquido (${node.params.liquidLevel} %) pero está invertido con la boca abierta.`,
        tip: isEn
          ? 'Turn it upright (mirror vertically or rotate to 0°) or empty the liquid if showing a drying vessel.'
          : 'Volvé a enderezarlo (espejar verticalmente o rotar a 0°) o vaciá el líquido si representa un equipo en secado.',
        nodeIds: [node.id],
        connectionIds: [],
      });
    }

    // Inclined distillation condenser sloping UPHILL from inlet to outlet -> condensate flows backwards!
    if (node.type === 'condenser') {
      const ports = graph.portsByNode.get(node.id) ?? [];
      const topP = ports.find((p) => p.id === 'top');
      const botP = ports.find((p) => p.id === 'bottom');
      if (topP && botP && botP.worldY < topP.worldY - 14) {
        const topMated = graph.occupiedPorts.has(portKey(node.id, 'top'));
        const botMated = graph.occupiedPorts.has(portKey(node.id, 'bottom'));
        if (topMated && botMated) {
          issues.push({
            id: `condenser-uphill-${node.id}`,
            severity: 'warning',
            code: 'CONDENSER_SLOPE_REVERSED',
            title: isEn
              ? 'Reversed condenser slope (uphill condensate flow)'
              : 'Pendiente del refrigerante invertida (flujo contra gravedad)',
            message: isEn
              ? `In ${nameOf(node.id)}, the lower outlet sits higher than the upper inlet, preventing gravity drainage.`
              : `En ${nameOf(node.id)}, la salida inferior está más alta que la entrada superior, impidiendo que el destilado escurra por gravedad.`,
            tip: isEn
              ? 'Rotate or mirror the condenser so distillate drains gently downward toward the receiver.'
              : 'Rotá o espejá el refrigerante para que el condensado descienda suavemente hacia el colector.',
            nodeIds: [node.id],
            connectionIds: [],
          });
        }
      }
    }
  }

  // 2. Unconnected / dangling hoses & invalid clamp connections
  for (const conn of connections) {
    if (!conn.toNodeId || !conn.toPortId) {
      issues.push({
        id: `dangling-${conn.id}`,
        severity: 'warning',
        code: 'UNCONNECTED_LINE',
        title: isEn ? 'Unconnected hose or line' : 'Línea o manguera desconectada',
        message: isEn
          ? `A line leaving "${nameOf(conn.fromNodeId)}" has an open, dangling end.`
          : `Hay una conexión saliendo de "${nameOf(conn.fromNodeId)}" cuyo extremo final está libre.`,
        tip: isEn
          ? 'Drag the amber handle to a destination port or delete the line if unused.'
          : 'Arrastrá el extremo ámbar hacia un puerto destino o eliminá la línea si no forma parte del circuito.',
        nodeIds: [conn.fromNodeId],
        connectionIds: [conn.id],
      });
      continue;
    }

    const pFrom = graph.portsByNode.get(conn.fromNodeId)?.find((p) => p.id === conn.fromPortId);
    const pTo = graph.portsByNode.get(conn.toNodeId)?.find((p) => p.id === conn.toPortId);

    if (pFrom?.kind === 'clamp' || pTo?.kind === 'clamp') {
      issues.push({
        id: `clamp-hose-${conn.id}`,
        severity: 'error',
        code: 'INCOMPATIBLE_PORT',
        title: isEn
          ? 'Fluid line attached to mechanical clamp'
          : 'Conexión de fluido en punto de sujeción',
        message: isEn
          ? `A hose or pipe is attached to a clamp port between ${nameOf(conn.fromNodeId)} and ${nameOf(conn.toNodeId)}.`
          : `Una manguera o tubería está conectada a un puerto de pinza entre ${nameOf(conn.fromNodeId)} y ${nameOf(conn.toNodeId)}.`,
        tip: isEn
          ? 'Clamp points are for mechanical supports only and do not carry fluids.'
          : 'Los puntos de sujeción son solo para pinzas y soportes mecánicos, no conducen fluidos.',
        nodeIds: [conn.fromNodeId, conn.toNodeId],
        connectionIds: [conn.id],
      });
    }
  }

  // 3. Process/vapor components & heated circuit analysis
  const components = getProcessComponents(graph);
  const heatedComponents = components.filter((comp) =>
    Array.from(comp).some((id) => graph.heatedNodeIds.has(id)),
  );
  const inHeatedCircuit = new Set<string>();
  for (const comp of heatedComponents) {
    for (const id of comp) inHeatedCircuit.add(id);
  }

  // 4. Condenser counter-current cooling water check & missing coolant check
  for (const node of nodes) {
    const def = lookup(node.type);
    if (!def?.meta?.isCondenser) continue;

    const ports = graph.portsByNode.get(node.id) ?? [];
    const coolantPorts = ports.filter(
      (p) => p.role === 'coolant-in' || p.role === 'coolant-out',
    );
    if (coolantPorts.length < 2) continue;

    const sortedByHeight = [...coolantPorts].sort((a, b) => a.worldY - b.worldY);
    const upperPort = sortedByHeight[0];
    const lowerPort = sortedByHeight[sortedByHeight.length - 1];

    const connsOnUpper = connections.filter(
      (c) =>
        (c.fromNodeId === node.id && c.fromPortId === upperPort.id) ||
        (c.toNodeId === node.id && c.toPortId === upperPort.id),
    );
    const connsOnLower = connections.filter(
      (c) =>
        (c.fromNodeId === node.id && c.fromPortId === lowerPort.id) ||
        (c.toNodeId === node.id && c.toPortId === lowerPort.id),
    );

    if (inHeatedCircuit.has(node.id) && connsOnUpper.length === 0 && connsOnLower.length === 0) {
      issues.push({
        id: `condenser-no-water-${node.id}`,
        severity: 'info',
        code: 'CONDENSER_NO_COOLANT',
        title: isEn
          ? 'Condenser without cooling water'
          : 'Refrigerante sin agua de enfriamiento',
        message: isEn
          ? `${nameOf(node.id)} is part of a heated setup but has no cooling water hoses connected.`
          : `${nameOf(node.id)} está conectado a un montaje calefaccionado pero no tiene mangueras de agua.`,
        tip: isEn
          ? 'Connect cold water inlet to the lower barb and warm water outlet to the upper barb.'
          : 'Conectá la entrada de agua fría en la oliva inferior y la salida de agua tibia en la superior.',
        nodeIds: [node.id],
        connectionIds: [],
      });
    }

    if (Math.abs(lowerPort.worldY - upperPort.worldY) > 6) {
      const coldEntersUpper = connsOnUpper.some((c) => {
        const enteringUpper =
          (c.toNodeId === node.id && c.toPortId === upperPort.id && c.flowDirection !== 'reverse') ||
          (c.fromNodeId === node.id && c.fromPortId === upperPort.id && c.flowDirection === 'reverse');
        const otherId = c.fromNodeId === node.id ? c.toNodeId : c.fromNodeId;
        const otherIsWaterSource = otherId
          ? Boolean(lookup(graph.nodeMap.get(otherId)?.type ?? '')?.meta?.isWaterSource)
          : false;
        return (enteringUpper && c.fluid === 'water-cold') || (otherIsWaterSource && c.fluid !== 'water-hot');
      });

      const hotExitsLower = connsOnLower.some((c) => {
        const leavingLower =
          (c.fromNodeId === node.id && c.fromPortId === lowerPort.id && c.flowDirection !== 'reverse') ||
          (c.toNodeId === node.id && c.toPortId === lowerPort.id && c.flowDirection === 'reverse');
        return leavingLower && c.fluid === 'water-hot';
      });

      if (coldEntersUpper || hotExitsLower) {
        const involvedConns = [...connsOnUpper, ...connsOnLower].map((c) => c.id);
        issues.push({
          id: `condenser-countercurrent-${node.id}`,
          severity: 'warning',
          code: 'CONDENSER_COUNTERCURRENT',
          title: isEn
            ? 'Reversed cooling water (not counter-current)'
            : 'Agua de refrigeración invertida (no contracorriente)',
          message: isEn
            ? `In ${nameOf(node.id)}, cold water enters at the upper port instead of the lower port.`
            : `En ${nameOf(node.id)}, el agua fría está ingresando por la toma superior en lugar de la inferior.`,
          tip: isEn
            ? 'Feed cold water into the lower barb and drain from the upper barb so the jacket fills completely without air pockets and maximizes counter-current heat transfer.'
            : 'Conectá la entrada de agua fría en la toma inferior y la salida en la superior: así la camisa se llena por completo sin bolsas de aire y maximiza el intercambio en contracorriente.',
          nodeIds: [node.id],
          connectionIds: Array.from(new Set(involvedConns)),
        });
      }
    }
  }

  // 5. Safety check: Closed heated system (overpressure risk!)
  for (const comp of heatedComponents) {
    const compIds = Array.from(comp);
    let hasVentOrOpenPath = false;

    for (const id of compIds) {
      const node = graph.nodeMap.get(id);
      if (!node) continue;
      const def = lookup(node.type);

      if (def?.meta?.isOpenTop || def?.meta?.isVent || def?.meta?.isVacuumSource) {
        hasVentOrOpenPath = true;
        break;
      }
      if (node.type === 'valve' && node.params.variant === 'relief') {
        hasVentOrOpenPath = true;
        break;
      }

      const ports = graph.portsByNode.get(id) ?? [];
      for (const p of ports) {
        if (p.kind === 'clamp' || p.role === 'coolant-in' || p.role === 'coolant-out') continue;
        if (!graph.occupiedPorts.has(portKey(id, p.id))) {
          hasVentOrOpenPath = true;
          break;
        }
      }
      if (hasVentOrOpenPath) break;
    }

    if (!hasVentOrOpenPath && compIds.length >= 2) {
      issues.push({
        id: `closed-heated-${compIds.sort().join('-')}`,
        severity: 'error',
        code: 'CLOSED_HEATED_SYSTEM',
        title: isEn
          ? 'Closed heated system (overpressure hazard)'
          : 'Sistema cerrado bajo calentamiento (riesgo de sobrepresión)',
        message: isEn
          ? `The heated circuit (${compIds.slice(0, 3).map(nameOf).join(', ')}${compIds.length > 3 ? '…' : ''}) is completely sealed with no atmospheric vent or pressure relief.`
          : `El circuito calefaccionado (${compIds.slice(0, 3).map(nameOf).join(', ')}${compIds.length > 3 ? '…' : ''}) está completamente sellado sin salida a atmósfera ni alivio.`,
        tip: isEn
          ? 'Never heat a completely closed glass apparatus. Leave the condenser top open, attach a drying tube / bubbler, or add a relief valve.'
          : 'Nunca se debe calentar un equipo de vidrio totalmente cerrado. Dejá abierta la boca superior del refrigerante, colocá un tubo desecador/burbujeador o usá una válvula de alivio.',
        nodeIds: compIds,
        connectionIds: [],
      });
    }
  }

  // 6. Open unintended neck on heated distillation head or multi-neck flask
  for (const comp of heatedComponents) {
    if (comp.size < 2) continue;
    for (const id of comp) {
      const node = graph.nodeMap.get(id);
      if (!node) continue;
      const isMultiNeckFlask = node.type === 'round-flask' && (node.params.necks ?? 1) > 1;
      const isDistHead =
        node.type === 'adapter' &&
        (node.params.variant === 'distillation-head' || node.params.variant === 'claisen');
      if (!isMultiNeckFlask && !isDistHead) continue;

      const ports = graph.portsByNode.get(id) ?? [];
      const openFemaleJoints = ports.filter(
        (p) => p.kind === 'ground-joint-female' && !graph.occupiedPorts.has(portKey(id, p.id)),
      );
      if (openFemaleJoints.length > 0) {
        issues.push({
          id: `open-neck-${id}`,
          severity: 'warning',
          code: 'HEATED_OPEN_NECK',
          title: isEn
            ? 'Open ground joint on heated apparatus'
            : 'Boca esmerilada abierta en equipo calefaccionado',
          message: isEn
            ? `${nameOf(id)} has ${openFemaleJoints.length} unstoppered neck(s) (${openFemaleJoints.map((p) => p.label).join(', ')}) while heated.`
            : `${nameOf(id)} tiene ${openFemaleJoints.length} boca(s) sin tapar (${openFemaleJoints.map((p) => p.label).join(', ')}) mientras el sistema se calienta.`,
          tip: isEn
            ? 'Insert a thermometer or ground-glass stopper to prevent hot vapor leaks.'
            : 'Colocá un termómetro o un tapón esmerilado para evitar fugas de vapor por esa boca.',
          nodeIds: [id],
          connectionIds: [],
        });
      }
    }
  }

  // 7. Addition funnel vacuum-lock check (standard dropping funnel stoppered while closed)
  for (const node of nodes) {
    const def = lookup(node.type);
    if (!def?.meta?.isAdditionFunnel) continue;
    if (node.params.variant === 'standard' && (node.params.valveOpen ?? 0) > 0) {
      const topOccupiedByStopper = graph.physicalMates.some((m) => {
        const isTop =
          (m.portA.nodeId === node.id && m.portA.id === 'top') ||
          (m.portB.nodeId === node.id && m.portB.id === 'top');
        if (!isTop) return false;
        const otherId = m.portA.nodeId === node.id ? m.portB.nodeId : m.portA.nodeId;
        return Boolean(lookup(graph.nodeMap.get(otherId)?.type ?? '')?.meta?.isStopper);
      });
      if (topOccupiedByStopper || node.params.hasStopper) {
        issues.push({
          id: `funnel-lock-${node.id}`,
          severity: 'warning',
          code: 'ADDITION_FUNNEL_VACUUM_LOCK',
          title: isEn
            ? 'Stoppered addition funnel without pressure equalization'
            : 'Embudo de adición tapado sin compensación de presión',
          message: isEn
            ? `${nameOf(node.id)} is in standard mode with its stopper closed while the stopcock is open.`
            : `${nameOf(node.id)} está en modo estándar con tapón colocado mientras su llave está abierta.`,
          tip: isEn
            ? 'Draining creates internal vacuum and stops dripping. Switch to Pressure-Equalizing mode or remove the top stopper.'
            : 'Al descender el líquido se genera vacío interno e impide el goteo. Cambiá a "Compensación de presión" o retirá el tapón superior.',
          nodeIds: [node.id],
          connectionIds: [],
        });
      }
    }
  }

  // 8. Cold trap protection tip when vacuum pump connects to heated/Schlenk circuit
  for (const comp of components) {
    const ids = Array.from(comp);
    const vacPumps = ids.filter((id) => lookup(graph.nodeMap.get(id)?.type ?? '')?.meta?.isVacuumSource);
    if (vacPumps.length === 0) continue;
    const hasHeatedOrSchlenk = ids.some((id) => {
      const n = graph.nodeMap.get(id);
      return graph.heatedNodeIds.has(id) || n?.type === 'schlenk-line' || n?.type === 'rotavap';
    });
    const hasColdTrap = ids.some((id) => lookup(graph.nodeMap.get(id)?.type ?? '')?.meta?.isColdTrap);
    if (hasHeatedOrSchlenk && !hasColdTrap) {
      issues.push({
        id: `vac-coldtrap-${vacPumps[0]}`,
        severity: 'info',
        code: 'VACUUM_NO_COLD_TRAP',
        title: isEn
          ? 'Vacuum pump without protective cold trap'
          : 'Bomba de vacío sin trampa fría protectora',
        message: isEn
          ? `${nameOf(vacPumps[0])} is connected to a vapor/solvent circuit without an intermediate cold trap (Dewar).`
          : `${nameOf(vacPumps[0])} está conectada a un circuito con vapores/solventes sin una trampa fría (Dewar) intermedia.`,
        tip: isEn
          ? 'In vacuum distillation or Schlenk lines, place a Cold Trap / Dewar before the pump to condense vapors and protect the pump.'
          : 'En destilación al vacío o líneas Schlenk se recomienda intercalar una "Trampa fría / Dewar" antes de la bomba para condensar vapores y proteger el aceite/diafragma.',
        nodeIds: vacPumps,
        connectionIds: [],
      });
    }
  }

  // 9. High-pressure gas cylinder without regulator directly feeding glassware
  for (const conn of connections) {
    if (!conn.toNodeId) continue;
    const nFrom = graph.nodeMap.get(conn.fromNodeId);
    const nTo = graph.nodeMap.get(conn.toNodeId);
    if (!nFrom || !nTo) continue;
    const dFrom = lookup(nFrom.type);
    const dTo = lookup(nTo.type);

    const checkCyl = (cyl: EquipmentNode, cylDef: ReturnType<CatalogLookup>, target: EquipmentNode) => {
      if (cylDef?.meta?.isGasCylinder && cyl.params.hasRegulator === false && target.type !== 'valve') {
        issues.push({
          id: `cyl-noreg-${conn.id}`,
          severity: 'warning',
          code: 'GAS_CYLINDER_NO_REGULATOR',
          title: isEn
            ? 'Gas cylinder without pressure regulator'
            : 'Cilindro de gas sin manorreductor',
          message: isEn
            ? `${nameOf(cyl.id)} directly feeds ${nameOf(target.id)} without a pressure regulator.`
            : `${nameOf(cyl.id)} alimenta directamente a ${nameOf(target.id)} sin regulador de presión.`,
          tip: isEn
            ? 'Enable the pressure regulator in the cylinder properties or insert a regulating valve before glassware.'
            : 'Activá el manorreductor en las propiedades del cilindro o intercalá una válvula reguladora antes de alimentar equipos de vidrio.',
          nodeIds: [cyl.id, target.id],
          connectionIds: [conn.id],
        });
      }
    };
    checkCyl(nFrom, dFrom, nTo);
    checkCyl(nTo, dTo, nFrom);
  }

  // 10. Pump or water source feeding into a closed valve
  for (const conn of connections) {
    if (!conn.toNodeId) continue;
    const nFrom = graph.nodeMap.get(conn.fromNodeId);
    const nTo = graph.nodeMap.get(conn.toNodeId);
    if (!nFrom || !nTo) continue;

    const dFrom = lookup(nFrom.type);
    const dTo = lookup(nTo.type);

    const checkPair = (
      driver: EquipmentNode,
      driverDef: ReturnType<CatalogLookup>,
      target: EquipmentNode,
      targetDef: ReturnType<CatalogLookup>,
    ) => {
      if (
        (driverDef?.meta?.isPump || driverDef?.meta?.isWaterSource) &&
        driver.params.isOn !== false &&
        targetDef?.meta?.isValve &&
        target.params.variant !== 'relief' &&
        (target.params.valveOpen ?? 100) === 0
      ) {
        issues.push({
          id: `blocked-flow-${conn.id}`,
          severity: 'warning',
          code: 'BLOCKED_PUMP_FLOW',
          title: isEn ? 'Flow blocked by closed valve' : 'Flujo bloqueado por válvula cerrada',
          message: isEn
            ? `${nameOf(driver.id)} is running while pumping directly into closed valve "${nameOf(target.id)}" (0%).`
            : `${nameOf(driver.id)} está activa pero impulsa directamente hacia "${nameOf(target.id)}" cerrada (0 %).`,
          tip: isEn
            ? 'Open the valve in the inspector (50% or 100%) or turn off the pump to avoid line overpressure.'
            : 'Abrí la válvula desde el inspector (50 % o 100 %) o apagá la bomba para evitar sobrepresión en la línea.',
          nodeIds: [driver.id, target.id],
          connectionIds: [conn.id],
        });
      }
    };

    if (conn.flowDirection !== 'reverse') {
      checkPair(nFrom, dFrom, nTo, dTo);
    } else {
      checkPair(nTo, dTo, nFrom, dFrom);
    }
  }

  return issues;
}
