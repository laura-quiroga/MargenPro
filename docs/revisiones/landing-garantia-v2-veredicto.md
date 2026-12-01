# VEREDICTO revisor-visual — landing-garantia-v2
Fecha: 2026-12-01 00:00
Screenshot: docs/revisiones/landing-375-garantia-v2.jpg
Usabilidad: 36/40
Craft: 16/20
Copy (si vende): 19/20
Fidelidad (si hubo referencia): N-A
Veredicto: LISTA

Contexto: seguimiento puntual al defecto de identidad anotado en docs/revisiones/landing-veredicto.md
(pasada 2026-11-30 15:00, defecto #1: "sigue dependiendo de un solo dispositivo ownable (RadarFirma)
sin una segunda nota de firma... repetir el mismo trazo de radar en un segundo punto de la página
(ej. footer o garantía) si se busca el salto a 4/4"). No se re-puntúa usabilidad ni copy desde cero
(sin cambios de código en esos ejes, confirmado por grep: el único cambio es el `<div className=
"radar-firma">` nuevo en Landing.tsx línea 520 y las reglas `.garantia-box .radar-firma` en
Landing.css líneas 49-50). Usabilidad y copy se mantienen en los valores del veredicto anterior sin
regresión visible (elemento aria-hidden, decorativo, no interactivo, no compite con foco/tab-order).

PREGUNTA ESPECÍFICA — ¿resuelve el defecto de identidad 4/4 sin introducir un problema nuevo?
Respuesta corta: NO todavía. El dispositivo está en el lugar correcto y no choca con el escudo ni
con el texto (eso sí quedó bien resuelto), pero en el screenshot real es casi imperceptible — no
cruza el umbral de "un usuario cualquiera lo reconoce como el mismo Radar del hero" que pedía el
defecto original. Verificado en código, no solo a ojo:

- Opacidad compuesta insuficiente: `.landing .garantia-box .radar-firma` fija `opacity:.4` en el
  contenedor (Landing.css línea 49); el SVG interno (`RadarFirma`, Landing.tsx líneas 13-16) ya trae
  sus propios `strokeOpacity` de .16/.22/.28 en los 3 anillos. Opacidades multiplicativas en CSS: el
  resultado real de los anillos es ~.064/.088/.112 — 6% a 11% de opacidad del acento sobre un fondo
  con tinte de solo 7% (`.garantia-box{ background:rgb(var(--accent-tint)/.07) }`, línea 219). Es
  contraste insuficiente para que el patrón de "anillos concéntricos" se distinga a simple vista;
  solo la línea (`strokeOpacity:.55` → efectivo ~.22) y los dos puntos (`fillOpacity:.65/.75` →
  efectivo ~.26/.3) sobreviven con algo de presencia.
- Recorte agresivo: `.garantia-box{ overflow:hidden }` (línea 219) + el propio `.radar-firma` con
  `top:-30px;right:-30px` en desktop y `top:-20px;right:-20px` en mobile (líneas 49-50) — la esquina
  superior-derecha del lienzo de 110×110px (mobile) queda fuera de los límites de la tarjeta y se
  recorta. Esa es justo la zona donde vive el extremo de la línea y el punto final del "radar" (el
  SVG traza la línea hacia `x2="166" y2="46"`, la esquina superior-derecha del viewBox) — se corta la
  parte más legible del trazo, dejando visible sobre todo el fragmento de baja opacidad de los
  anillos.
- Resultado neto en `landing-375-garantia-v2.jpg`: lo único perceptible a simple vista es un trazo
  diagonal gris muy tenue cerca de la esquina superior de la tarjeta — no se lee como "los mismos
  anillos concéntricos del hero/oferta", se lee más parecido a una mancha de compresión JPG o un
  detalle incompleto que a una firma de marca intencional. Un usuario promedio no lo notaría como
  identidad reforzada (de hecho podría no notarlo en absoluto), y un ojo entrenado que sí lo busca lo
  encuentra ambiguo, no reconocible. No llega al criterio de "4/4" que pedía el defecto.
- Lo que SÍ está bien resuelto: la posición (esquina superior derecha de la tarjeta) no compite ni
  se superpone con el escudo (esquina superior izquierda) ni con el bloque de texto — cero choque de
  jerarquía, cero problema de legibilidad del copy de garantía. El patrón replica exactamente el
  mismo componente `RadarFirma()` que el hero/oferta (mismo SVG, sin desviación de la ficha de arte),
  así que no hay riesgo de "variante accidental" — es consistencia de componente correcta, solo mal
  calibrada en opacidad/recorte para ESTE fondo y ESTE tamaño de caja.

Veredicto de esta pieza: el intento no está roto ni genera un defecto nuevo de jerarquía/choque, pero
tampoco cierra el defecto de identidad que originó el pedido — queda en el mismo techo 3/4 del eje de
identidad hasta que se corrija la calibración. No baja el puntaje de la landing completa (el gate de
craft ≥16/20 ya se cumplía sin depender de este fix, que era pulido no-bloqueante), así que el
veredicto GLOBAL de la landing se mantiene LISTA. Pero esta pieza puntual, evaluada contra su propio
objetivo ("subir identidad a 4/4 en garantía"), NO ESTÁ LISTA — necesita otra pasada de calibración.

TOP DEFECTOS (máx 5, ordenados por impacto):
1. [Landing.css línea 49-50, `.garantia-box .radar-firma`] Opacidad compuesta (contenedor .4 × stroke-opacity .16-.28 de los anillos internos) deja el patrón en ~6-11% de opacidad real, invisible sobre el fondo con tinte de 7% → subir `opacity` del contenedor a ~.7-.8, o si se prefiere mantener sutileza, subir los `strokeOpacity` de los 3 anillos en el propio `RadarFirma()` a un rango .4-.6 (como hace `RadarFirmaMini` del paywall, que usa .5/.6/.7) en vez de depender de dos capas de opacidad multiplicándose.
2. [Landing.css línea 219 + 49-50, `overflow:hidden` + posición negativa] El recorte de la tarjeta corta la esquina donde termina la línea y el punto del radar (el extremo más legible del trazo), dejando visible sobre todo el fragmento débil de los anillos → reposicionar con offsets positivos o menos agresivos (ej. `top:8px;right:8px` en vez de `top:-20px;right:-20px`) para que el patrón completo quepa dentro del área visible de la tarjeta, igual que en el hero donde no hay recorte cortando su forma.
3. [Resultado visual, landing-375-garantia-v2.jpg] A simple vista el elemento se lee como una mancha/trazo ambiguo, no como "el mismo dispositivo del hero" — no cumple el objetivo de reforzar memorabilidad de marca que pedía el defecto original → tras aplicar los fixes 1 y 2, volver a capturar a 375px y confirmar que el patrón de anillos + línea + punto se reconoce sin necesidad de buscarlo con lupa.
4. [Sin defecto nuevo de choque — nota de verificación] Confirmado que la posición esquina-superior-derecha no compite con el escudo (esquina superior izquierda) ni con el texto del H3/párrafo — no hace falta mover el ancla, solo recalibrar opacidad y recorte en el mismo lugar.
