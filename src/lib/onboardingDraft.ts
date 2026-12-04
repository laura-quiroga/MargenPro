import type { Moneda, UnidadInsumo } from './types'

/** Lo que la persona cargó en el onboarding (sin cuenta todavía) — se guarda en el navegador
 * mientras avanza, y se usa UNA sola vez para poblar su cuenta real apenas se registra, en vez
 * de perderse como pasaba antes. */
export interface BorradorOnboarding {
  moneda: Moneda
  insumos: { nombre: string; unidad: UnidadInsumo; unidadesQueTrae: number; precio: number }[]
  receta: { nombre: string; margen: number; usos: number[] }
}

const CLAVE = 'margenpro_onboarding_borrador'

export function guardarBorradorOnboarding(datos: BorradorOnboarding): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos))
  } catch {
    // Almacenamiento no disponible (ej. navegación privada) — no es crítico, el peor caso es
    // que esta persona tenga que volver a cargar su insumo después de crear la cuenta.
  }
}

export function leerBorradorOnboarding(): BorradorOnboarding | null {
  try {
    const crudo = localStorage.getItem(CLAVE)
    if (!crudo) return null
    const datos = JSON.parse(crudo) as BorradorOnboarding
    if (!datos || !Array.isArray(datos.insumos) || !datos.insumos.length || !datos.receta?.nombre) return null
    return datos
  } catch {
    return null
  }
}

export function borrarBorradorOnboarding(): void {
  try {
    localStorage.removeItem(CLAVE)
  } catch {
    // nada que hacer si el almacenamiento no está disponible
  }
}
