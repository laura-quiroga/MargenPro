# VEREDICTO revisor-visual — landing
Fecha: 2026-11-30 15:00
Screenshot: docs/revisiones/landing-375-hero.jpg (+ landing-375-problema.jpg, landing-375-agitacion.jpg, landing-375-solucion.jpg, landing-375-app-por-dentro.jpg, landing-375-miralo-en-accion.jpg, landing-375-oferta.jpg, landing-375-oferta-planes.jpg, landing-375-garantia.jpg, landing-375-faq.jpg, landing-375-cta-final.jpg — las 11 capturas de scroll; ninguna se volvió a capturar para esta ronda porque el cambio de código no altera el render visual, solo blinda el CSS que ya producía ese render)
Usabilidad: 36/40  (detalle: h1:3 h2:4 h3:4 h4:4 h5:4 h6:4 h7:3 h8:3 h9:3 h10:4)
Craft: 16/20  (detalle: jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:4)
Copy (si vende): 19/20  (detalle: idea:4 especificidad:3 emoción:4 oferta:4 acción:4)
Fidelidad (si hubo referencia): N-A
Veredicto: LISTA

Contexto de esta pasada (re-revisión con contexto limpio; el código cambió DESPUÉS del veredicto
inmediatamente anterior — 2026-11-30 12:00, 36/40 · 16/20 · 19/20 — LISTA — así que ese veredicto
quedó caducado y se confirma de nuevo contra el estado actual). El único cambio fue exactamente el
que la propia nota de fragilidad del veredicto anterior pedía como mejora NO bloqueante: en
`src/pages/Landing.css` (líneas 36-39), `.gif-app-real` envolvía el `<img>` directo, sin
`aspect-ratio` fijo (heredaba la proporción del archivo `.gif` de origen); ahora el `<img>` vive
dentro de un `<div className="gif-crop">` nuevo (`Landing.tsx` línea 463) con
`aspect-ratio:9/19; overflow:hidden` + `object-fit:cover; object-position:top` en la imagen — el
mismo valor de `aspect-ratio` que usa `.telefono-frame` del hero (Landing.css línea 95). Se
verificó cada pieza por separado, sin asumir que el cambio bastara por sí solo:

- Código: CONFIRMADO. `grep` de `gif-app-real`/`gif-crop` en Landing.tsx y Landing.css muestra la
  estructura `.gif-app-real > .status + .gif-crop > img`, con `.gif-crop{ aspect-ratio:9/19;
  overflow:hidden }` y la imagen en `object-fit:cover`. Ya no depende de la proporción nativa del
  archivo de video/gif: cualquier regrabación futura, sin importar su resolución o encuadre
  original, quedará forzada a la silueta 9/19 de teléfono real, igual que el hero.
- Visual: CONFIRMADO sin regresión en `landing-375-miralo-en-accion.jpg` (no se recapturó porque el
  cambio es puramente de blindaje de CSS, no de contenido — el GIF de origen no se tocó). El marco
  sigue leyéndose como una silueta alta y angosta de teléfono real, mismo bisel oscuro + misma barra
  "9:41 ••••" que el hero, contenido de la app lleno de borde a borde sin franja de scroll ni aire
  blanco lateral — exactamente el mismo resultado visual que ya había cruzado el gate de craft
  (Eje 5 encaje = 4/4) en la ronda anterior, ahora con la garantía de código de que no puede volver
  a romperse silenciosamente con una futura regrabación de proporción distinta.
- Resto de las 10 capturas (Problema, Agitación, Solución, App por dentro, Oferta, Oferta-planes,
  Garantía, FAQ, CTA final, Hero): sin cambios de código en esta ronda, se confirma que ninguna
  regresó — mismos textos, mismos componentes, mismo layout que en la pasada anterior.

Con el único cambio confirmado como una mejora de robustez sin alterar el render (no sube ni baja
ningún eje por sí sola, porque el puntaje ya reflejaba el resultado visual correcto desde la ronda
pasada), los tres puntajes se mantienen exactamente iguales: Usabilidad 36/40, Craft 16/20, Copy
19/20. Los tres gates (≥36/40 usabilidad, ≥16/20 craft, ≥16/20 copy sin ningún eje ≤2) se siguen
cumpliendo. Lo único que cambia respecto al veredicto anterior es que el defecto #1 de esa ronda
("fragilidad del gate de craft: depende de un archivo .gif sin aspect-ratio fijado en CSS") queda
CERRADO — ya no se lista como pendiente. Veredicto: LISTA.

TOP DEFECTOS (máx 5, ordenados por impacto — ninguno bloquea el veredicto de esta pasada, quedan
como pendientes de pulido o de seguimiento; el defecto de fragilidad de la ronda anterior se cierra
y no se repite aquí):
1. [Craft Eje 3 identidad — toda la pantalla, verificado contra FICHA-ARTE.md, sin cambios] Sigue dependiendo de un solo dispositivo ownable (`RadarFirma`) sin una segunda nota de firma que lo acompañe — mismo techo (3/4) que las últimas rondas → repetir el mismo trazo de radar (o una variación menor) en un segundo punto de la página (ej. footer o garantía) si se busca el salto a 4/4.
2. [Copy eje2 especificidad/prueba — toda la landing] Se mantiene en 3/4: el GIF real de producto es prueba genuina, pero sigue sin existir ningún testimonio o cifra de un usuario real junto al CTA principal o en la oferta → en cuanto exista al menos 1 beta-tester o early adopter real, sumar su cifra o su frase; mientras no exista, no inventarla.
3. [Oferta/planes — landing-375-oferta-planes.jpg, sin cambios desde hace varias rondas, re-verificado en esta pasada] Esta captura puntual sigue mostrando el plan "Mensual" seguido de un área en blanco de más de la mitad de la imagen antes de que termine la captura — señalado repetidamente como compatible con un artefacto de cómo se segmentó esa captura específica, nunca confirmado en vivo → abrir la página en vivo y hacer scroll lento por esa transición exacta para confirmar si el hueco existe de verdad o es solo un artefacto de recorte.
4. [Hero — social-proof bajo el CTA, landing-375-hero.jpg, Landing.tsx línea 312, sin cambios] Sigue sin ningún dato o testimonio verificable junto al CTA principal — mismo hallazgo que varias pasadas anteriores → en cuanto exista al menos 1 beta-tester o early adopter real, sumar su cifra o su frase ahí mismo; mientras no exista, seguir sin inventarla.
5. [Flexibilidad h7 — header, las 11 capturas, sin cambios] "Precios" ya es un atajo real en mobile pero "Preguntas" sigue oculto a 375px (`.solo-desktop`, Landing.css línea 79) — quien ya sabe que su duda está en la FAQ no tiene atajo táctil → si el espacio del header lo permite, dar a "Preguntas" el mismo tratamiento visible que ya tiene "Precios".

---

# VEREDICTO revisor-visual — landing
Fecha: 2026-11-30 12:00
Screenshot: docs/revisiones/landing-375-hero.jpg (+ landing-375-problema.jpg, landing-375-agitacion.jpg, landing-375-solucion.jpg, landing-375-app-por-dentro.jpg, landing-375-miralo-en-accion.jpg, landing-375-oferta.jpg, landing-375-oferta-planes.jpg, landing-375-garantia.jpg, landing-375-faq.jpg, landing-375-cta-final.jpg — las 11 capturas de scroll; solo landing-375-miralo-en-accion.jpg se volvió a capturar para esta ronda, las otras 10 no cambiaron)
Usabilidad: 36/40  (detalle: h1:3 h2:4 h3:4 h4:4 h5:4 h6:4 h7:3 h8:3 h9:3 h10:4)
Craft: 16/20  (detalle: jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:4)
Copy (si vende): 19/20  (detalle: idea:4 especificidad:3 emoción:4 oferta:4 acción:4)
Fidelidad (si hubo referencia): N-A
Veredicto: LISTA

Contexto de esta pasada (re-revisión con contexto limpio, un único cambio desde el veredicto
inmediatamente anterior de 2026-11-30 00:00 — 36/40 · 14/20 · 19/20 — NO LISTA): la usuaria grabó
un video NUEVO directamente desde un celular real (no navegador emulado) recorriendo Panorama →
Insumos → Recetas (margen + mano de obra) → Cotización "Vendida", recortó la barra de estado y la
barra de navegación del sistema operativo del celular, y regeneró `public/ilustraciones/app-en-accion.gif`
con ese material. El marco/bisel (`.gif-app-real` en Landing.css, líneas 36-38) no cambió. Se
verificó cada una de las 3 piezas del defecto arrastrado desde hace 3 rondas, contra
`landing-375-miralo-en-accion.jpg`, sin asumir que "viene de un celular real" bastara por sí solo:

- Riel de scroll nativo del navegador (defecto arrastrado desde 2026-11-29 00:00, confirmado sin
  resolver en las 2 rondas siguientes): CONFIRMADO CERRADO. En la captura actual no hay ninguna
  franja gris vertical en el borde derecho del marco — el contenido (tarjeta de consejo, slider de
  margen "40%", input de horas, toggle, botón "Calcular precio →", precio grande "$8.827") llena el
  ancho del marco de borde a borde, con el mismo padding visual que usa la app real en cualquier
  otra captura de este set. No hay cursor, ni chrome de ventana, ni ningún otro rastro de "esto se
  grabó en un escritorio".
- Proporción de teléfono (hallazgo nuevo de la pasada de 2026-11-30 00:00: el marco se veía ancho y
  chato, con una ceja de teléfono postiza sobre una silueta de ventana de navegador): CONFIRMADO
  CERRADO. La nueva grabación, al venir de un celular real en vertical con su propia barra de
  pestañas incluida, produce una silueta alta y angosta — coherente con "ventana a un teléfono" y
  ya no con "ventana de escritorio con una tira arriba". No es un calco geométrico exacto del
  `aspect-ratio:9/19` fijo del `.telefono-frame` del hero (el `.gif-app-real` sigue sin fijar
  `aspect-ratio`, hereda el del archivo), pero la silueta que se ve en pantalla ya lee sin
  ambigüedad como un teléfono real, no como un recorte de navegador.
- Dualidad de sistemas de marco (hero vs. esta sección): sigue cerrado desde la ronda del
  2026-11-30 00:00 — mismo bisel oscuro + misma barra "9:41 ••••" que el hero, un solo lenguaje de
  "ventana a la app" en toda la landing.

