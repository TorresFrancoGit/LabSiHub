import type { EquipmentCategory, FluidType, PortKind } from '../types/scene';

export interface LocaleDict {
  app: {
    name: string;
    subtitle: string;
    defaultProjectName: string;
    copySuffix: string;
    newCompositePrompt: string;
    newCompositeDefault: string;
    compositeDesc: (count: number) => string;
  };
  categories: Record<EquipmentCategory, string>;
  categoryShort: Record<EquipmentCategory, string>;
  tools: {
    select: string;
    pan: string;
    connect: string;
    text: string;
    arrow: string;
    line: string;
    rect: string;
    ellipse: string;
    zone: string;
  };
  fluids: Record<FluidType, { label: string; color: string }>;
  ports: Record<PortKind, string>;
  actions: {
    undo: string;
    redo: string;
    delete: string;
    duplicate: string;
    group: string;
    ungroup: string;
    saveAsCustom: string;
    export: string;
    bom: string;
    templates: string;
    validate: string;
    animateFlow: string;
    showPorts: string;
    snapGrid: string;
    fitView: string;
    clearCanvas: string;
    newCustomPiece: string;
    importProject: string;
    saveProject: string;
    projects: string;
    share: string;
    assessment: string;
    cancel: string;
    close: string;
  };
  toolbar: {
    hideCatalog: string;
    showCatalog: string;
    projectNameAria: string;
    switchLight: string;
    switchDark: string;
    templatesTip: string;
    validateLabel: string;
    validateTip: string;
    bomTip: string;
    exportTip: string;
    projectsLabel: string;
    projectsTip: string;
    shareLabel: string;
    shareTip: string;
    assessmentLabel: string;
    assessmentTip: string;
    langTip: string;
  };
  sidebar: {
    tabEquipment: string;
    tabTemplates: string;
    tabCustom: string;
    searchEquipmentPlaceholder: string;
    allCategories: string;
    noMatchesTitle: string;
    noMatchesBody: string;
    searchTemplatesPlaceholder: string;
    allTemplates: string;
    catDist: string;
    catLab: string;
    catBio: string;
    catOps: string;
    catChallenge: string;
    levelAll: string;
    levelSimple: string;
    levelMedia: string;
    levelCompleja: string;
    saveSelection: string;
    emptyCustomTitle: string;
    emptyCustomBody: string;
    deleteCustomTip: string;
    portsCount: string;
    compositeKind: string;
  };
  inspector: {
    tabProperties: string;
    tabValidation: string;
    closePanel: string;
    nothingSelected: string;
    nothingSelectedHint: string;
    errorsWord: string;
    warningsWord: string;
    tipsWord: string;
    suggestion: string;
    selectAndEdit: string;
    label: string;
    show: string;
    labelPlaceholder: string;
    equipmentParams: string;
    orientationScale: string;
    rotation: string;
    rotateLeft30: string;
    condenserAngle: string;
    resetOrientation: string;
    rotateRight30: string;
    mirrorH: string;
    mirrorV: string;
    mirrorHTip: string;
    mirrorVTip: string;
    visualScale: string;
    bringFront: string;
    sendBack: string;
    connectionHeader: string;
    hoseOrPipe: string;
    fluidType: string;
    routeStyle: string;
    routeBezier: string;
    routeOrtho: string;
    routeStraight: string;
    flowDir: string;
    flowForward: string;
    flowReverse: string;
    flowBi: string;
    flowNone: string;
    lineLabel: string;
    lineLabelPlaceholder: string;
    animatedFlow: string;
    deleteConnection: string;
    annotationHeader: string;
    text: string;
    strokeColor: string;
    fillColor: string;
    fillTransparent: string;
    fillSky: string;
    fillTeal: string;
    fillAmber: string;
    fillViolet: string;
    fillWhite: string;
    fontSize: string;
    dashedStroke: string;
    deleteAnnotation: string;
    multiSelection: string;
    selectedCount: string;
    textPlaceholder: string;
  };
  bottomBar: {
    zoomLevel: string;
    fitAll: string;
    fitSelection: string;
    zoomOut: string;
    zoomIn: string;
    zoomPresetsTip: string;
    fitAllTip: string;
    minimapTip: string;
    magnet: string;
    magnetTip: string;
    ports: string;
    portsTip: string;
    flow: string;
    flowTip: string;
    gridDots: string;
    gridLines: string;
    gridNone: string;
    gridTipPrefix: string;
    snap: string;
    snapTip: string;
    clearConfirm: string;
    clearTip: string;
  };
  minimap: {
    title: string;
    eqSuffix: string;
  };
  canvas: {
    stickyHintStart: string;
    stickyHintEnd: string;
    snapOk: string;
    snapBad: string;
    rotateLeft15: string;
    rotateRight15: string;
    mirrorSingleH: string;
    mirrorGroupH: string;
    mirrorSingleV: string;
    mirrorGroupV: string;
    duplicateTip: string;
    deleteTip: string;
    newLabelDefault: string;
    processStageDefault: string;
  };
  welcome: {
    title: string;
    subtitle: (catalogCount: number, templateCount: number) => string;
    quickAccess: string;
    quickSteam: string;
    quickBio: string;
    quickPlant: string;
    quickChallenge: string;
  };
  templatesModal: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    all: string;
    dist: string;
    lab: string;
    bio: string;
    ops: string;
    challenge: string;
    levelLabel: string;
    levelAll: string;
    simple: string;
    media: string;
    compleja: string;
    equipmentWord: string;
    connectionsWord: string;
  };
  bomModal: {
    title: string;
    subtitle: string;
    empty: string;
    colQty: string;
    colEquipment: string;
    colCategory: string;
    colSpec: string;
    copiedMd: string;
    copyMd: string;
    downloadCsv: string;
    unitSingular: string;
    unitPlural: string;
  };
  exportModal: {
    title: string;
    subtitle: string;
    imageSection: string;
    bgWhite: string;
    bgPaper: string;
    bgDark: string;
    bgTransparent: string;
    pngResolution: string;
    includeGrid: string;
    downloadSvg: string;
    downloadPng: string;
    shareSection: string;
    shareDesc: string;
    copyShareLink: string;
    shareCopied: string;
    shareUrlChars: string;
    shareLongWarning: string;
    projectFileSection: string;
    projectFileDesc: string;
    saveJson: string;
    openJson: string;
    svgDone: string;
    pngDone: (scale: number) => string;
    jsonDone: string;
    loadedMsg: (name: string) => string;
    errNoSvg: string;
    errEmpty: string;
  };
  customModal: {
    title: string;
    subtitle: string;
    starterGlass: string;
    starterModule: string;
    starterColumn: string;
    importSvg: string;
    clickToAddPort: string;
    nextPortConfig: string;
    dirUp: string;
    dirDown: string;
    dirLeft: string;
    dirRight: string;
    portLabelPlaceholder: string;
    plainRim: string;
    pieceName: string;
    pieceNamePlaceholder: string;
    widthPx: string;
    heightPx: string;
    shortDesc: string;
    shortDescPlaceholder: string;
    svgCode: string;
    placedPorts: string;
    noPortsYet: string;
    saveOnly: string;
    saveAndInsert: string;
    defaultName: string;
    defaultPortLabel: string;
  };
  projectsModal: {
    title: string;
    subtitle: string;
    storageBadge: string;
    newProjectPlaceholder: string;
    createBtn: string;
    activeBadge: string;
    open: string;
    duplicate: string;
    rename: string;
    delete: string;
    deleteConfirm: (name: string) => string;
    equipmentWord: string;
    connectionsWord: string;
    updatedLabel: string;
    customCountBadge: (count: number) => string;
    migratedNotice: string;
  };
  shareBanner: {
    viewingLabel: string;
    saveCopy: string;
    backToMine: string;
    copiedToast: string;
    invalidLinkError: string;
    emptySceneError: string;
    savedCopyToast: string;
  };
  assessmentModal: {
    title: string;
    subtitle: string;
    studentName: string;
    studentPlaceholder: string;
    assignment: string;
    assignmentPlaceholder: string;
    commission: string;
    commissionPlaceholder: string;
    criteriaTitle: string;
    observationsTitle: string;
    noObservations: string;
    locateOnCanvas: string;
    loadChallenge: string;
    printPdf: string;
    downloadHtml: string;
    emptyHint: string;
    downloadedMsg: string;
    popupBlockedMsg: string;
    errorsWord: string;
    warningsWord: string;
    tipsWord: string;
  };
  validation: {
    okTitle: string;
    okDescription: string;
    emptyTitle: string;
    emptyDescription: string;
  };
}

