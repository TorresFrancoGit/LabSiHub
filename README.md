# LabSiHub

Aplicación web local-first (**React + Vite + TypeScript**) para diseñar, simular visualmente y validar montajes de laboratorio y diagramas de operaciones unitarias en un lienzo libre inspirado en Excalidraw.

🌐 **Producción:** https://labsihub.vercel.app

## Características principales

- **Lienzo vectorial infinito (SVG técnico *smooth*) con Modo Claro y Modo Oscuro:**
  - Tema claro/oscuro persistente con tokens SVG adaptativos y exportación independiente de fondo (blanco, papel técnico, oscuro o transparente).
  - **Sistema de zoom avanzado (15 % – 400 %):** zoom suave al cursor y gestos de trackpad, botones centrados, popover con slider y presets (`25 %`–`300 %`), atajos (`Ctrl+`, `Ctrl-`, `Ctrl+0`, `Shift+1` encuadrar todo, `Shift+2` encuadrar selección) y **mini-mapa interactivo** de navegación.
  - Selección múltiple, agrupación, capas, rotación directa sobre el lienzo, anotaciones redimensionables, historial Undo/Redo y autoguardado en `localStorage`.
- **Catálogo exhaustivo y paramétrico (80+ equipos, 150+ variantes) en vidrio, plástico (PP/HDPE/PTFE), cerámica/porcelana, metal, bioprocesos e ISO 10628:**
  - *Vidriería básica, plásticos y cerámica:* balón fondo redondo (1–3 bocas), Erlenmeyer, vaso, probeta, bureta, matraz aforado, pipetas (aforada/Mohr/Pasteur/micropipeta), Kitasato, embudos (simple/Büchner/Hirsch/decantación), frascos GL45/ámbar/piseta, gotero/pesafiltro, cápsula/crisol/cristalizador/Petri, desecador, tubo de Thiele, picnómetro/viscosímetro de Ostwald, jeringa de gases, gradilla con tubos, bidón HDPE con canilla, tubos Falcon/Eppendorf, vaso/crisol/buzo PTFE, jarra PP, mortero con pilón y placa de toque de porcelana.
  - *Destilación, síntesis y extracción:* refrigerantes (Liebig, Allihn, Graham, Dimroth, dedo frío), columnas de fraccionamiento (Vigreux, rellena, platos), cabezales/adaptadores (3 vías, Claisen, alargadera de vacío, splash head, reductor/ampliador), cabezal camino corto, aparato Clevenger, generador de vapor, sublimador al vacío, Soxhlet, Dean-Stark, embudo de adición compensado, línea Schlenk, matraz Schlenk, Kjeldahl, tubo desecador y rotavapor.
  - *Filtración, cromatografía y trampas:* columna Flash, cámara TLC, trampa fría/Dewar, frasco Drechsel, burbujeador de aceite, aparato de Kipp, filtro de jeringa/vial HPLC, crisol Gooch y centrífuga de laboratorio.
  - *Soportes, calor, suministros y analítica:* soporte universal, pinzas/aros, manta, plancha agitadora, mechero Bunsen, baño térmico, baño de hielo, agitador mecánico superior, termómetro/sonda digital, bomba de vacío, toma de agua, cilindros de gas con manorreductor, trípode, Lab Jack, espátula/barquilla/pinza/propipeta, balanza analítica, pH-metro, espectrofotómetro UV-Vis, GC/HPLC, campana, estufa, mufla y autoclave.
  - *Biorreactores y operaciones unitarias (ISO 10628):* biorreactores (STR aerobio, Airlift, fotobiorreactor), filtro estéril 0,22 µm, columna de destilación/absorción, columna de extracción L-L, columna de adsorción/resinas, intercambiadores de calor (carcasa/tubos, placas, doble tubo, aeroenfriador), reactores (CSTR, Batch, PFR, lecho fijo, lecho fluidizado), bombas/compresores/eyectores, válvulas, tanques/flash/esféricos/silos, ciclón, filtro prensa, filtro de mangas/scrubber/ESP, clarificador, centrífuga, secadores (rotatorio/spray), evaporador, cristalizador, torre de enfriamiento, horno/caldera, molino/trituradora/tamiz, membranas RO/UF, mezclador/cinta/tornillo, divisor/trampa de vapor, extrusora e instrumentación P&ID.
- **40 plantillas fijas editables** clasificadas por *Destilaciones* (simple, fraccionada, arrastre de vapor, vacío, camino corto, Clevenger, extractiva, Flash), *Laboratorio y síntesis*, *Biorreactores*, *Operaciones unitarias* y *Desafíos didácticos*.
- **Compatibilidad real y validación didáctica:** esmerilados **ASTM E-676**, **ISO 383/DIN 12242** y **esféricos** con alertas en 3 niveles, adaptadores reductores, contracorriente en refrigerantes, sistema cerrado bajo calentamiento, bloqueo por vacío en embudos, trampa fría y manorreductor.
- **Piezas no tradicionales y exportación:** constructor visual de SVG con puertos por clic, guardado de selecciones compuestas, lista automática de materiales (BOM en Markdown/CSV) y exportación a **SVG**, **PNG (1x–3x)** y **`.labsihub.json`**.

## Desarrollo y pruebas

```bash
npm install
npm test
npm run dev
npm run build
```