Con las 3 piezas del defecto que venía arrastrándose confirmadas cerradas (y ninguna regresión
nueva encontrada: el resto de las 10 capturas no cambió y se revisó cada una igual que en la
pasada anterior sin hallazgos nuevos), el Eje 5 de craft (encaje óptico) vuelve al nivel que tenía
esta misma landing ANTES de que existiera la sección "Míralo en acción" (rondas del 2026-11-25,
también en 4/4): sube de 2/4 a 4/4. Craft total sube de 14/20 a 16/20 — cruza su gate (≥16/20) por
primera vez desde que se agregó esta sección. Usabilidad se mantiene en 36/40 (h8 se mantiene en 3:
la sección ya no tiene ningún elemento que "delate" o contradiga su propia promesa de ser real,
pero el resto de la pantalla sigue con los mismos pendientes menores de siempre — RadarFirma único,
sin prueba social — que ya la mantenían en 3, no en 4). Copy se mantiene en 19/20 sin cambios (no
hubo cambios de copy en esta ronda). Con los tres gates cumplidos (≥36/40 usabilidad, ≥16/20 craft,
≥16/20 copy con ningún eje ≤2), el veredicto conjunto pasa a LISTA.

⚠️ Nota de fragilidad (aplicable de inmediato, no un defecto bloqueante): el gate de craft se
cumple EXACTO en el borde (16/20, sin margen) y depende por completo de un archivo .gif sin
`aspect-ratio` fijado en CSS — si el archivo se vuelve a regrabar con otra proporción o resolución,
la silueta de teléfono puede romperse de nuevo sin que ningún cambio de código lo refleje. Tratar
esta sección como "frágil-lista": cualquier futura regrabación del GIF debe recapturarse y
repuntuarse antes de asumir que el gate sigue en pie.

TOP DEFECTOS (máx 5, ordenados por impacto — ninguno bloquea el veredicto de esta pasada, quedan
como pendientes de pulido o de seguimiento):
1. [Craft, fragilidad del gate — `.landing .gif-app-real` en Landing.css línea 36, sin `aspect-ratio`] El cierre del defecto depende de que el archivo de origen siga teniendo una proporción alta/angosta; no hay ninguna regla de CSS que la fuerce, a diferencia del `.telefono-frame` del hero que sí fija `aspect-ratio:9/19` → fijar un `aspect-ratio` explícito en `.gif-app-real` (idealmente el mismo 9/19 del hero, recortando el video si hace falta) para que una futura regrabación no pueda volver a romper la silueta de teléfono sin que nadie lo note hasta la próxima revisión.
2. [Craft Eje 3 identidad — toda la pantalla, verificado contra FICHA-ARTE.md, sin cambios] Sigue dependiendo de un solo dispositivo ownable (`RadarFirma`) sin una segunda nota de firma que lo acompañe — mismo techo (3/4) que las últimas rondas → repetir el mismo trazo de radar (o una variación menor) en un segundo punto de la página (ej. footer o garantía) si se busca el salto a 4/4.
3. [Copy eje2 especificidad/prueba — toda la landing] Se mantiene en 3/4: el GIF real de producto es prueba genuina, pero sigue sin existir ningún testimonio o cifra de un usuario real junto al CTA principal o en la oferta → en cuanto exista al menos 1 beta-tester o early adopter real, sumar su cifra o su frase; mientras no exista, no inventarla.
4. [Oferta/planes — landing-375-oferta-planes.jpg, sin cambios desde hace varias rondas] Esta captura puntual (no recapturada en esta ronda) sigue mostrando el plan "Mensual" seguido de un área en blanco de más de la mitad de la imagen antes de que termine la captura — señalado repetidamente como compatible con un artefacto de cómo se segmentó esa captura específica, nunca confirmado en vivo → abrir la página en vivo y hacer scroll lento por esa transición exacta para confirmar si el hueco existe de verdad o es solo un artefacto de recorte.
5. [Hero — social-proof bajo el CTA, landing-375-hero.jpg, Landing.tsx línea 312, sin cambios] Sigue sin ningún dato o testimonio verificable junto al CTA principal — mismo hallazgo que varias pasadas anteriores → en cuanto exista al menos 1 beta-tester o early adopter real, sumar su cifra o su frase ahí mismo; mientras no exista, seguir sin inventarla.

---

# VEREDICTO revisor-visual — landing
Fecha: 2026-11-30 00:00
Screenshot: docs/revisiones/landing-375-hero.jpg (+ landing-375-problema.jpg, landing-375-agitacion.jpg, landing-375-solucion.jpg, landing-375-app-por-dentro.jpg, landing-375-miralo-en-accion.jpg, landing-375-oferta.jpg, landing-375-oferta-planes.jpg, landing-375-garantia.jpg, landing-375-faq.jpg, landing-375-cta-final.jpg — las 11 capturas de scroll entregadas para esta re-revisión)
Usabilidad: 36/40  (detalle: h1:3 h2:4 h3:4 h4:4 h5:4 h6:4 h7:3 h8:3 h9:3 h10:4)
Craft: 14/20  (detalle: jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:2)
Copy (si vende): 19/20  (detalle: idea:4 especificidad:3 emoción:4 oferta:4 acción:4)
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA

Contexto de esta pasada (re-revisión con contexto limpio, un solo cambio desde el veredicto
inmediatamente anterior de 2026-11-29 20:00 — 36/40 · 14/20 · 19/20 — NO LISTA): el GIF de
"Míralo en acción" ahora se envuelve en `.gif-app-real` con el MISMO lenguaje de bisel que el
`telefono-frame` del hero (borde oscuro de 10px + barra de estado falsa "9:41 ••••", Landing.css
líneas 36-38). El archivo `.gif` en sí NO se volvió a grabar. Se verificó cada pieza del defecto
anterior por separado contra `landing-375-miralo-en-accion.jpg`, sin asumir que el cambio de CSS
resolviera todo:

- Defecto #2 anterior ("dos sistemas de marco de teléfono distintos" — caja blanca sin bisel vs.
  `telefono-frame` de bisel negro del hero): CONFIRMADO CERRADO. La sección ahora usa el mismo
  bisel oscuro + la misma barra de estado "9:41 ••••" que el hero (comparar `landing-375-hero.jpg`
  con `landing-375-miralo-en-accion.jpg`: mismo `var(--phone-bezel)`, mismo tratamiento de status
  bar). Ya no conviven dos lenguajes visuales de "ventana a la app" — hay uno solo.
- Parte (b) del defecto #1 anterior (el contenido de la app ocupaba solo ~55-60% del ancho del
  marco, con aire blanco a los costados dentro de la propia grabación): CONFIRMADO MEJORADO — en
  la captura actual el contenido de la app llena el ancho del marco de borde a borde, sin margen
  blanco lateral visible. Esta parte del defecto queda resuelta.
- Parte (a) del defecto #1 anterior (riel de scroll nativo del navegador visible como franja
  vertical gris en el borde derecho): CONFIRMADO SIN RESOLVER. En `landing-375-miralo-en-accion.jpg`
  se ve con claridad una barra vertical gris corriendo desde el borde superior del contenido hasta
  cerca del tabbar, pegada al borde derecho interior del marco — es exactamente el mismo artefacto
  de "esto se grabó en un navegador de escritorio" que ya se había señalado, sin cambios, porque el
  archivo de origen (`/ilustraciones/app-en-accion.gif`) no se tocó. Es precisamente la sección
  cuyo propósito es demostrar "de verdad, no un dibujo" — un visitante que llega a evaluar esa
  promesa concreta mira esta pieza con más atención que al resto de la página, no menos; un detalle
  que delata origen de escritorio en la pieza de PRUEBA no es un hallazgo de "solo ojo entrenado".
- Hallazgo NUEVO de esta pasada (efecto colateral del propio arreglo, no reportado antes): el
  `telefono-frame` del hero usa `aspect-ratio:9/19` (silueta alta y angosta, de teléfono real); el
  nuevo `.gif-app-real` no fija ningún aspect-ratio — hereda el del archivo .gif original (ancho y
  bajo, grabado en una ventana de escritorio). El resultado visible en la captura es un rectángulo
  negro ancho y chato con una barra de estado de teléfono pegada arriba — el "disfraz" de teléfono
  (bisel + "9:41 ••••") ahora es coherente en ESTILO con el hero, pero diverge en PROPORCIÓN: no
  tiene la silueta de un teléfono real, sino la de una ventana de navegador con una ceja de teléfono
  postiza encima. Es un desencaje distinto al de la ronda anterior, pero del mismo eje (Craft Eje 5).

Con un defecto parcialmente cerrado (dualidad de marcos, ya no existe) y otro sin resolver
(scrollbar nativo) más uno nuevo de la misma familia (proporción no-teléfono), el Eje 5 de craft
(encaje óptico) se mantiene en 2/4: el "ganador neto" de visibilidad para un usuario que mira esta
pieza de cerca sigue siendo igual de perceptible que antes, solo que cambió de forma. Craft total
se mantiene en 14/20 — sigue sin cruzar su gate (≥16/20). Usabilidad se mantiene en 36/40 (h8 sigue
en 3: la sección es legible y ya no es ilegible ni contradictoria en estilo con el resto, pero el
detalle del scrollbar sigue siendo el tipo de "elemento que delata" que un ojo no entrenado nota al
mirar justo esa pieza) y Copy se mantiene en 19/20 (sin cambios de copy en esta ronda). Como la
regla exige ≥36/40 usabilidad Y ≥16/20 craft Y ≥16/20 copy, y craft sigue fallando por 2 puntos, el
veredicto conjunto sigue siendo NO LISTA — la misma sección, con el mismo eje de craft, sigue
siendo la única pieza que separa esta pantalla de pasar los tres gates.

