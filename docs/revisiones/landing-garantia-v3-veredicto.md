# VEREDICTO revisor-visual — landing-garantia-v3
Fecha: 2026-12-01 00:00
Screenshot: docs/revisiones/landing-375-garantia-v3.jpg
Usabilidad: 36/40 (sin cambios — no se re-verificó, cero código tocado fuera del radar-firma)
Craft: 16/20 (detalle: jerarquía:4 profundidad:3 identidad:3 movimiento:3 encaje:3)
Copy (si vende): 19/20 (sin cambios)
Fidelidad (si hubo referencia): N-A
Veredicto: LISTA

Contexto: tercera pasada del mismo seguimiento puntual (landing-veredicto.md → landing-garantia-v2-veredicto.md
→ esta). v2 encontró 2 defectos concretos en el "Radar de Ganancia" de la tarjeta de garantía: (1) opacidad
compuesta insuficiente (contenedor .4 × strokeOpacity internos .16-.28 = 6-11% real, invisible) y (2) recorte
por offset negativo (top:-20px;right:-20px) dentro de overflow:hidden, cortando el extremo del trazo.

VERIFICACIÓN EN CÓDIGO de los dos fixes:
- Landing.css línea 44: `.landing .radar-firma{ opacity:.9 }` (regla base, sin override propio en
  `.garantia-box .radar-firma` — antes tenía `opacity:.4` ahí mismo). Efecto: opacidad real de los 3 anillos
  pasa de 6.4%/8.8%/11.2% a **14.4%/19.8%/25.2%**; línea de 22% a **49.5%**; puntos de 26%/30% a **58.5%/67.5%**.
  Mejora real de 2.3x en todos los elementos.
- Landing.css línea 49-50: offsets ahora `top:10px;right:10px` (desktop) y `top:8px;right:8px` (mobile) —
  ambos POSITIVOS, dentro del área de la tarjeta (`.garantia-box{ overflow:hidden; padding:28px }`, línea
  219). El endpoint de la línea del SVG (x2="166" y2="46" sobre viewBox 0-200) queda contenido dentro del
  box de 88×88/120×120 sin tocar el borde recortado — defecto de clipping cerrado en código, confirmado
  también en el screenshot (el elemento se ve completo, sin stub cortado en la esquina).
- Dato de calibración cruzado: el mismo sistema ya tiene un precedente ACEPTADO sin objeción en
  `docs/revisiones/paywall-375-v2-veredicto.md` (defecto #1, tarjeta Anual) — `RadarFirmaMini` en
  `.paywall .radar-firma-mini{ opacity:.16 }` sobre strokes de `.5/.6/.7`, dando una opacidad real de
  **8%/9.6%/11.2%** — MÁS BAJA que el valor actual de garantía (14.4-25.2% en los anillos, 49.5-67.5%
  en línea/punto) y ese caso no fue señalado como "invisible": el reviewer solo marcó como problema el
  ÍCONO de 13px del pie (demasiado chico), no la marca de agua de 84px. Esto confirma que el nivel de
  opacidad actual en garantía ya cruza el umbral que el propio sistema trata como "marca de agua
  legible" en otra pantalla, no solo mi lectura del screenshot.

LECTURA DEL SCREENSHOT: en la esquina superior derecha de la tarjeta de garantía (fondo crema, texto
oscuro) se ve con claridad un motivo circular con línea diagonal y punto — contenido por completo dentro
de la tarjeta, sin ningún corte duro en el borde ni aspecto de mancha de compresión JPG (el defecto que
describía literalmente v2). Es reconocible como un elemento de diseño intencional, consistente en forma
con el `RadarFirma()` del hero/oferta.

Matiz honesto (no es un 4/4 absoluto): los 3 anillos concéntricos siguen siendo los elementos MÁS tenues
del grupo (14-25% de opacidad real) frente a la línea y los puntos (50-68%), así que lo que domina
visualmente a simple vista es más "línea diagonal con punto" que "tres círculos concéntricos nítidos" —
un usuario que NO conoce el hero no va a reconocer espontáneamente "ah, es el mismo Radar de Ganancia"
sin comparar lado a lado; sí lo reconoce alguien que ya vio el hero/oferta y busca el patrón. Es el techo
exacto del ancla 3 ("bien, solo un ojo entrenado detecta qué afinar"), no el 4 ("ejemplar, decil
superior") que pedía el objetivo original de la pieza — pero es el MISMO estándar de sutileza que ya
tiene aceptado el paywall (más tenue ahí incluso), así que no es un defecto nuevo ni bloqueante: es la
calibración de diseño consistente del sistema para "marca de agua secundaria", no un radar protagonista.

VEREDICTO DE ESTA PIEZA: los DOS defectos concretos de v2 (opacidad insuficiente, recorte del trazo) están
RESUELTOS — verificado en código y en el screenshot. No se introdujo ningún defecto nuevo (sin choque con
el escudo ni con el texto, sin regresión de jerarquía). Esta pieza puntual pasa su propio objetivo de
seguimiento. No cambia el gate global de la landing (ya estaba en LISTA con craft ≥16/20 antes de este
fix, que era pulido no bloqueante).

TOP DEFECTOS (máx 5, ordenados por impacto):
1. [Landing.tsx líneas 14-16, `RadarFirma()` — los 3 `<circle>` con `strokeOpacity=".16/.22/.28"`] Siguen
   siendo el eslabón más débil del patrón: a 88-120px los anillos se perciben mucho más tenues que la
   línea/punto, por lo que domina visualmente "diagonal + punto" sobre "concéntrico" → si se quiere cerrar
   el 4/4 real (no solo el umbral ya aceptado en paywall), subir esos 3 valores a ~.35/.45/.55 directamente
   en el componente compartido (se refleja también en hero/oferta, reforzando el sistema entero a la vez).
2. [Sin defecto nuevo — nota de cierre] Offsets, tamaño y contención dentro de la tarjeta quedaron
   correctos; no se requiere ningún ajuste adicional de posición o recorte en esta pieza.
3. [Consistencia entre pantallas] El nivel de opacidad del watermark en garantía (14-25% anillos) ahora es
   más visible que el de paywall (8-11% anillos), aunque ambos usan el mismo componente de familia visual
   — no es un error, pero si se sube garantía a .35-.55 en el futuro, conviene subir paywall en paralelo
   para no generar una inconsistencia de "intensidad de marca de agua" entre pantallas.
