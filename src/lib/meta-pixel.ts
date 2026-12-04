// Envoltorio delgado sobre el Pixel de Meta (instalado en index.html). Solo dispara eventos
// estándar sin ningún dato personal (ni correo, ni nombre, ni teléfono, ni la URL con query string).
declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void
  }
}

function fbq(...args: unknown[]) {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    window.fbq(...args)
  }
}

/** Se dispara en cada cambio de pantalla DESPUÉS de la carga inicial (esa ya la cuenta el script
 * base de index.html) — para no contar la primera vista dos veces. */
export function registrarCambioDePantalla() {
  fbq('track', 'PageView')
}

/** El usuario vio su primer precio sugerido en el onboarding (paso 6). */
export function registrarResultadoOnboarding() {
  fbq('track', 'Lead')
}

/** El usuario va a pagar en Hotmart (botón "Continuar a pagar →" en /login). */
export function registrarInicioDePago() {
  fbq('track', 'InitiateCheckout')
}