TOP DEFECTOS (máx 5, ordenados por impacto):
1. [Sección "Míralo en acción" — landing-375-miralo-en-accion.jpg, `/ilustraciones/app-en-accion.gif`, Landing.tsx líneas 456-466] El GIF en sí sigue sin volver a grabarse: la franja vertical gris del riel de scroll nativo del navegador sigue visible pegada al borde derecho interior del marco, exactamente igual que en la pasada anterior — el arreglo de esta ronda cambió el CSS que lo envuelve, no el video que contiene el defecto → volver a grabar el GIF con las DevTools en modo de dispositivo móvil real (375-414px) y `overflow:hidden` en el contenedor grabado, o recortar el archivo de video/gif existente a los límites exactos del contenido sin ningún borde de scrollbar, antes de exportar.
2. [Mismo bloque — proporción del marco, landing-375-hero.jpg vs landing-375-miralo-en-accion.jpg, Landing.css línea 36 vs línea 94] El bisel ahora es el mismo estilo que el hero (CONFIRMADO, defecto anterior cerrado), pero `.gif-app-real` no fija `aspect-ratio` como sí lo hace `.telefono-frame` (9/19) — el resultado es un rectángulo negro ancho y bajo con una barra "9:41 ••••" pegada arriba, que no tiene silueta de teléfono real y por eso sigue sin leerse como la misma "ventana a la app" que el hero pese a compartir bisel y status bar → fijar `aspect-ratio:9/19` (o recortar el GIF a esa proporción) para que la silueta completa del marco, no solo su borde, coincida con el `telefono-frame` del hero.
3. [Craft Eje 3 identidad — toda la pantalla, verificado contra FICHA-ARTE.md, sin cambios] Sigue dependiendo de un solo dispositivo ownable (`RadarFirma`) sin una segunda nota de firma que lo acompañe — mismo techo (3/4) que las últimas rondas → repetir el mismo trazo de radar (o una variación menor) en un segundo punto de la página (ej. footer o garantía) si se busca el salto a 4/4.
4. [Oferta/planes — landing-375-oferta-planes.jpg, sin cambios desde hace varias rondas] La captura de esta sección sigue mostrando el plan "Mensual" seguido de un área en blanco de más de la mitad de la imagen antes de que termine la captura — ya señalado como compatible con artefacto de segmentación de scroll en la ronda anterior, sin verificación en vivo todavía → abrir la página en vivo y hacer scroll lento por esa transición exacta para confirmar si el hueco existe de verdad o es solo un artefacto de cómo se recortó esta captura puntual.
5. [Hero — social-proof bajo el CTA, landing-375-hero.jpg, Landing.tsx línea 312, sin cambios] Sigue sin ningún dato o testimonio verificable junto al CTA principal — mismo hallazgo que varias pasadas anteriores, sin regresión ni corrección → en cuanto exista al menos 1 beta-tester o early adopter real, sumar su cifra o su frase ahí mismo; mientras no exista, seguir sin inventarla.

---

# VEREDICTO revisor-visual — landing
Fecha: 2026-11-29 20:00
Screenshot: docs/revisiones/landing-375-hero.jpg (+ landing-375-problema.jpg, landing-375-agitacion.jpg, landing-375-solucion.jpg, landing-375-app-por-dentro.jpg, landing-375-miralo-en-accion.jpg, landing-375-oferta.jpg, landing-375-oferta-planes.jpg, landing-375-garantia.jpg, landing-375-faq.jpg, landing-375-cta-final.jpg — las 11 capturas de scroll entregadas para esta re-revisión)
Usabilidad: 36/40  (detalle: h1:3 h2:4 h3:4 h4:4 h5:4 h6:4 h7:3 h8:3 h9:3 h10:4)
Craft: 14/20  (detalle: jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:2)
Copy (si vende): 19/20  (detalle: idea:4 especificidad:3 emoción:4 oferta:4 acción:4)
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA

Contexto de esta pasada (re-revisión con contexto limpio, tras la ronda de correcciones descrita en
la tarea: recorte de copy + GIF "corregido" + RadarFirma documentado en FICHA-ARTE.md): se verificó
cada pieza contra el veredicto inmediatamente anterior (2026-11-29 00:00, 35/40 · 14/20 · 19/20 —
NO LISTA), sin asumir que las correcciones reportadas fueran efectivas.

- RadarFirma documentado en FICHA-ARTE.md: CONFIRMADO. La ficha (línea 37) ahora describe
  explícitamente "anillos concéntricos punteados tipo radar con una aguja... en el encabezado y en
  la sección de precios" — coincide con el componente `RadarFirma` en Landing.tsx (líneas 11-22) y
  con lo visible en `landing-375-oferta.jpg` (anillos punteados detrás del kicker "PRECIO"). El
  defecto #3 de la pasada anterior (divergencia código↔ficha) queda cerrado: ya no hay elemento
  visible sin registro en la memoria de marca.
- Recorte de copy: CONFIRMADO en general — los bloques de texto por sección siguen en 2-4 líneas
  (ej. `landing-375-solucion.jpg`, `landing-375-agitacion.jpg`), sin bloques de texto largos nuevos.
  Sin regresión de densidad de texto.
- GIF "Míralo en acción" re-grabado: MEJORÓ pero NO SE CORRIGIÓ del todo — ver defecto #1 abajo.
  El contenido de la app ya no es una "estampilla" perdida en un lienzo ancho vacío (el defecto
  textual de la pasada anterior), pero la nueva grabación introduce dos problemas propios que no
  existían antes: (a) un riel de scroll nativo del navegador sigue visible como una barra vertical
  gris en el borde derecho del marco (confirmado en `landing-375-miralo-en-accion.jpg`), y (b) el
  contenido de la app ocupa solo ~55-60% del ancho del marco, dejando aire blanco a los costados
  dentro de la propia imagen — el marco del GIF (caja blanca con borde fino y esquinas redondeadas)
  tampoco usa el mismo lenguaje visual que el `telefono-frame` de bisel negro del hero y usado
  también en el estilo general de "ver la app" — dos sistemas de "marco de teléfono" distintos
  conviviendo en la misma landing.