export const es: LocaleDict = {
  app: {
    name: 'LabSiHub',
    subtitle: 'Simulador de Montajes de Laboratorio y Operaciones Unitarias',
    defaultProjectName: 'Montaje sin título',
    copySuffix: '(copia)',
    newCompositePrompt: 'Nombre para guardar esta selección en "Propias":',
    newCompositeDefault: 'Ensamble propio',
    compositeDesc: (count) => `Pieza compuesta de ${count} elemento(s)`,
  },
  categories: {
    glassware: 'Vidriería básica y volumétrica',
    distillation: 'Destilación, síntesis y extracción',
    separation: 'Filtración, cromatografía y trampas',
    support: 'Soportes, calor y suministros',
    measurement: 'Medición, analítica y seguridad',
    process: 'Operaciones unitarias (ISO 10628)',
    custom: 'Mis piezas',
  },
  categoryShort: {
    glassware: 'Vidriería',
    distillation: 'Síntesis',
    separation: 'Separación',
    support: 'Soportes',
    measurement: 'Analítica',
    process: 'Procesos',
    custom: 'Propias',
  },
  tools: {
    select: 'Seleccionar (V)',
    pan: 'Desplazar lienzo (H / Espacio)',
    connect: 'Conectar manguera / tubería (C)',
    text: 'Texto / Etiqueta (T)',
    arrow: 'Flecha de anotación (A)',
    line: 'Línea (L)',
    rect: 'Rectángulo (R)',
    ellipse: 'Elipse (O)',
    zone: 'Zona / Etapa de proceso (Z)',
  },
  fluids: {
    'water-cold': { label: 'Agua fría (refrigerante)', color: '#0284c7' },
    'water-hot': { label: 'Agua tibia / salida', color: '#f97316' },
    vapor: { label: 'Vapor', color: '#8b5cf6' },
    condensate: { label: 'Condensado / destilado', color: '#06b6d4' },
    vacuum: { label: 'Vacío', color: '#475569' },
    process: { label: 'Corriente de proceso', color: '#0d9488' },
    gas: { label: 'Gas / atmósfera inerte', color: '#eab308' },
    generic: { label: 'Conexión genérica', color: '#334155' },
  },
  ports: {
    'ground-joint-male': 'Esmerilado macho',
    'ground-joint-female': 'Esmerilado hembra',
    'hose-barb': 'Oliva / manguera',
    'process-in': 'Entrada de proceso',
    'process-out': 'Salida de proceso',
    'process-bi': 'Conexión de proceso',
    probe: 'Puerto de sonda / termómetro',
    clamp: 'Sujeción / pinza',
  },
  actions: {
    undo: 'Deshacer',
    redo: 'Rehacer',
    delete: 'Eliminar',
    duplicate: 'Duplicar',
    group: 'Agrupar',
    ungroup: 'Desagrupar',
    saveAsCustom: 'Guardar como pieza propia',
    export: 'Exportar',
    bom: 'Materiales',
    templates: 'Plantillas',
    validate: 'Validar montaje',
    animateFlow: 'Flujo animado',
    showPorts: 'Mostrar puertos',
    snapGrid: 'Ajustar a grilla',
    fitView: 'Encuadrar todo',
    clearCanvas: 'Limpiar lienzo',
    newCustomPiece: 'Crear pieza personalizada',
    importProject: 'Abrir .labsihub.json',
    saveProject: 'Guardar proyecto',
    projects: 'Mis proyectos',
    share: 'Compartir enlace',
    assessment: 'Evaluación',
    cancel: 'Cancelar',
    close: 'Cerrar',
  },
  toolbar: {
    hideCatalog: 'Ocultar catálogo',
    showCatalog: 'Mostrar catálogo',
    projectNameAria: 'Nombre del proyecto',
    switchLight: 'Cambiar a modo claro',
    switchDark: 'Cambiar a modo oscuro',
    templatesTip: 'Cargar plantilla de laboratorio u operación unitaria',
    validateLabel: 'Validar',
    validateTip: 'Analizar acoples, flujos y seguridad del montaje',
    bomTip: 'Ver lista automática de materiales',
    exportTip: 'Exportar a SVG, PNG, enlace compartido o archivo JSON',
    projectsLabel: 'Proyectos',
    projectsTip: 'Gestionar Mis proyectos guardados en IndexedDB',
    shareLabel: 'Compartir',
    shareTip: 'Copiar enlace comprimido del montaje actual (sin servidor)',
    assessmentLabel: 'Evaluación',
    assessmentTip: 'Modo Evaluación con puntaje (0–100) e informe entregable',
    langTip: 'Cambiar idioma (Español / English)',
  },
  sidebar: {
    tabEquipment: 'Equipos',
    tabTemplates: 'Plantillas',
    tabCustom: 'Propias',
    searchEquipmentPlaceholder: 'Vidrio, PTFE, cerámica, biorreactor...',
    allCategories: 'Todos',
    noMatchesTitle: 'Sin coincidencias',
    noMatchesBody: 'Probá con otro término o creá una pieza en la pestaña "Propias".',
    searchTemplatesPlaceholder: 'Buscar arrastre, biorreactor, RO...',
    allTemplates: 'Todas',
    catDist: 'Destilación',
    catLab: 'Lab.',
    catBio: 'Bio',
    catOps: 'Op. Unit.',
    catChallenge: 'Retos',
    levelAll: 'Nivel: Todos',
    levelSimple: 'Simple',
    levelMedia: 'Media',
    levelCompleja: 'Compleja',
    saveSelection: 'Guardar selección actual',
    emptyCustomTitle: 'Todavía no creaste piezas propias',
    emptyCustomBody:
      'Podés importar o dibujar un SVG con puertos propios, o agrupar elementos del lienzo para reutilizarlos.',
    deleteCustomTip: 'Eliminar pieza de mi biblioteca',
    portsCount: 'puerto(s)',
    compositeKind: 'Compuesta',
  },
  inspector: {
    tabProperties: 'Propiedades',
    tabValidation: 'Validación',
    closePanel: 'Cerrar panel',
    nothingSelected: 'Nada seleccionado',
    nothingSelectedHint:
      'Hacé clic sobre un equipo, manguera o anotación en el lienzo para ajustar sus parámetros.',
    errorsWord: 'error(es)',
    warningsWord: 'advertencia(s)',
    tipsWord: 'tip(s)',
    suggestion: 'Sugerencia: ',
    selectAndEdit: 'Seleccionar y editar →',
    label: 'Etiqueta',
    show: 'Mostrar',
    labelPlaceholder: 'Ej. Balón 250 mL, R-101...',
    equipmentParams: 'Parámetros del equipo',
    orientationScale: 'Orientación y escala',
    rotation: 'Rotación',
    rotateLeft30: 'Rotar -30°',
    condenserAngle: 'Ángulo refrigerante (-60°)',
    resetOrientation: 'Restablecer orientación (0° sin espejado)',
    rotateRight30: 'Rotar +30°',
    mirrorH: 'Espejar H',
    mirrorV: 'Espejar V',
    mirrorHTip: 'Espejar horizontalmente (atajo X)',
    mirrorVTip: 'Espejar verticalmente (atajo Y)',
    visualScale: 'Escala visual',
    bringFront: 'Traer al frente',
    sendBack: 'Enviar al fondo',
    connectionHeader: 'Conexión / Flujo',
    hoseOrPipe: 'Manguera o tubería',
    fluidType: 'Tipo de fluido',
    routeStyle: 'Estilo de trazado',
    routeBezier: 'Manguera flexible (curva suave)',
    routeOrtho: 'Tubería técnica (ortogonal 90°)',
    routeStraight: 'Línea recta',
    flowDir: 'Sentido de flujo',
    flowForward: 'Origen → Destino',
    flowReverse: 'Destino → Origen (invertir)',
    flowBi: 'Bidireccional',
    flowNone: 'Sin indicador de flujo',
    lineLabel: 'Etiqueta sobre la línea',
    lineLabelPlaceholder: 'Ej. Agua 15 °C, Vapor...',
    animatedFlow: 'Flujo animado',
    deleteConnection: 'Eliminar conexión',
    annotationHeader: 'Anotación / Forma libre',
    text: 'Texto',
    strokeColor: 'Color línea/texto',
    fillColor: 'Relleno',
    fillTransparent: 'Transparente',
    fillSky: 'Celeste suave',
    fillTeal: 'Verde agua',
    fillAmber: 'Ámbar suave',
    fillViolet: 'Violeta suave',
    fillWhite: 'Blanco sólido',
    fontSize: 'Tamaño fuente',
    dashedStroke: 'Trazo punteado',
    deleteAnnotation: 'Eliminar anotación',
    multiSelection: 'Selección múltiple',
    selectedCount: 'elemento(s) seleccionados',
    textPlaceholder: 'Ej. Etanol, HCl 0,1 M...',
  },
  bottomBar: {
    zoomLevel: 'Nivel de zoom',
    fitAll: 'Encuadrar todo',
    fitSelection: 'Encuadrar selección',
    zoomOut: 'Alejar (Ctrl -)',
    zoomIn: 'Acercar (Ctrl +)',
    zoomPresetsTip: 'Controles y preajustes de zoom (Ctrl 0 para 100 %)',
    fitAllTip: 'Encuadrar montaje completo (Shift+1)',
    minimapTip: 'Mostrar u ocultar mini-mapa de navegación',
    magnet: 'Imán',
    magnetTip: 'Encastre magnético de esmerilados y puertos (Alt desactiva temporalmente)',
    ports: 'Puertos',
    portsTip: 'Mostrar u ocultar todos los puertos de conexión',
    flow: 'Flujo',
    flowTip: 'Activar o pausar animación de flujos',
    gridDots: 'Puntos',
    gridLines: 'Cuadrícula',
    gridNone: 'Sin grilla',
    gridTipPrefix: 'Cambiar grilla (actual:',
    snap: 'Snap',
    snapTip: 'Ajustar posiciones a la grilla de 20 px',
    clearConfirm: '¿Limpiar todos los elementos del lienzo? (Podés deshacer con Ctrl+Z)',
    clearTip: 'Limpiar lienzo',
  },
  minimap: {
    title: 'Mini-mapa',
    eqSuffix: 'eq.',
  },
  canvas: {
    stickyHintStart: 'Hacé clic en otro puerto para conectar ·',
    stickyHintEnd: 'para cancelar',
    snapOk: 'Acople',
    snapBad: 'Acople incompatible',
    rotateLeft15: 'Rotar -15° (Q)',
    rotateRight15: 'Rotar +15° (E)',
    mirrorSingleH: 'Espejar horizontalmente (X)',
    mirrorGroupH: 'Espejar grupo horizontalmente (X)',
    mirrorSingleV: 'Espejar verticalmente (Y)',
    mirrorGroupV: 'Espejar grupo verticalmente (Y)',
    duplicateTip: 'Duplicar (Ctrl+D)',
    deleteTip: 'Eliminar (Supr)',
    newLabelDefault: 'Nueva etiqueta',
    processStageDefault: 'ETAPA DE PROCESO',
  },
  welcome: {
    title: 'Bienvenido a LabSiHub',
    subtitle: (catalogCount, templateCount) =>
      `${catalogCount} equipos paramétricos (vidrio, plástico, cerámica e ISO 10628) y ${templateCount} plantillas listas para clases, guías e informes.`,
    quickAccess: 'Accesos rápidos a plantillas',
    quickSteam: 'Destilación por arrastre de vapor',
    quickBio: 'Biorreactor agitado aerobio (STR)',
    quickPlant: 'Proceso: Intercambiador + Reactor + Columna',
    quickChallenge: 'Desafío de clase: ¡Encontrá los 3 errores!',
  },
  templatesModal: {
    title: 'Plantillas de montajes y operaciones unitarias',
    subtitle: 'Partí de un montaje armado y personalizalo libremente en el lienzo.',
    searchPlaceholder: 'Buscar arrastre de vapor, biorreactor, ósmosis inversa, Kjeldahl, Schlenk...',
    all: 'Todas',
    dist: 'Destilaciones',
    lab: 'Laboratorio y síntesis',
    bio: 'Biorreactores',
    ops: 'Operaciones unitarias',
    challenge: 'Desafíos didácticos',
    levelLabel: 'Nivel:',
    levelAll: 'Todos',
    simple: 'Simple',
    media: 'Media',
    compleja: 'Compleja',
    equipmentWord: 'equipos',
    connectionsWord: 'conexiones',
  },
  bomModal: {
    title: 'Lista de materiales y equipos',
    subtitle: 'Generada automáticamente a partir de los equipos presentes en el lienzo.',
    empty: 'No hay equipos en el lienzo todavía.',
    colQty: 'Cant.',
    colEquipment: 'Equipo',
    colCategory: 'Categoría',
    colSpec: 'Especificación',
    copiedMd: '¡Copiado en Markdown!',
    copyMd: 'Copiar tabla (Markdown)',
    downloadCsv: 'Descargar CSV',
    unitSingular: 'unidad',
    unitPlural: 'unidades',
  },
  exportModal: {
    title: 'Exportar, Compartir y Proyecto',
    subtitle:
      'Descargá tu montaje para informes, guías, presentaciones o compartilo con un enlace directo.',
    imageSection: 'Imagen / Vectorial (SVG y PNG)',
    bgWhite: 'Blanco',
    bgPaper: 'Papel',
    bgDark: 'Oscuro',
    bgTransparent: 'Transparente',
    pngResolution: 'Resolución PNG',
    includeGrid: 'Incluir grilla técnica de fondo',
    downloadSvg: 'Descargar SVG',
    downloadPng: 'Descargar PNG',
    shareSection: 'Compartir por enlace (sin servidor)',
    shareDesc:
      'Comprime el montaje activo dentro de la URL (#share=...) para enviarlo a alumnos o colegas y que puedan abrirlo o guardar una copia.',
    copyShareLink: 'Copiar enlace compartible',
    shareCopied: '¡Enlace copiado al portapapeles!',
    shareUrlChars: 'caracteres',
    shareLongWarning:
      'El montaje es extenso; si el enlace supera los límites de algún mensajero, exportá el archivo .labsihub.json.',
    projectFileSection: 'Archivo editable de proyecto (.labsihub.json)',
    projectFileDesc:
      'Guarda el montaje completo y tus piezas personalizadas para seguir editando o compartir consignas en clase.',
    saveJson: 'Guardar .json',
    openJson: 'Abrir archivo...',
    svgDone: 'Archivo SVG descargado correctamente.',
    pngDone: (scale) => `Imagen PNG (${scale}x) descargada correctamente.`,
    jsonDone: 'Proyecto .labsihub.json guardado.',
    loadedMsg: (name) => `Proyecto "${name}" cargado.`,
    errNoSvg: 'Lienzo SVG no disponible.',
    errEmpty: 'Agregá al menos un equipo o anotación antes de exportar.',
  },
  customModal: {
    title: 'Constructor de pieza no tradicional / personalizada',
    subtitle:
      'Elegí una base, pegá o importá un SVG y hacé clic sobre el dibujo para ubicar puertos de conexión.',
    starterGlass: 'Recipiente de vidrio',
    starterModule: 'Equipo / Módulo técnico',
    starterColumn: 'Columna / Cartucho',
    importSvg: 'Importar .svg',
    clickToAddPort: 'Hacé clic sobre la figura para agregar un puerto',
    nextPortConfig: 'Configuración del próximo puerto al hacer clic:',
    dirUp: 'Dirección: Arriba (270°)',
    dirDown: 'Dirección: Abajo (90°)',
    dirLeft: 'Dirección: Izquierda (180°)',
    dirRight: 'Dirección: Derecha (0°)',
    portLabelPlaceholder: 'Etiqueta puerto',
    plainRim: 'Boca lisa',
    pieceName: 'Nombre de la pieza',
    pieceNamePlaceholder: 'Ej. Reactor fotoquímico, Celda electroquímica...',
    widthPx: 'Ancho (px)',
    heightPx: 'Alto (px)',
    shortDesc: 'Descripción breve (opcional)',
    shortDescPlaceholder: 'Uso en laboratorio o práctica',
    svgCode: 'Código SVG interno (editable)',
    placedPorts: 'Puertos colocados',
    noPortsYet: 'Sin puertos todavía. Hacé clic en la vista previa.',
    saveOnly: 'Guardar en Mis piezas',
    saveAndInsert: 'Guardar e insertar en lienzo',
    defaultName: 'Equipo personalizado',
    defaultPortLabel: 'Puerto',
  },
  projectsModal: {
    title: 'Mis proyectos locales',
    subtitle:
      'Administrá múltiples montajes en almacenamiento local IndexedDB sin límite de 5 MB.',
    storageBadge: 'IndexedDB local',
    newProjectPlaceholder: 'Nombre del nuevo proyecto...',
    createBtn: 'Nuevo proyecto',
    activeBadge: 'Activo',
    open: 'Abrir',
    duplicate: 'Duplicar',
    rename: 'Renombrar',
    delete: 'Eliminar',
    deleteConfirm: (name) => `¿Eliminar permanentemente el proyecto "${name}"?`,
    equipmentWord: 'equipos',
    connectionsWord: 'conexiones',
    updatedLabel: 'Actualizado',
    customCountBadge: (count) => `${count} pieza(s) propia(s) en biblioteca`,
    migratedNotice: 'Tu montaje anterior de localStorage se migró automáticamente a IndexedDB.',
  },
  shareBanner: {
    viewingLabel: 'Viendo montaje compartido:',
    saveCopy: 'Guardar copia en mis proyectos',
    backToMine: 'Volver a mi proyecto',
    copiedToast: '¡Enlace compartible copiado al portapapeles!',
    invalidLinkError: 'No se pudo abrir el enlace compartido (formato inválido o incompleto).',
    emptySceneError: 'Agregá al menos un equipo o anotación antes de generar un enlace compartible.',
    savedCopyToast: 'Copia guardada en Mis proyectos.',
  },
  assessmentModal: {
    title: 'Modo Evaluación y Entrega de Práctica',
    subtitle:
      'Puntaje automático (0–100) basado en el validador de física, acoples y seguridad + informe descargable.',
    studentName: 'Nombre del alumno/a (opcional)',
    studentPlaceholder: 'Ej. Lucía Fernández',
    assignment: 'Consigna / Práctica (opcional)',
    assignmentPlaceholder: 'Ej. TP N° 3 — Destilación simple y seguridad',
    commission: 'Comisión / Curso (opcional)',
    commissionPlaceholder: 'Ej. Comisión B · Turno Mañana',
    criteriaTitle: 'Desglose por criterios',
    observationsTitle: 'Observaciones técnicas detectadas',
    noObservations: '¡Sin observaciones! El montaje cumple todos los criterios evaluados.',
    locateOnCanvas: 'Ubicar en el lienzo →',
    loadChallenge: 'Cargar desafío didáctico (3 errores)',
    printPdf: 'Imprimir / Guardar PDF',
    downloadHtml: 'Descargar informe (.html)',
    emptyHint:
      'Agregá equipos al lienzo o cargá el desafío didáctico para evaluar un montaje.',
    downloadedMsg: 'Informe de entrega descargado (.html).',
    popupBlockedMsg:
      'El navegador bloqueó la ventana de impresión; se descargó el informe en HTML para que lo abras e imprimas.',
    errorsWord: 'error(es)',
    warningsWord: 'advertencia(s)',
    tipsWord: 'tip(s)',
  },
  validation: {
    okTitle: 'Montaje sin observaciones',
    okDescription:
      'No se detectaron conflictos de acoples, normas de esmerilado, flujo ni alertas de seguridad en el circuito actual.',
    emptyTitle: 'Lienzo vacío',
    emptyDescription:
      'Agregá equipos desde el catálogo o cargá una plantilla para analizar conexiones y flujos.',
  },
};

export const dict: LocaleDict = es;
