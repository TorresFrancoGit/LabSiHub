# LabSiHub

Aplicación web local-first (**React + Vite + TypeScript**) para diseñar, simular visualmente y validar montajes de laboratorio y diagramas de operaciones unitarias en un lienzo libre inspirado en Excalidraw.

🌐 **Producción:** https://labsihub.vercel.app

## Características principales

- **Lienzo vectorial infinito (SVG técnico *smooth*) con Modo Claro y Modo Oscuro:**
  - Tema claro/oscuro persistente con tokens SVG adaptativos y exportación independiente de fondo (blanco, papel técnico, oscuro o transparente).
  - **Sistema de zoom avanzado (15 % – 400 %):** zoom suave al cursor y gestos de trackpad, botones centrados, popover con slider y presets (`25 %`–`300 %`), atajos (`Ctrl+`, `Ctrl-`, `Ctrl+0`, `Shift+1` encuadrar todo, `Shift+2` encuadrar selección) y **mini-mapa interactivo** de navegación.
  - Selección múltiple, agrupación, capas, rotación directa sobre el lienzo, **espejado horizontal (`X`) y vertical (`Y`)** para equipos individuales o grupos completos con barra flotante sobre el lienzo, anotaciones redimensionables, historial Undo/Redo y autoguardado en `localStorage`.
- **Catálogo exhaustivo y paramétrico (105 equipos, 180+ variantes) en vidrio, plástico (PP/HDPE/PTFE), cerámica/porcelana, metal, bioprocesos e ISO 10628:**
  - *Vidriería básica, plásticos y cerámica:* balón fondo redondo (1–3 bocas), matraz de fondo plano (Florencia), balón periforme, Erlenmeyer, vaso, probeta, bureta, matraz aforado, pipetas (aforada/Mohr/Pasteur/micropipeta), microplaca 96 pocillos (ELISA/PCR), Kitasato, embudos (simple/Büchner/Hirsch/decantación), frascos GL45/ámbar/piseta, gotero/pesafiltro, cápsula/crisol/cristalizador/Petri, desecador, tubo de Thiele, picnómetro/viscosímetro de Ostwald, jeringa de gases, gradilla con tubos, bidón HDPE con canilla, tubos Falcon/Eppendorf, vaso/crisol/buzo PTFE, jarra PP, mortero con pilón y placa de toque de porcelana.
  - *Destilación, síntesis y extracción:* refrigerantes (Liebig, Allihn, Graham, Dimroth, dedo frío), columnas de fraccionamiento (Vigreux, rellena, platos), cabezales/adaptadores (3 vías, Claisen, alargadera de vacío, codo 75°/90°/105°, colector múltiple "Vaca" de 3 fracciones, entrada de gas con llave PTFE, splash head, reductor/ampliador), cabezal camino corto, aparato Clevenger, generador de vapor, sublimador al vacío, Soxhlet, Dean-Stark, embudo de adición compensado, línea Schlenk, matraz Schlenk, Kjeldahl, tubo desecador y rotavapor.
  - *Filtración, cromatografía y trampas:* rampa de filtración múltiple 3x, purificador de agua Ultrapura Milli-Q/destilador, columna Flash, cámara TLC, trampa fría/Dewar, frasco Drechsel, burbujeador de aceite, aparato de Kipp, filtro de jeringa/vial HPLC, crisol Gooch y centrífuga de laboratorio.
  - *Soportes, calor, suministros y analítica:* soporte universal, pinzas/aros, manta, plancha agitadora, agitador magnético compacto/vórtex/shaker orbital, baño ultrasónico 40 kHz, bomba peristáltica/jeringa, estación de seguridad (ducha/lavaojos/extintor), mechero Bunsen, baño térmico, baño de hielo, agitador mecánico superior, termómetro/sonda digital, bomba de vacío, toma de agua, cilindros de gas con manorreductor, trípode, Lab Jack, espátula/barquilla/pinza/propipeta, balanza analítica, pH-metro, refractómetro Abbe/polarímetro/punto de fusión, espectrofotómetro UV-Vis, GC/HPLC, campana, estufa, mufla y autoclave.
  - *Biorreactores y operaciones unitarias (ISO 10628):* biorreactores (STR aerobio, Airlift, fotobiorreactor), digestor anaerobio de biogás / reactor de membrana MBR, liofilizador (Freeze Dryer), filtro estéril 0,22 µm, columna de destilación/absorción, columna de extracción L-L, columna de adsorción/resinas, intercambiadores de calor (carcasa/tubos, placas, doble tubo, aeroenfriador), rehervidor Kettle/termosifón/condensador barométrico, reactores (CSTR, Batch, PFR, lecho fijo, lecho fluidizado), bombas/compresores/eyectores, válvulas, tanques/flash/esféricos/silos, ciclón, filtro prensa, filtro de mangas/scrubber/ESP, clarificador, centrífuga, secadores (rotatorio/spray), evaporador, cristalizador, torre de enfriamiento, horno/caldera, molino/trituradora/tamiz, membranas RO/UF, mezclador/cinta/tornillo, divisor/trampa de vapor, extrusora e instrumentación P&ID.
- **56 plantillas fijas editables** con filtro por categoría y **nivel de complejidad (`Simple` / `Media` / `Compleja`)**: prácticas introductorias, 9 destilaciones, laboratorios y síntesis, bioprocesos, operaciones unitarias ISO 10628 y desafíos didácticos.
- **Compatibilidad real, físicas y validación didáctica:** esmerilados **ASTM E-676**, **ISO 383/DIN 12242** y **esféricos** con alertas en 3 niveles, alineación coaxial de ángulos en acoples, detección de derrame por gravedad en recipientes invertidos, pendiente invertida en refrigerantes, convección térmica direccional en calefactores, contracorriente en refrigerantes, sistema cerrado bajo calentamiento, bloqueo por vacío en embudos, trampa fría y manorreductor.
- **Piezas no tradicionales y exportación:** constructor visual de SVG con puertos por clic, guardado de selecciones compuestas, lista automática de materiales (BOM en Markdown/CSV) y exportación a **SVG**, **PNG (1x–3x)** y **`.labsihub.json`**.

## Desarrollo y pruebas

```bash
npm install
npm test
npm run dev
npm run build
```

## Licencia

Distribuido bajo la licencia [MIT](./LICENSE).