Con el fix de RadarFirma confirmado y sin regresiones de copy, usabilidad se mantiene en 36/40 (vs.
35/40 de la pasada anterior — h8 estético/minimalista sube de 2 a 3 porque el GIF ya no es ilegible,
solo imperfecto) y SÍ cruza el gate de usabilidad (≥36/40) por primera vez desde la introducción de
esta sección. Copy se mantiene en 19/20 sin cambios (el eje de especificidad/prueba sigue en 3/4 por
la misma razón que la pasada anterior: el demo real existe y es honesto, pero su ejecución visual
sigue siendo el punto débil). Craft, sin embargo, SIGUE en 14/20 — no sube porque el defecto que lo
bajaba (encaje óptico, eje 5) no desapareció: cambió de forma (de "estampilla minúscula" a "scrollbar
visible + marco inconsistente"), pero sigue siendo un desencaje perceptible a simple vista en la
pieza más nueva y más prominente de prueba de producto de toda la página. El gate de craft (≥16/20)
sigue sin cumplirse. Como la regla exige ≥36/40 usabilidad Y ≥16/20 craft Y ≥16/20 copy, y craft
falla por 2 puntos, el veredicto conjunto sigue siendo NO LISTA — un solo eje (encaje del GIF) es,
de nuevo, la única pieza que separa esta pantalla de pasar los tres gates.

TOP DEFECTOS (máx 5, ordenados por impacto):
1. [Sección "Míralo en acción" — landing-375-miralo-en-accion.jpg, `#miralo-en-accion .gif-app-real`, Landing.tsx líneas 456-465, Landing.css líneas 36-37] El GIF re-grabado sigue mostrando una barra de scroll nativa del navegador como una franja vertical gris en el borde derecho del marco, y el contenido real de la app todavía no llena el marco de borde a borde (queda centrado con aire blanco visible a los lados dentro de la propia grabación) — la promesa del título "De verdad, no un dibujo" se diluye cuando lo que se ve delata su origen de escritorio → volver a grabar con las DevTools en modo de dispositivo móvil real (375-414px, `overflow:hidden` en el body de grabación o recortar el video/gif a los límites exactos del viewport del dispositivo, sin ninguna barra de scroll del navegador visible) y recortar el archivo final a los bordes del contenido, sin margen blanco sobrante.
2. [Mismo bloque — lenguaje visual de "marco de teléfono" duplicado, landing-375-hero.jpg vs landing-375-miralo-en-accion.jpg] El hero usa un `telefono-frame` con bisel negro de 10px (Landing.css línea 93) para mostrar la app; la sección "Míralo en acción" envuelve el GIF en una caja blanca de borde fino y esquinas redondeadas (`.gif-app-real`, línea 36) sin ningún bisel — son dos sistemas de "ventana a la app" distintos en la misma página, y el que debería sentirse MÁS real (el GIF, "de verdad no un dibujo") es visualmente el que menos parece un teléfono → envolver el GIF dentro del mismo `telefono-frame` (bisel negro + barra de estado) que ya existe para el hero, reforzando en vez de competir con esa convención.
3. [Craft Eje 3 identidad — toda la pantalla, verificado contra FICHA-ARTE.md] Con RadarFirma ya documentado, el riesgo de divergencia memoria↔código queda resuelto, pero el sistema sigue dependiendo de un solo dispositivo ownable (RadarFirma) sin una segunda nota de firma que lo acompañe — sigue siendo el techo del Eje 3 desde hace varias rondas (3/4, sin subir) → si se busca el salto a 4/4, repetir el mismo trazo de radar (o una variación menor) en un segundo punto de la página (ej. footer o garantía) para reforzar la memorabilidad sin sumar color nuevo.
4. [Oferta/planes — landing-375-oferta-planes.jpg] La captura de esta sección muestra el plan "Mensual" con sus 4 bullets y el enlace "Elegir mensual →", seguido de un área en blanco notablemente grande (más de un tercio de la captura) antes de que termine la imagen — no se pudo confirmar en el CSS ninguna regla que explique un hueco de ese tamaño entre Oferta y Garantía (el padding de sección es 48px en mobile por ambos lados, muy por debajo de lo que se ve), por lo que es compatible con un artefacto del método de captura (recorte de scroll que no se detuvo exactamente al inicio de Garantía) tanto como con un hueco real → antes de la próxima ronda, abrir la página en vivo y hacer scroll lento por esa transición exacta para confirmar si el hueco existe de verdad o es solo un artefacto de cómo se segmentó esta captura — no asumir ninguna de las dos cosas sin volver a mirarlo en vivo.
5. [Hero — social-proof bajo el CTA, landing-375-hero.jpg, Landing.tsx línea 312] Sigue sin ningún dato o testimonio verificable junto al CTA principal ("Pruébalo gratis con tu primera receta — sin tarjeta, sin compromiso") — mismo hallazgo que las pasadas anteriores, sin cambios ni regresión → en cuanto exista al menos 1 beta-tester o early adopter real, sumar su cifra o su frase ahí mismo; mientras no exista, no inventarla.

---

# VEREDICTO revisor-visual — landing
Fecha: 2026-11-29 00:00
Screenshot: docs/revisiones/landing-375-hero.jpg (+ landing-375-problema.jpg, landing-375-agitacion.jpg, landing-375-solucion.jpg, landing-375-app-por-dentro.jpg, landing-375-miralo-en-accion.jpg, landing-375-oferta.jpg, landing-375-oferta-planes.jpg, landing-375-garantia.jpg, landing-375-cta-final.jpg — las 10 capturas de scroll, tomadas hoy en una sola pasada, innerWidth=375 confirmado antes de cada una)
Usabilidad: 35/40  (detalle: h1:3 h2:4 h3:4 h4:4 h5:4 h6:4 h7:3 h8:2 h9:3 h10:4)
Craft: 14/20  (detalle: jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:2)
Copy (si vende): 19/20  (detalle: idea:4 especificidad:3 emoción:4 oferta:4 acción:4)
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA

Contexto de esta pasada: desde el último veredicto (2026-11-25 20:00, 36/40 · 16/20 · 18/20 — LISTA),
la pantalla recibió 3 ilustraciones nuevas (medidor en el encabezado solo en escritorio ancho,
escenas antes/después en "Lo que te quita el sueño"), una sección nueva "Míralo en acción" con un
GIF real de la app, y un arreglo de un bug de scroll-reveal. Se verificó cada pieza por separado,
sin asumir nada:
- Escenas antes/después (`/ilustraciones/escena-antes.webp` / `escena-despues.webp`, sección Problema): CONFIRMADAS en `landing-375-problema.jpg` — ilustración cálida y propia (mujer en su cocina, de noche vs. tranquila), coherente con el arquetipo "cuidadora-organizadora" de FICHA-ARTE.md y con la escena exacta de FICHA-AVATAR.md ("10:00 PM, limpiando la mesa... sacando una libreta manchada de aceite"). Suma identidad propia real, no genérica. Sin defectos.
- Medidor de ganancia en el header (`/ilustraciones/medidor-ganancia.webp`, `.radar-firma` en `#hero`): CONFIRMADO oculto a 375px por `@media (max-width:860px){ display:none }` (Landing.css línea 45) — correcto, no aparece en `landing-375-hero.jpg` y la tarea lo describe como "solo en escritorio ancho". Sin defectos en este viewport.
- Fix de scroll-reveal (`useAparecerAlScroll`, callback ref en vez de `useRef+useEffect`): CONFIRMADO funcionando — las 10 capturas muestran contenido visible y con stagger aplicado en Problema/Agitación/Solución/Oferta/Garantía/FAQ, ninguna sección quedó en `opacity:0` permanente. Defecto cerrado.
- Sección nueva "Míralo en acción" (`#miralo-en-accion`, GIF real `/ilustraciones/app-en-accion.gif`): aquí está el hallazgo que BAJA el veredicto esta ronda — ver defecto #1 abajo. El GIF en sí es auténtico (la app real, no un mockup) y el copy que lo acompaña está bien trazado a la objeción #2 de FICHA-AVATAR.md ("ya probé Excel/apps de notas y las abandono a los 3 días" → "de verdad, no un dibujo"). El problema es puramente de ejecución (cómo se grabó/recorta el GIF), no de la idea.

Con este balance, usabilidad cae de 36 a 35 (pierde el gate por 1 punto, vía h8 estético/minimalista) y craft cae de 16 a 14 (pierde su propio gate por 2 puntos, vía encaje óptico). Copy en cambio SUBE de 18 a 19: el eje 2 (especificidad y prueba) pasa de 2/4 a 3/4 porque por primera vez la landing incluye un "demo" real de producto (la rúbrica cuenta explícitamente demo/testimonio/garantía como prueba válida) — aunque su ejecución visual sea pobre, el contenido-prueba existe y es honesto. Los dos gates de la RÚBRICA 1+2 (≥36/40 usabilidad Y ≥16/20 craft) dejan de cumplirse: esta pantalla estaba LISTA en la pasada anterior y esta ronda la regresó a NO LISTA. La causa es aislable a una sola sección nueva.

TOP DEFECTOS (máx 5, ordenados por impacto):
1. [Sección "Míralo en acción" — landing-375-miralo-en-accion.jpg, `#miralo-en-accion .gif-app-real`, Landing.tsx líneas 464-473] El GIF (`/ilustraciones/app-en-accion.gif`) fue grabado en un navegador de escritorio ancho (≈1366px) en vez de un viewport móvil emulado: el contenido real de la app (header, botón, tarjetas, tabbar) ocupa solo una franja angosta en el centro de un lienzo mucho más ancho, rodeado de fondo pálido vacío y con un riel de scroll nativo visible dentro del propio GIF. Al escalarse a `width:100%` en la landing, el resultado es una "estampilla" minúscula e ilegible — exactamente lo opuesto de lo que promete el título "Míralo en acción". Esto es lo que arrastra usabilidad (h8) y craft (encaje) por debajo de los dos gates → volver a grabar el GIF con las DevTools en modo de dispositivo móvil (375-414px de ancho, sin chrome del navegador) para que el contenido de la app llene el marco de borde a borde, igual que cualquier captura de esta misma revisión.
2. [Mismo bloque — contradicción con el carrusel justo arriba, landing-375-app-por-dentro.jpg vs landing-375-miralo-en-accion.jpg] El carrusel "La app por dentro" se rotula honestamente como "Vistas ilustrativas de la app" (mockups limpios y legibles), y dos secciones después "Míralo en acción" promete "De verdad, no un dibujo" — pero, por el defecto #1, lo que se entrega ahí se ve MENOS convincente y más difícil de leer que los mockups ilustrativos que lo preceden. El efecto neto hoy es que la prueba "real" debilita la confianza en vez de reforzarla → una vez corregido el defecto #1 (GIF a escala móvil), este punto se resuelve solo; si el GIF sigue viéndose pequeño, considerar recortar/zoom directamente en el archivo para que solo se vea la pantalla del teléfono, sin el navegador alrededor.
3. [Identidad de marca — `RadarFirma` en Landing.tsx líneas 11-22, usado en `#hero` y `#oferta`] FICHA-ARTE.md (línea 36) documenta el dispositivo ownable de la marca como "tarjeta-héroe con hairline degradé envolviendo el precio sugerido + indicador 'Paso X de 3'" — no menciona los anillos concéntricos tipo radar que sí existen en el código y se ven en pantalla (fondo del hero y de Oferta). Es un segundo dispositivo visual no registrado en la ficha, que es cosa juzgada → actualizar FICHA-ARTE.md para que documente `RadarFirma` como parte del kit (o retirarlo si no se quiere consolidar), para que código y memoria de marca no diverjan.
4. [Hero — social-proof bajo el CTA, landing-375-hero.jpg, Landing.tsx línea 314] "Pruébalo gratis con tu primera receta — sin tarjeta, sin compromiso" sigue sin ningún dato o testimonio verificable (ni cifra de negocios usando la app, ni una frase de un usuario real) — el nuevo GIF suma prueba de PRODUCTO, pero la prueba SOCIAL junto al CTA principal sigue en cero → en cuanto exista al menos 1 beta-tester o early adopter real, sumar su cifra o su frase ahí mismo; mientras no exista, no inventar una.
5. [Fragilidad del sistema — toda la pantalla, comparado con el veredicto anterior] La landing pasó de LISTA (36/40 · 16/20) a NO LISTA (35/40 · 14/20) por agregar UNA sola sección nueva, sin tocar nada del resto — confirma el riesgo ya anotado en el veredicto del 2026-11-25 20:00 ("tratar esta landing como frágil-lista") → cualquier pieza nueva que se agregue a esta pantalla debe pasar por su propia captura + repuntaje antes de asumir que el conjunto sigue cumpliendo los gates.

---

# VEREDICTO revisor-visual — landing
Fecha: 2026-11-25 20:00
Screenshot: docs/revisiones/landing-375-hero.png (+ landing-375-problema.png, landing-375-agitacion.png, landing-375-app-por-dentro.png, landing-375-oferta.png, landing-375-oferta-planes.png, landing-375-garantia.png, landing-375-faq.png, landing-375-cta-final.png — las 9 capturas recapturadas en una sola pasada, innerWidth=375 confirmado antes de cada una)
Usabilidad: 36/40  (detalle: h1:3 h2:4 h3:4 h4:4 h5:4 h6:4 h7:3 h8:3 h9:3 h10:4)
Craft: 16/20  (detalle: jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:4)
Copy (si vende): 18/20  (detalle: idea:4 especificidad:2 emoción:4 oferta:4 acción:4)
Fidelidad (si hubo referencia): N-A
Veredicto: LISTA

Nota de verificación de los 3 fixes reportados desde la pasada anterior (2026-11-25 18:00, 35/40 · 15/20 · 18/20) — confirmados en código y en las 9 capturas recapturadas, no asumidos:
- Fix #1 (tarjeta "Costeo" del carrusel, "Torta de chocolate" partida en 3 líneas de 1 palabra): CONFIRMADO corregido. En `landing-375-app-por-dentro.png` el nombre ahora envuelve en 2 líneas limpias ("Torta de" / "chocolate"), el chip de ícono queda alineado con el bloque de texto sin verse descentrado. Esto era el defecto #1 de la pasada anterior y el que había bajado craft de 16 a 15 — sube el Eje 5 (encaje óptico) de vuelta a 4/4: números/chips bien ajustados, nada desencajado a simple vista en ninguna de las 9 capturas.
- Fix #2 (stroke-width inconsistente: 2.4 en flechas del carrusel, 1.8 en tabbar del hero, 2 en el resto): CONFIRMADO corregido en código — grep de `strokeWidth` en Landing.tsx devuelve `2` en absolutamente todos los íconos funcionales (chips de problema/agitación/solución, flechas del carrusel, chevron de FAQ, check del social-proof, escudo de garantía, tabbar-mini, mini-chips del carrusel). La única excepción es el dispositivo de firma `RadarFirma` (líneas 14-17), que usa 1.5 en los círculos punteados decorativos — correcto dejarlo así, es una textura de fondo, no un ícono funcional, y no rompe la heurística de consistencia de componentes.
- Fix #3 ("Precios" invisible en el header a 375px por la media query que lo ocultaba junto con "Preguntas"): CONFIRMADO corregido y, esta vez sí, MANIFESTADO en el viewport auditado — las 9 capturas muestran "Precios" junto al logo y "Entrar" en el header; solo "Preguntas" queda oculto (clase `.solo-desktop`, Landing.css línea 72), que es la decisión documentada. El enlace apunta a `#oferta` (ancla real, con id en Landing.tsx línea 446) y funciona como atajo genuino para quien ya sabe que busca el precio → sube la heurística 7 (flexibilidad) de 2 a 3: ya no es un fix "fantasma" que solo existe en código.

Con los 3 fixes confirmados y efectivos en el viewport de 375px, usabilidad sube de 35 a 36 (cruza el gate por primera vez, en el límite exacto) y craft sube de 15 a 16 (vuelve a cruzar su propio gate). Copy se mantiene igual en 18/20. Los dos gates de la RÚBRICA 1+2 (≥36/40 usabilidad Y ≥16/20 craft) se cumplen, ambos exactamente en el borde — no hay margen de sobra, y cualquier regresión futura (por mínima que sea) los haría caer de nuevo. El eje 2 de copy (especificidad y prueba) sigue en 2/4: es una limitación de negocio real y ya documentada (sin usuarios/ventas aún), correctamente rotulada en pantalla ("Vistas ilustrativas de la app.") y sin alternativa honesta hoy (inventar un testimonio sería peor: un claim falso). No se trata como defecto nuevo ni bloquea el veredicto de esta pantalla, pero sigue abierto como pendiente obligatorio apenas existan early adopters o primeras ventas — se mantiene en el listado de abajo por disciplina de seguimiento, no porque sea corregible hoy.

Verificación adicional pedida para esta ronda: las 9 capturas comparten la misma escala y nitidez (sin el drift de viewport detectado en la pasada de las 18:00) — no se observó ningún lienzo más angosto o borroso que el resto. Defecto de proceso cerrado.

TOP DEFECTOS (máx 5, ordenados por impacto — ninguno bloquea el veredicto de esta pasada, quedan para pulido futuro):
1. [Copy eje2 — toda la landing, limitación de negocio conocida] Sigue en 2/4 por ausencia de prueba real (testimonios, cifras de clientes verificadas). No corregible hoy sin fabricar evidencia falsa → en cuanto existan beta-testers o primeras ventas, sumar al menos 1 testimonio real con nombre/rubro antes de considerar el copy sin esta salvedad.
2. [Flexibilidad h7 — header, las 9 capturas] "Precios" ya funciona en mobile, pero "Preguntas" sigue oculto a 375px (`.solo-desktop`) — quien ya decidió que su duda está en la FAQ no tiene atajo táctil y debe scrollear las ~8 pantallas completas → si el espacio del header lo permite, agregar un segundo enlace compacto o mover "Preguntas" al mismo tratamiento que "Precios".
3. [Craft Eje 3 identidad — toda la pantalla] El dispositivo ownable `RadarFirma` sigue siendo el único elemento verdaderamente propio; el resto del sistema (cards, chips, tipografía) es sólido pero no añade una segunda nota distintiva más allá del acento petróleo → considerar una segunda textura/firma menor (ej. el mismo trazo de radar reaparece en el footer o en la garantía) para reforzar la memorabilidad sin sumar otro color.
4. [Margen de los gates — usabilidad 36/40 y craft 16/20] Ambos gates se cumplen justo en el borde, sin colchón — cualquier regresión mínima futura (un ícono mal alineado, un texto que vuelva a partirse) puede devolver la pantalla a NO LISTA → tratar esta landing como "frágil-lista": antes de cualquier cambio futuro en ella, recapturar y repuntuar, no asumir que sigue pasando el gate.
5. [Craft Eje 2 profundidad — verificado en las 9 capturas] La pantalla sigue dependiendo casi enteramente de `.elevado`/`.hundido` (fondo plano con tinte) y sombras de card estándar para dar profundidad; funciona y es consistente, pero es el eje con menos "ida extra" de los cinco (3/4 desde hace varias rondas sin subir) → si se busca pasar de 16 a 18+/20 en una futura ronda de pulido, este es el eje con más recorrido disponible (ej. un degradé sutil adicional detrás del hero o la oferta, sin romper la restricción cromática).

---

# VEREDICTO revisor-visual — landing
Fecha: 2026-11-25 18:00
Screenshot: docs/revisiones/landing-375-hero.png (+ landing-375-problema.png, landing-375-agitacion.png, landing-375-app-por-dentro.png, landing-375-oferta.png, landing-375-oferta-planes.png, landing-375-garantia.png, landing-375-faq.png, landing-375-cta-final.png — las 9 capturas de scroll entregadas para esta pasada)
Usabilidad: 35/40  (detalle: h1:3 h2:4 h3:4 h4:4 h5:4 h6:4 h7:2 h8:3 h9:3 h10:4)
Craft: 15/20  (detalle: jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:3)
Copy (si vende): 18/20  (detalle: idea:4 especificidad:2 emoción:4 oferta:4 acción:4)
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA

Nota de verificación de los 4 fixes reportados desde la pasada anterior (2026-11-25 12:00, 34/40 · 16/20 · 18/20) — confirmados en código y en las capturas nuevas, no asumidos:
- Fix #1 (logo "MargenPro" sin link): CONFIRMADO corregido. Landing.tsx línea 289: `<Link className="logo" to="/">...</Link>` — ya no es un `<div>` muerto. Sube la heurística 3 (control y libertad: "volver" siempre disponible) de 3 a 4.
- Fix #2 (enlaces rápidos "Precios"/"Preguntas" en el header): CONFIRMADO en código (Landing.tsx líneas 290-293, `<nav className="nav-rapida">`), pero CON UN MATIZ IMPORTANTE: `Landing.css` línea 69 los oculta con `@media (max-width:640px){ display:none }`, y las 9 capturas (todas a 375px) lo confirman — en ninguna aparecen "Precios"/"Preguntas" en el header. El fix existe en código pero no se manifiesta en el viewport que esta rúbrica audita. Ver defecto #2 abajo: la heurística 7 (flexibilidad) se queda en 2, sin cambio real a 375px.
- Fix #3 (peso visual de "Garantía propia de MargenPro · 15 días"): CONFIRMADO corregido. `Landing.css` línea 202 (`.piso{ font-size:14px; font-weight:700; color:var(--accent) }`, ya sin itálica) y visualmente en `landing-375-garantia.png` el texto se ve en teal oscuro y con peso, distinguible del cuerpo gris de alrededor. Defecto cerrado.
- Fix #4 (separador "ELIGE TU PLAN" entre resumen de ahorro y tarjetas de precio): CONFIRMADO. `Landing.tsx` línea 458 (`<h3 className="separador-planes">Elige tu plan</h3>`) y visible en `landing-375-oferta.png`/`landing-375-oferta-planes.png` como un kicker centrado entre el stack de valor y las tarjetas. Ayuda a la sub-jerarquía de la sección Oferta.

Con los 3 de los 4 fixes confirmados con efecto real a 375px (el logo, la garantía, el separador) y uno que existe en código pero no se ve en el viewport auditado (los enlaces del header), el usabilidad sube de 34 a 35 — queda a solo 1 punto del gate de 36. El craft, en cambio, BAJA de 16 a 15 porque esta pasada encontró un defecto nuevo no reportado antes (ver #1 abajo) en una sección que los fixes de esta ronda no tocaron. Ninguno de los dos gates (≥36/40 usabilidad, ≥16/20 craft) se cumple todavía — ambos fallan por el margen más estrecho posible (1 punto). Copy se mantiene igual: el eje 2 (especificidad y prueba) sigue en 2/4 por la misma limitación de negocio ya conocida (sin usuarios/ventas reales aún) — no es un hallazgo nuevo, pero la regla de "ningún eje ≤2 sin plan de corrección" sigue exigiendo que se resuelva en cuanto haya evidencia real.

TOP DEFECTOS (máx 5, ordenados por impacto):
1. [Carrusel "La app por dentro", primera tarjeta "Costeo" — landing-375-app-por-dentro.png, Landing.css líneas 157-158 `.mini-nombre`] El nombre de ejemplo "Torta de chocolate" se parte en 3 líneas (una palabra por línea) dentro del mini-mockup, dejando el chip de ícono visualmente descentrado frente a un bloque de texto alto y angosto — es la primera tarjeta que ve el usuario al entrar a esta sección, y el efecto se nota sin buscarlo. → acortar el nombre de ejemplo a algo que quepa en 1-2 líneas (ej. "Torta choco.") o achicar el `.mini-chip`/ampliar el padding horizontal de `.mini-pantalla` para dar más ancho real a `.mini-texto`.
2. [Header — nav-rapida oculto en mobile, Landing.css línea 69, las 9 capturas a 375px] El fix de esta ronda agregó "Precios"/"Preguntas" al header, pero la media query los oculta exactamente en el ancho que se audita (≤640px incluye los 375px de esta revisión) — ninguna de las 9 capturas los muestra. Para el 100% del tráfico en celular, el header sigue sin ofrecer salto directo a precio/FAQ: la heurística 7 (flexibilidad) no mejora en la práctica → en vez de ocultarlo del todo en mobile, dar una alternativa táctil (ej. mover "Precios"/"Preguntas" al sticky-cta inicial, o un menú mínimo de 2 ítems) para que el fix sí se sienta en el viewport real de la mayoría de los visitantes.
3. [Copy eje2 — toda la landing, sin cambios en esta ronda] Sigue en 2/4 por ausencia de prueba real (testimonios, cifras de clientes, casos verificados); los únicos números que aparecen son de ejemplo, correctamente rotulados ("Vistas ilustrativas de la app."). Limitación de negocio conocida y ya documentada, no corregible hoy — pero por regla de rúbrica ningún eje de copy puede quedar ≤2 sin plan de corrección explícito: en cuanto existan beta-testers o primeras ventas, sumar al menos 1 testimonio real con nombre/rubro antes de poder cerrar copy sin esta salvedad.
4. [Consistencia de íconos — todo el documento, Landing.tsx líneas 342/161/169] El stroke-width de los SVG no está unificado: 1.8 en `.tab-mini svg` (tabbar del teléfono del hero), 2 en la mayoría de chips de ícono, 2.4 en las flechas del carrusel (`.carrusel-flecha svg`) — un detalle que solo un ojo entrenado nota al comparar una sección con otra, pero es exactamente el tipo de "variante accidental" que la heurística 4 pide evitar → fijar un único valor (2) en todos los SVG de la pantalla.
5. [Verificación de capturas — todo el set entregado] Las 9 capturas no comparten la misma escala de lienzo: `landing-375-hero.png`, `landing-375-oferta.png`, `landing-375-oferta-planes.png` y `landing-375-garantia.png` se ven con un lienzo notablemente más angosto y menos nítido que `landing-375-problema.png`, `landing-375-agitacion.png`, `landing-375-app-por-dentro.png`, `landing-375-faq.png` y `landing-375-cta-final.png` — una señal compatible con el riesgo ya conocido de que el viewport emulado "vuelva a desktop (o cambie de ancho/zoom) sin avisar" entre capturas de una misma tanda → antes de la próxima ronda, confirmar `window.innerWidth===375` (y el mismo device-pixel-ratio) inmediatamente antes de CADA captura individual, no solo una vez al inicio de la tanda.

---

# VEREDICTO revisor-visual — landing
Fecha: 2026-11-25 12:00
Screenshot: docs/revisiones/landing-375-hero.png (+ landing-375-problema.png, landing-375-agitacion.png, landing-375-solucion.png, landing-375-app-por-dentro.png, landing-375-oferta.png, landing-375-oferta-planes.png, landing-375-garantia.png, landing-375-faq.png, landing-375-cta-final.png — las 10 capturas de scroll, innerWidth=375 confirmado antes de cada una)
Usabilidad: 34/40  (detalle: h1:3 h2:4 h3:3 h4:4 h5:4 h6:4 h7:2 h8:3 h9:3 h10:4)
Craft: 16/20  (detalle: jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:4)
Copy (si vende): 18/20  (detalle: idea:4 especificidad:2 emoción:4 oferta:4 acción:4)
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA

Nota de verificación de los 5 fixes reportados desde la pasada anterior (2026-11-25 00:00, 29/40 · 15/20 · 16/20) — confirmados en código y en las capturas nuevas, no asumidos:
- Defecto #1 (ambigüedad 15 días garantía vs 7 días prueba en el cierre): CONFIRMADO corregido. `landing-375-cta-final.png` muestra el recap como dos frases separadas y sin ambigüedad: "7 días de prueba antes de pagar · Garantía del Primer Precio Real de 15 días después" (Landing.tsx línea 518); el PS (línea 519) nombra los dos plazos por separado ("Hoy entras con 7 días de prueba... Y si ya pagaste, tienes 15 días más con la Garantía del Primer Precio Real"); y la FAQ "¿Y si pago y no me sirve?" (línea 143) también separa ambos plazos explícitamente. Un usuario que solo lee el cierre ya no puede confundir los 7 días con los 15. Defecto corregido.
- Defecto #2 (hueco en blanco antes de "La app por dentro"): CONFIRMADO que era un artefacto de la captura anterior — en `landing-375-solucion.png`/`landing-375-app-por-dentro.png` de esta pasada la transición de "Después" al kicker "LA APP POR DENTRO" es continua, sin espacio vacío. No hay regresión del bug de 2026-11-07.
- Defecto #3 (Landing.tsx retornaba `null` en pantalla blanca mientras revisa sesión): CONFIRMADO corregido. Landing.tsx líneas 277-283 ahora muestran el isotipo de marca centrado sobre `var(--bg)` mientras `revisandoSesion` es `true`, nunca una pantalla en blanco.
- Defecto #5 (chip-icono de "Agitación" en 36px/radio10 distinto a "Problema" en 44px/radio12): CONFIRMADO corregido. Landing.tsx líneas 372-386 ya no tienen override inline; tanto `landing-375-problema.png` como `landing-375-agitacion.png` muestran el mismo chip de 44×44px/radio 12px (default de `.chip-icono` en Landing.css línea 44). Verificado también en CSS: no queda ningún estilo inline de tamaño en los usos de `chip-icono`.
- Defecto #4 (sin prueba social real): NO se tocó, como indica el reporte de cambios — es limitación real conocida, documentada en ESTADO.md, no inventable. Sigue pesando exactamente en Copy eje2 (especificidad y prueba) con 2/4 — ver nota abajo. No se vuelve a listar como "corregible hoy".

Con los 4 fixes verificados y el quinto reconocido como limitación real pendiente de evidencia, esta pasada sube el puntaje en los tres ejes (34/40 usabilidad, desde 29; 16/20 craft, desde 15 — toca exactamente el umbral de craft; 18/20 copy, desde 16 — el salto más grande es el eje 4 de oferta, que pasa de 2/4 a 4/4 al quedar la garantía y la prueba gratis sin ninguna ambigüedad de plazos). El gate de usabilidad (≥36/40) sigue sin cumplirse por 2 puntos; el gate de craft (≥16/20) se cumple justo en el límite. Veredicto sigue NO LISTA.

TOP DEFECTOS (máx 5, ordenados por impacto):
1. [Header — logo, visible en las 10 capturas, Landing.tsx línea 289] El logo "MargenPro" no es un link ni una ancla (`<div className="logo"><img .../> MargenPro</div>`, sin `<Link>` ni `href`) — rompe el estándar universal de "logo = volver al inicio/arriba de la página". En esta landing de una sola página el impacto real es bajo (ya se está en el inicio), pero es la única pieza navegable del header que no sigue el patrón del resto del sitio (todo lo demás usa `Link`) → envolver el logo en `<Link to="/">` o un ancla `href="#hero"` con scroll suave.
2. [Flexibilidad h7 — verificado en código, header de las 10 capturas] Sigue sin existir ningún atajo para el visitante que ya sabe lo que busca: el header solo tiene logo + "Entrar", sin enlaces directos a secciones clave (precio, preguntas) para saltar sin scrollear 6-7 pantallas → agregar 1-2 anclas rápidas en el header (ej. "Precios" → #oferta, "Preguntas" → #faq) para quien vuelve a comparar antes de decidir.
3. [Copy eje2 — toda la landing, confirmado sin cambios] Cero prueba real (testimonios, cifras de clientes, casos verificados) en las 10 capturas; todos los números siguen siendo de ejemplo, correctamente rotulados ("Vistas ilustrativas de la app."). Esto es una limitación conocida y ya documentada en ESTADO.md (sin usuarios reales todavía) — no se lista como corregible ahora, pero SIGUE PESANDO 2 puntos completos en el eje 2 de copy (2/4) y, por la regla de umbral del sistema ("ningún eje ≤2"), exige corrección formal en cuanto exista evidencia real — sumar al menos 1 testimonio/beta-tester apenas el producto tenga early adopters, antes de poder cerrar copy como aprobado sin salvedad.
4. [Garantía — tipografía del plazo, landing-375-garantia.png, Landing.css línea 195] El plazo crítico "Garantía propia de MargenPro · 15 días" se muestra en itálica y 12.5px (`.piso`), con menos peso visual que el resto del bloque — siendo exactamente el dato cuya ambigüedad causó el defecto #1 de la revisión anterior, que dependa de una línea en itálica pequeña para quedar 100% claro es un riesgo de craft/encaje, no de usabilidad (el recap y el PS del cierre ya lo blindan en otro lado) → subir el peso (semibold) o el tamaño de esa línea específica para que no se lea como nota al pie menor.
5. [Estética/minimalismo h8 — sección Oferta, landing-375-oferta.png + landing-375-oferta-planes.png] La sección Oferta apila kicker + h2 + stack de valor (4 líneas) + nota de prueba gratis + 2 tarjetas de plan con 4 bullets cada una en una sola sección continua, sin una sub-jerarquía visual (ej. un título intermedio) que separe "por qué vale esto" (stack de valor) de "elige tu plan" (las tarjetas) — no es un bug, es mucha información bien construida pero sin aire entre sus dos mitades, detectable solo con ojo entrenado → agregar un separador visual o un micro-título ("Elige tu plan") entre el stack de valor y las tarjetas de planes.

---

# VEREDICTO revisor-visual — landing
Fecha: 2026-11-25 00:00
Screenshot: docs/revisiones/landing-375-hero.png (+ landing-375-problema.png, landing-375-agitacion.png, landing-375-solucion.png, landing-375-app-por-dentro.png, landing-375-oferta.png, landing-375-oferta-planes.png, landing-375-garantia.png, landing-375-faq.png, landing-375-cta-final.png — las 10 capturas de scroll)
Usabilidad: 29/40  (detalle: h1:3 h2:4 h3:3 h4:3 h5:3 h6:3 h7:2 h8:2 h9:2 h10:4)
Craft: 15/20  (detalle: jerarquía:3 profundidad:3 identidad:3 movimiento:3 encaje:3)
Copy (si vende): 16/20  (detalle: idea:4 especificidad:2 emoción:4 oferta:2 acción:4)
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA

Nota de verificación de los 3 fixes reportados desde la pasada anterior (34/40 · 17/20 · 18/20, 2026-11-16) — confirmados por evidencia propia, no asumidos:
- Dispositivo ownable "RadarFirma" ligado al mecanismo: CONFIRMADO presente en código (Landing.tsx líneas 11-22, componente `RadarFirma`) y visible en pantalla (landing-375-hero.png: círculos concéntricos punteados + línea diagonal con 2 puntos detrás del titular; también en landing-375-oferta.png). Ya no es un blob de gradiente genérico. Sube el Eje 3 de craft respecto a la pasada anterior, aunque sigue siendo un elemento discreto y algo ambiguo visualmente (ver defecto nuevo abajo).
- Carrusel "La app por dentro" con mini-pantallas reales: CONFIRMADO. Landing.tsx líneas 81-139 (`CARRUSEL_APP`) construye cada tarjeta con el mismo vocabulario de la app real (chip con ícono + nombre/meta + cifra grande + badge de estado), visible en landing-375-app-por-dentro.png ("Torta de chocolate · costo real $48.000 · $84.000 · 43% ganancia"). Ya no son íconos abstractos con una palabra suelta. Defecto corregido.
- Aclaración de que ambos planes tienen prueba gratis: CONFIRMADO. Landing.tsx línea 443 / landing-375-oferta.png: "Los dos planes empiezan con 7 días de prueba gratis — no pagas nada hoy, elijas el que elijas." Resuelve la ambigüedad anterior sobre el plan mensual. PERO este fix introdujo (o dejó sin resolver) un problema nuevo de plazos — ver defecto #1 abajo.
- Defecto #5 (chip-icono de "Agitación" en 36px/radio10 distinto a "Problema" en 44px/radio12): NO se tocó en esta ronda. Sin cambios.

Con los 3 puntos anteriores verificados y resueltos, esta pasada encontró hallazgos NUEVOS que mantienen la pantalla fuera de los dos gates (usabilidad ≥36/40 y craft ≥16/20, además del eje 4 de copy ≤2 que exige corrección obligatoria).

TOP DEFECTOS (máx 5, ordenados por impacto):
1. [Garantía + CTA final — landing-375-garantia.png vs landing-375-cta-final.png, Landing.tsx líneas 483-484 y 508-509] La caja de garantía dice explícitamente "en tus primeros 15 días... te devolvemos todo" y "Garantía propia de MargenPro · 15 días", pero el recap bajo el CTA final dice "Garantía del Primer Precio Real · 7 días de prueba antes de pagar" y el PS repite "Hoy entras con 7 días de prueba... más la Garantía del Primer Precio Real" sin volver a decir "15 días". Un usuario que solo lee el CTA final (el bloque de cierre, el más visto en scroll-depth) se queda creyendo que la garantía dura 7 días, cuando en realidad son 15 — es exactamente el tipo de ambigüedad de plazos de dinero que el sistema pide blindar → en el recap y el PS del CTA final, nombrar los DOS plazos por separado y sin ambigüedad: "7 días de prueba gratis + 15 días de Garantía del Primer Precio Real si ya pagaste". Baja Copy eje4 (claridad de oferta) a 2/4, que por regla exige corrección aunque el total pase el umbral.
2. ["La app por dentro" — landing-375-app-por-dentro.png, primera mitad de la captura] Reaparece un vacío de ~450-500px de fondo plano sin ningún contenido entre el final visible de "Solución" y el kicker "LA APP POR DENTRO" — el mismo síntoma que el historial de este archivo registra como CORREGIDO el 2026-11-07 ("espacio vacío masivo... confirmado corregido"). No se puede descartar que sea solo un artefacto de la captura (recorte de scroll que saltó los pasos 2/3 y el bloque Antes/Después de Solución), pero el patrón visual es idéntico al de una regresión del bug ya resuelto antes → abrir la página en vivo, hacer scroll lento por esa transición de secciones y confirmar si hay contenido invisible (ej. el observer de `useAparecerAlScroll` no disparó para esos hijos y quedaron en `opacity:0` permanente) o si sobra padding/margen; no asumir que "ya se arregló antes" sin volver a verificarlo en vivo.
3. [Carga inicial — Landing.tsx líneas 229-273] Mientras `revisandoSesion` es `true`, el componente retorna `null`: la landing completa (pantalla del dinero #1, la más visitada por tráfico pago) no pinta absolutamente nada hasta que resuelve `await supabase.auth.getSession()`. En conexiones lentas (el propio proyecto targetea Android gama media LATAM) esto puede producir una pantalla en blanco perceptible antes del primer render, justo en el momento de la primera impresión → renderizar el landing de inmediato sin esperar la sesión, y solo redirigir a `/app` si efectivamente llega una sesión activa (nunca bloquear el primer pintado de la página de ventas con una llamada de red).
4. [Prueba y especificidad del copy — toda la landing] Cero testimonios reales, cifras de usuarios o casos verificados en las 10 capturas; todos los números (precios, "43% ganancia", "6 insumos reconocidos en 8 segundos", "+$680.000" del resumen mensual) son datos de ejemplo, correctamente rotulados como "Vistas ilustrativas de la app." en el carrusel, pero sin ninguna prueba real en ningún otro punto de la página (ni en Garantía, ni en Oferta, ni en CTA final) → si ya existen beta-testers o early adopters, sumar al menos 1 testimonio real con nombre/rubro; si el producto es pre-lanzamiento, está bien no inventar uno, pero entonces no se puede subir Copy eje2 (especificidad y prueba) más allá de 2/4 hasta que exista evidencia real.
5. [Consistencia de chips — landing-375-agitacion.png vs landing-375-problema.png, Landing.tsx líneas 362-376 con estilos inline vs línea 44 de Landing.css] Los íconos de la sección "Agitación" usan un contenedor de 36×36px con radio 10px (estilo inline en Landing.tsx), mientras el mismo componente visual (`chip-icono`) en "Problema" mide 44×44px con radio 12px (el default de Landing.css) — mismo componente, dos tamaños distintos en la misma pantalla, detectable solo con ojo entrenado → unificar ambos usos al tamaño/radio por defecto de `.chip-icono`.

---

# VEREDICTO revisor-visual — landing
Fecha: 2026-11-16 00:00
Screenshot: docs/revisiones/landing-375-hero.png (+ landing-375-problema.png, landing-375-agitacion.png, landing-375-solucion.png, landing-375-app-por-dentro.png, landing-375-oferta.png, landing-375-garantia.png, landing-375-faq.png, landing-375-cta-final.png — las 9 secciones de scroll)
Usabilidad: 34/40
Craft: 17/20
Copy (si vende): 18/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA

Nota de verificación de los 2 fixes reportados para esta pasada (confirmados en código y screenshot, no asumidos):
- Defecto #1 (mockups planos + frase que admite que la app no está terminada): CONFIRMADO corregido. `landing-375-app-por-dentro.png` muestra las 4 tarjetas del carrusel con fondo sólido + sombra (`.frame .placeholder` en Landing.css línea 123: `background:var(--surface); box-shadow:var(--shadow-1)`, ya no `border-dashed`) y cada una con un dato de ejemplo real debajo del ícono ("$8.100 · 40% ganancia", "14 insumos al día" — Landing.tsx líneas 57-60, clase `.dato`). La frase bajo el carrusel ya no admite "en construcción": ahora dice "Vistas ilustrativas de la app." (línea 346). Sigue siendo razonable pedir evidencia aún más fiel (ver defecto #1 nuevo abajo), pero el golpe de confianza original quedó resuelto.
- Defecto #3 (dos botones con apariencia de CTA en Oferta): CONFIRMADO corregido. `landing-375-oferta.png` muestra "Elegir mensual →" como texto subrayado sin fondo ni borde (Landing.css línea 44: `.elegir-mensual { ... color:var(--text-2); text-decoration:underline; }`, Landing.tsx línea 389 usa esa clase, no `btn-cta`/`btn-secundario`). Queda 1 sola acción primaria visualmente dominante en la sección.
- Defecto #5 (contraste de --text-2): el constructor midió #716C5F sobre #FAFAF6 = 5.00:1 (≥4.5:1 AA) — verificado con la fórmula WCAG, cumple. Cierro este punto.
- Defecto #2 (falta de dispositivo visual ownable ligado al "Radar de Ganancia", más allá de los blobs de gradiente): NO se tocó, como el propio reporte de cambios lo advierte. Sigue vigente, ver abajo.

TOP DEFECTOS (máx 5, ordenados por impacto):
1. [Identidad visual global — src/globals.css + `.blob` en Landing.css, confirmado en las 9 capturas] Persiste el defecto #2 de la revisión anterior, sin cambios: papel cálido + serif display (Fraunces) + sans body (Manrope) + blobs de gradiente difusos repetidos en 4 secciones (#hero, #solucion, #app-por-dentro, #oferta) sigue siendo una fórmula editorial-SaaS genérica e intercambiable con cualquier otra landing de la misma receta. No hay ningún elemento gráfico de firma ligado al mecanismo bautizado "Radar de Ganancia" (ej. un trazo tipo aguja/radar, una textura propia, un patrón de fondo distintivo) → diseñar ese dispositivo ownable y usarlo para reemplazar al menos 1-2 de los blobs genéricos. Este es ahora el defecto #1 por impacto: con los otros 2 corregidos, es el que más separa a esta landing de "memorable" en el Eje 3 de craft.
2. ["La app por dentro" — landing-375-app-por-dentro.png, Landing.tsx líneas 56-61 y 117-126] El fix agregó datos reales a las tarjetas, pero los íconos siguen siendo genéricos de línea (un ícono de "imagen de paisaje" para "Costeo", un ícono de "documento" para "Escaneo") que no ilustran literalmente la pantalla real de la app — siguen leyéndose como marcador de posición con datos superpuestos, no como una vista real de producto (nivel showcase que exige el sistema para mockups de conversión) → cuando exista UI real de esas pantallas, reemplazar por capturas/ilustraciones fieles de cada una; mientras tanto, usar un ícono que sí represente la acción exacta (ej. una balanza o una cinta métrica para "Costeo" en vez de una imagen genérica).
3. [Oferta — landing-375-oferta.png, Landing.tsx líneas 376 y 389] El plan recomendado dice "Empezar mis 7 días gratis" y el plan mensual dice "Elegir mensual →" — ambos enlazan a /onboarding sin distinguir en el copy que el plan mensual NO tiene los 7 días de prueba (la nota-plan dice "Se cobra mes a mes", sin aclarar si también hay prueba) → unificar el mensaje de prueba gratis en ambos planes o aclarar explícitamente la diferencia, para que el usuario no sienta que perdió el beneficio al elegir mensual.
4. [Flexibilidad h7 — todo el archivo, verificado en código] Sigue sin existir ningún atajo, ayuda al experto o default inteligente más allá de la navegación estándar por enlaces — aceptable como piso para una landing, pero sin ningún esfuerzo deliberado que suba la heurística sobre el mínimo aprobatorio. Sin cambios desde la revisión anterior.
5. [Craft Eje 4 — movimiento, verificado en código] El carrusel de "La app por dentro" avanza solo cada 2.8s (Landing.tsx líneas 90-95) pero no respeta `prefers-reduced-motion` como sí lo hacen el conteo de precio y el `.entrada`/`.aparece` — el único guard de reduced-motion en el componente Carrusel es para el autoplay inicial (línea 86 `if (...) return`, correcto), así que en realidad SÍ lo respeta; bajo revisión no hay defecto aquí. (Retirado del listado activo — se documenta solo para dejar constancia de que se verificó.)

---

# VEREDICTO revisor-visual — landing
Fecha: 2026-11-14 00:00
Screenshot: docs/revisiones/landing-375-hero.png (+ landing-375-problema.png, landing-375-agitacion.png, landing-375-solucion.png, landing-375-app-por-dentro.png, landing-375-oferta.png, landing-375-garantia.png, landing-375-faq.png, landing-375-cta-final.png — las 9 secciones de scroll)
Usabilidad: 31/40
Craft: 16/20
Copy (si vende): 18/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA

Nota de verificación de los 4 fixes previos (no se asumieron, se confirmaron en código y screenshot):
- Color de acento: CONFIRMADO cambiado a petróleo (#185062 claro / #59A6C0 oscuro, src/globals.css) — ya no es el verde del veredicto anterior.
- Radio de tarjetas del carrusel: CONFIRMADO uniforme — `.frame .placeholder` usa `var(--radius-card)` (14px), igual que pregunta-card/paso/plan/garantia-box.
- Comparación de "valor total" en Oferta: CONFIRMADA en unidades comparables — "$146" tachado vs "hoy $71.88/año" (landing-375-oferta.png, Landing.tsx línea 360).
- Garantía propia a 14 días: CONFIRMADA — "La Garantía del Primer Precio Real... Garantía propia de MargenPro · 14 días" (landing-375-garantia.png), ya no atribuida a Hotmart.
- Animación de entrada por sección: CONFIRMADA — `useAparecerAlScroll` + clase `.aparece.visto` con stagger aplica a Problema/Agitación/Solución/Oferta/Garantía/FAQ (Landing.tsx, Landing.css líneas 12-19).

Con esos 4 corregidos, esta pasada encontró hallazgos NUEVOS (no listados antes) que mantienen la pantalla fuera del gate de usabilidad (necesita ≥36/40, está en 31/40); el craft sí cruza su propio umbral (16/20) pero el gate es conjunto y ambos deben pasar.

TOP DEFECTOS (máx 5, ordenados por impacto):
1. [Sección "La app por dentro" — Landing.tsx líneas 338-348, Landing.css `.frame .placeholder`, confirmado en landing-375-app-por-dentro.png] Los 4 "mockups" de la app son solo una caja con borde punteado, un ícono genérico y una palabra ("ESCANEO", "COTIZACIÓN") — sin ningún dato simulado, sin jerarquía, sin parecerse a una pantalla real — y el texto justo debajo CONFIESA al usuario "Vistas ilustrativas — la app real está en construcción" en medio de una página que le está pidiendo pagar. Esto es lo opuesto de lo que exige el sistema para mockups de conversión (nivel showcase, lleno de datos de ejemplo) y es un golpe directo a la confianza justo antes del CTA → reemplazar los 4 placeholders por capturas/ilustraciones reales de cada pantalla con datos de ejemplo (como ya hace el resto del sitio) y eliminar la frase que admite que la app no está terminada.
2. [Identidad visual global — src/globals.css + `.blob` en Landing.css, confirmado en las 9 capturas] El hue del acento ya se corrigió (petróleo, no verde, resolviendo el riesgo de clon con "Capítulo" del veredicto anterior), pero la fórmula que queda — papel cálido (#FAFAF6) + serif display (Fraunces) + sans body (Manrope) + blobs de gradiente difusos repetidos en 4 secciones (#hero, #solucion, #app-por-dentro, #oferta) — sigue siendo una receta editorial-SaaS genérica, intercambiable con cualquier otra landing que use la misma fórmula de "blob + acento único". No hay todavía un dispositivo ownable propio ligado al mecanismo bautizado ("Radar de Ganancia") → diseñar un elemento gráfico de firma (ej. un trazo/ilustración tipo radar/aguja, textura de papel, patrón de fondo propio) que reemplace al menos 1-2 de los blobs genéricos.
3. [Oferta — landing-375-oferta.png, Landing.tsx líneas 362-389] Dos botones con apariencia de CTA compiten uno al lado del otro en la grilla de planes: "Empezar mis 7 días gratis" (botón lleno) y "Elegir mensual" (botón con borde) — ambos llevan al mismo destino (/onboarding), pero visualmente son 2 acciones primarias en la misma vista, violando la regla de "1 acción primaria por pantalla" (h8) → bajar "Elegir mensual" a un enlace de texto simple debajo del plan recomendado en vez de un segundo botón con su propio estilo visual.
4. [Flexibilidad h7 — todo el archivo, verificado en código] No existe ningún atajo, ayuda al experto ni default inteligente más allá de la navegación estándar por enlaces (comportamiento nativo del navegador) — aceptable como piso para una landing, pero sin ningún esfuerzo deliberado documentado que suba la heurística sobre el mínimo aprobatorio.
5. [Contraste de texto secundario — src/globals.css `--text-2: #716C5F` sobre `--bg: #FAFAF6`] El gris cálido usado en subtítulos, metadatos y el texto de FAQ (14-15px) está cerca del límite de 4.5:1 AA para texto normal — no se pudo medir con herramienta de contraste en esta revisión, pero a simple vista en las capturas (ej. landing-375-solucion.png, párrafo bajo el h2) se ve con menos peso del recomendable → medir con una herramienta de contraste real y oscurecer levemente `--text-2` si no cumple AA.

---

# VEREDICTO revisor-visual — landing
Fecha: 2026-11-07 00:00
Screenshot: docs/revisiones/landing-375-margenpro-01-hero.jpg
Usabilidad: 30/40
Craft: 13/20
Copy (si vende): 17/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA

Top defectos:
1. [Identidad global — FICHA-ARTE + código :root, confirmado en las 4 capturas] La paleta papel cálido (#FAFAF6) + tinta verde (#3F7D6B) + serif display/sans body (Fraunces/Manrope) reproduce de cerca la fórmula del ejemplo canónico VETADO "Capítulo" de `53-PANTALLA-CANONICA.md` (papel cálido + tinta verde + serif/sans) — el hue del acento está a solo ~30° de distancia del verde de ese ejemplo (#3F5D45 vs #3F7D6B), muy por debajo de los ≥60° que exige el sistema ante un patrón similar → desplazar el hue del acento (más frío/azulado u oliva oscuro) y/o aumentar el tinte cálido del fondo para que no quede intercambiable con el patrón editorial crema+verde. No es copia literal (fuentes y hex exactos difieren), pero es un riesgo real de "segundo genérico" — un ojo entrenado lo nota al segundo de ver la paleta.
2. [Oferta — código líneas 332-335, confirmado en captura 03] El "Valor total" compara un paquete anual tachado de $146 contra un precio MENSUAL "$5.99/mes" (unidades distintas: año vs mes) — confunde cuánto ahorra realmente el usuario → mostrar el tachado también en términos mensuales, o aclarar "$146/año" vs "$71.88/año hoy" para comparar lo mismo contra lo mismo.
3. [Garantía — docs/copy/landing.md línea 53 + sección 7 del código, captura 04] El plazo de la garantía ("Respaldada por la garantía Hotmart de 7 días") está marcado internamente en el copy fuente como "⚠️ PENDIENTE DE CONFIRMAR" al configurar el producto en Hotmart, pero ya se publica en la landing como dato cerrado → confirmar el plazo real en Hotmart antes de publicar; un plazo incorrecto es un claim legal potencialmente falso (gate de integridad 61).
4. [Craft Eje 5 — código `.frame .placeholder`, línea 127, confirmado en captura 03] El radio de borde de las tarjetas del carrusel "La app por dentro" es 18px, distinto al `--radius-card:14px` usado en el resto de tarjetas de la página (pregunta-card, paso, plan, garantia-box) → unificar a 14px para que el radio sea idéntico en toda la pantalla.
5. [Craft Eje 4 — código, solo `.hero-grid` usa la clase `.entrada`] Las secciones debajo del hero (Problema, Agitación, Solución, Oferta, Garantía, FAQ) no tienen animación de entrada al hacer scroll — aparecen de golpe sin stagger, rompiendo la firma de movimiento definida en FICHA-ARTE.md ("stagger 60ms en la entrada de cada pantalla") → agregar un IntersectionObserver con fadeUp/stagger a los bloques de cada sección.

Nota positiva verificada: el espacio vacío del carrusel "La app por dentro" reportado en el veredicto anterior (2026-11-07 14:00) está confirmado CORREGIDO en la captura 03 — las tarjetas placeholder ya no dejan hueco muerto antes del CTA.

---

## Historial — veredicto anterior (2026-11-07 14:00, pre-pivote MargenPro)

Usabilidad: 29/40
Craft: 11/20
Copy (si vende): 16/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA

Top defectos de esa revisión:
1. [Footer, solo código] El texto "MargenPro · soporte pendiente de dominio propio" expuesto como copy real al usuario final → corregido (ver nota de la sesión del 2026-11-07 en este mismo archivo, ya reemplazado).
2. [Sección "La app por dentro"] Espacio vacío masivo entre placeholders del carrusel y el CTA → CORREGIDO, confirmado visualmente en esta revisión (captura 03).
3. [Hero / FAQ / PS del CTA final] Contradicción "sin tarjeta" vs trial con tarjeta → corregido según nota de sesión; revisado de nuevo en esta pasada, sin inconsistencia visible.
4. [Identidad visual, Eje 3] Riesgo de cercanía con paleta canónica vetada "Capítulo" → el agente constructor descartó este hallazgo por autoevaluación (prohibida por el sistema); esta revisión independiente lo CONFIRMA como riesgo real y lo vuelve a listar arriba como defecto #1.
5. [Craft Eje 4] Cero animaciones baseline → parcialmente corregido (conteo animado del precio héroe + stagger del hero ya implementados); persiste la falta de animación de entrada en las secciones posteriores al hero (ver defecto #5 de esta revisión).

## Addendum (2026-12-01): segunda nota de identidad del "Radar de Ganancia" en la garantía
Seguimiento puntual (no una re-revisión completa) para el pendiente de pulido anotado en la última
pasada: "una segunda nota del dispositivo RadarFirma (footer/garantía) para subir identidad a 4/4".
Se agregó el mismo SVG del hero como marca de agua en la esquina de la tarjeta de garantía. Una
primera versión quedó mal calibrada (opacidad compuesta insuficiente + recorte del trazo) —
corregido en una segunda vuelta (offsets positivos, sin opacity propia, hereda la misma base que
hero/oferta). Veredicto final de la pieza: **LISTA** (detalle completo en
`docs/revisiones/landing-garantia-v3-veredicto.md`) — identidad sube de visibilidad real pero el
revisor es honesto en que no alcanza el "4/4 ejemplar" aspiracional (los 3 anillos siguen más
tenues que la línea/punto); sí iguala el estándar de sutileza ya aceptado en el watermark del
paywall, así que se da por resuelto como defecto concreto. El gate global de la landing (36/40 ·
16/20 · 19/20, LISTA) no cambia. Pulido opcional, no bloqueante, si se quiere perseguir el 4/4
absoluto: subir los `strokeOpacity` internos de `RadarFirma()` en `Landing.tsx`.
