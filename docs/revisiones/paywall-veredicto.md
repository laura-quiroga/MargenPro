# VEREDICTO revisor-visual — paywall
Fecha: 2026-12-09 00:00
Screenshot: docs/revisiones/paywall-375.png
Usabilidad: 29/40
Craft: 13/20
Copy (si vende): 19/20
Fidelidad (si hubo referencia): N-A
Veredicto: NO LISTA
Top defectos:
1. [panel Pro expandido, botón "Quiero probar Pro 7 días gratis"] Es la ÚNICA acción primaria visible cuando el panel está abierto (el CTA del pie se oculta correctamente), pero usa radius-card (14px), padding 13px, font-size 13.5px y sin sombra — mide ~42px de alto, por debajo del mínimo de 48px, y no coincide con el tratamiento del CTA del pie (.btn-cta: radius-btn 12px, padding 16px, sombra glow, font 15px, ~53px de alto). Dos botones con el mismo rol (primario único) con dos pesos visuales distintos. Fix: unificar .btn-pro-primario con los mismos tokens de .btn-cta (mismo padding/radius/sombra, min-height 48px).
2. [checklist "Recetas y cotizaciones ilimitadas / Resumen mensual / Escanea tus facturas", debajo del toggle] El ícono de check sigue siendo el carácter unicode "✓" de texto (ver Paywall.tsx línea 122-124), no un checkmark SVG custom — viola la regla dura de superficies de conversión ("checkmarks custom, nunca el ✓ del sistema") justo en el único argumento de venta de Pro visible por defecto. Fix: reemplazar el "✓" de texto por el SVG custom (círculo con tinte de acento + trazo de check) que ya se usa en otras pantallas del kit.
3. [nota de pago "activa 'Quiero un periodo gratis'..." y nota de cancelación "...desde Hotmart — te mostramos cómo"] Solo la primera mención de "Hotmart" (en la nota de moneda) se aclara ahora; las otras 2 siguen sueltas sin contexto. Para un avatar que "teme la tecnología" (ficha de avatar), cada mención nueva sin recordatorio puede reabrir la duda de qué es. Fix: agregar un paréntesis corto la primera vez que aparece en cada bloque distinto, o un link fijo "¿Qué es Hotmart?" cerca de la primera mención visible del bloque.
4. [panel Pro expandido completo] Sigue siendo una secuencia larga (nota de moneda → 2 tarjetas de precio → timeline de 3 pasos → nota de cancelación → botón → 2 notas más) antes y después del CTA de conversión — fricción de scroll ya señalada en rondas anteriores y aceptada como no bloqueante por decisión del usuario; se mantiene en el reporte solo como seguimiento, no como bloqueante.
5. [watermark "Radar" en la tarjeta Gratis, esquina superior derecha] Subió de opacidad (.2→.3) y ahora es perceptible sin zoom — mejora confirmada; solo verificar que la línea diagonal del "sweep" no se recorte contra el borde de la tarjeta en anchos menores a 375px.
