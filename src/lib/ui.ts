import type { FocusEvent } from 'react'

/** Si un input numérico/texto trae un valor de EJEMPLO precargado (no vacío) y la persona
 * empieza a escribir sin borrar primero, su número se mezcla con el de ejemplo (ej. escribir
 * "25000" sobre un "18000" ya puesto da "1800025000"). Seleccionar todo el texto al enfocar el
 * campo hace que escribir directamente lo reemplace, como espera cualquiera. */
export function seleccionarTodoAlEnfocar(e: FocusEvent<HTMLInputElement>) {
  e.target.select()
}
