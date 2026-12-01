# VEREDICTO revisor-visual — paywall
Fecha: 2026-12-01 00:00
Screenshot: docs/revisiones/paywall-375-v2.jpg
Usabilidad: 33/40
Craft: 15/20
Copy (si vende): 15/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos:
1. [Pie de pantalla, línea "Garantía propia de MargenPro · 15 días", Paywall.tsx `RadarFirmaIcono` / Paywall.css `.radar-firma-icono`] El ícono SÍ resuelve el defecto a nivel de código y de sistema (mismo SVG, mismo color de acento, cero candado/escudo genérico, no compite con el CTA de arriba ni se ve roto — está bien alineado con `align-items:center` y en opacidad baja igual que el resto del pie). Pero a 13x13px con `strokeDasharray=".8 2.6"` y `strokeWidth` ~1.3, el patrón punteado de círculos concéntricos se funde en una mancha/puntico borroso: un usuario cualquiera NO lo va a leer como "el mismo Radar de la tarjeta Anual", solo alguien que ya sabe qué buscar lo conecta. Es una mejora real pero el ícono individual no es legible por sí solo. → Subir a ~18-20px o simplificar a 1 solo círculo + línea (sin el segundo círculo concéntrico) para que el motivo sobreviva a esa escala.
2. [Copy, eje especificidad/prueba — stack-valor y zona de oferta] Sigue sin existir ningún dato de prueba social real (testimonio, conteo de uso) cerca de la oferta. Confirmado como limitación real y ya documentada (la app no se ha lanzado) — no es un defecto nuevo de esta pasada, pero formalmente el eje queda en 2/4 y por regla de la rúbrica ("ningún eje ≤2") sigue bloqueando el gate de copy (≥16/20) aunque el resto suba.
3. [Usabilidad general] El puntaje de 33/40 se mantiene del veredicto anterior (docs/revisiones/paywall-veredicto.md) — esta pasada recibió solo la mitad inferior de la pantalla (selección de plan, timeline, pie con CTA/garantía), no el hero ni el stack-valor de arriba, así que no se re-verificaron las heurísticas que dependen de esa zona (h2 lenguaje, h8 minimalismo del héroe). El gate de 36/40 sigue sin alcanzarse.
4. [Eje identidad del craft] El dispositivo "Radar de Ganancia" ahora aparece 2 veces (marca de agua 84px en la tarjeta Anual + ícono 13px junto a la garantía), lo cual refuerza la firma a nivel de sistema, pero sigue siendo el mismo único motivo SVG repetido sin una segunda nota de color o textura propia — se mantiene en 3/4 (bien, pero un ojo entrenado todavía pide más profundidad de identidad) en vez de subir a 4/4.
5. [Alcance de esta revisión] La prueba social (defecto #1) queda fuera de alcance por razones ajenas al diseño y ya está documentada aparte; no se penaliza como nuevo bloqueante, pero formalmente sigue impidiendo el gate de copy hasta que exista el primer dato real.
