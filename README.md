# LabSiHub

Aplicación web local-first (**React + Vite + TypeScript**) para diseñar, simular visualmente y validar montajes de laboratorio y diagramas de operaciones unitarias en un lienzo libre inspirado en Excalidraw.

## Características principales

- **Lienzo vectorial infinito (SVG técnico *smooth*):** pan y zoom centrados en el cursor, selección múltiple, agrupación, capas, rotación directa sobre el lienzo, anotaciones redimensionables, historial Undo/Redo y persistencia automática en `localStorage`.
- **Catálogo completo y paramétrico (55+ equipos, 100+ variantes) en 6 categorías:**
  - *Vidriería básica y volumétrica:* balón de fondo redondo (1–3 bocas), Erlenmeyer, vaso de precipitados, probeta, bureta, matraz aforado, pipetas (aforada/graduada/Pasteur/micropipeta), Kitasato, embudos (simple, Büchner, Hirsch, decantación bifásico), frascos GL45/ámbar/piseta, cápsulas/crisoles/cristalizador/Petri, desecador, tubos y tapones.
  - *Destilación, síntesis y extracción:* refrigerantes (Liebig, Allihn, Graham, Dimroth, dedo frío), columnas de fraccionamiento (Vigreux, rellena, platos), cabezales/adaptadores (3 vías, Claisen, alargadera de vacío, splash head, reductor/ampliador), Soxhlet, Dean-Stark, embudo de adición compensado, línea Schlenk, matraz Schlenk, Kjeldahl, tubo desecador y rotavapor.
  - *Filtración, cromatografía y trampas:* columna Flash, cámara TLC, trampa fría/Dewar criogénico, frasco lavador Drechsel, burbujeador de aceite y centrífuga de laboratorio.
  - *Soportes, calor y suministros:* soporte universal, pinzas/aros, manta calefactora, plancha agitadora, mechero Bunsen, baño térmico, baño de hielo, agitador mecánico superior, termómetro/sonda digital, bomba de vacío, toma de agua, cilindros de gas con manorreductor, trípode y Lab Jack.
  - *Medición, analítica y seguridad:* balanza analítica, pH-metro/conductímetro, espectrofotómetro UV-Vis, cromatógrafo GC/HPLC, estufa, mufla, autoclave y campana de extracción.
  - *Operaciones unitarias (ISO 10628):* columna de destilación/absorción, intercambiadores de calor (carcasa y tubos, placas, doble tubo, aeroenfriador), reactores (CSTR, Batch, PFR, lecho fijo, lecho fluidizado), bombas/compresores/eyectores, válvulas, tanques/flash/esféricos/silos, ciclón, filtro prensa, centrífuga, secadores, evaporador, cristalizador, torre de enfriamiento, horno/caldera, molino/trituradora/tamiz, unidad de membranas RO/UF, mezclador/transportadores e instrumentación P&ID.
- **Compatibilidad real y validación didáctica:**
  - Esmerilados **ASTM E-676** (`14/20`, `19/22`, `24/40`, `29/42`, `34/45`), **ISO 383 / DIN 12242** (`10/19`, `14/23`, `19/26`, `24/29`, `29/32`), **esféricos** (`S18/9`, `S28/15`) y boca lisa.
  - Encastre magnético con diagnóstico en 3 niveles (compatible, alerta por distinta norma de longitud ASTM vs ISO, incompatible), adaptadores reductores reales, agua en contracorriente en refrigerantes, alerta de sistema cerrado bajo calentamiento, bloqueo por vacío en embudos, trampa fría en vacío y manorreductor en cilindros de gas.
- **Piezas no tradicionales:** constructor visual de SVG con colocación de puertos por clic y guardado de selecciones compuestas en *Propias*.
- **Utilidades docentes y exportación:** 10 plantillas editables (incluyendo desafío didáctico con errores), lista automática de materiales (BOM en Markdown/CSV), exportación a **SVG**, **PNG (1x–3x)** y proyectos **`.labsihub.json`**.

## Desarrollo local

```bash
npm install
npm run dev
```

## Pruebas y build

```bash
npm test
npm run build
```
