// Edge Function: hotmart-webhook
// Recibe los avisos automáticos de Hotmart (compra aprobada, cancelación, reembolso,
// contracargo, vencimiento) y activa/desactiva el plan pago de ese comprador en MargenPro, sin
// que nadie tenga que hacerlo a mano. Verifica que el aviso venga REALMENTE de Hotmart
// comparando la cabecera "x-hotmart-hottok" contra el secreto guardado en este servidor (nunca
// en el código ni en el frontend, variable de entorno HOTTOK_SECRETO) — si no coincide, se
// rechaza sin tocar nada.
//
// Eventos que ACTIVAN el plan pago ("pro"): PURCHASE_APPROVED, PURCHASE_COMPLETE.
// Eventos que LO QUITAN (vuelve a "gratis"): PURCHASE_CANCELED, PURCHASE_REFUNDED,
// PURCHASE_CHARGEBACK, PURCHASE_EXPIRED. SUBSCRIPTION_CANCELLATION se ignora a propósito: según
// /como-cancelar, al cancelar la persona sigue teniendo acceso hasta el final del período que ya
// pagó — quitarle el plan apenas cancela (en vez de cuando ese período vence, PURCHASE_EXPIRED)
// rompería esa promesa.
// Cualquier otro evento se ignora.
//
// Siempre responde 200 si el hottok es válido (incluso si el evento no aplicaba a nada), porque
// si Hotmart recibe un error distinto de 200 reintenta el mismo aviso sin parar.

import { createClient } from 'npm:@supabase/supabase-js@2'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const HOTTOK_SECRETO = Deno.env.get('HOTTOK_SECRETO')

const EVENTOS_ACTIVAN: Record<string, true> = {
  PURCHASE_APPROVED: true,
  PURCHASE_COMPLETE: true,
}
const EVENTOS_DESACTIVAN: Record<string, true> = {
  PURCHASE_CANCELED: true,
  PURCHASE_REFUNDED: true,
  PURCHASE_CHARGEBACK: true,
  PURCHASE_EXPIRED: true,
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

// Compara dos strings byte a byte sin salir antes ante la primera diferencia — una comparación
// normal (!==/===) de JS corta en cuanto encuentra un byte distinto, y ese tiempo de respuesta
// ligeramente menor es, en teoría, una pista que un atacante podría medir para adivinar el
// secreto carácter por carácter. Siempre recorre el largo completo del secreto guardado.
function compararEnTiempoConstante(recibido: string, esperado: string): boolean {
  const a = new TextEncoder().encode(recibido)
  const b = new TextEncoder().encode(esperado)
  let diferencia = a.length ^ b.length
  for (let i = 0; i < b.length; i++) {
    diferencia |= (a[i] ?? 0) ^ b[i]
  }
  return diferencia === 0
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405)
  try {
    return await manejar(req)
  } catch (e) {
    console.error('hotmart-webhook error:', e)
    return json({ ok: false }, 200)
  }
})

async function manejar(req: Request): Promise<Response> {
  if (!HOTTOK_SECRETO) {
    console.error('hotmart-webhook: falta configurar el secreto HOTTOK_SECRETO en este servidor.')
    return json({ ok: false }, 200)
  }

  // Hotmart manda el hottok en la cabecera x-hotmart-hottok (confirmado con una prueba real de
  // Hotmart) — se compara contra el secreto guardado en este servidor antes de leer nada más.
  const hottokRecibido = req.headers.get('x-hotmart-hottok')
  if (!hottokRecibido || !compararEnTiempoConstante(hottokRecibido, HOTTOK_SECRETO)) {
    console.error('hotmart-webhook: hottok inválido — aviso rechazado, no viene de Hotmart.')
    return json({ ok: false, error: 'hottok inválido' }, 401)
  }

  const body = await req.json().catch(() => null) as Record<string, unknown> | null
  if (!body) return json({ ok: false }, 200)

  const evento = body.event as string | undefined
  const data = body.data as Record<string, unknown> | undefined
  const buyer = data?.buyer as Record<string, unknown> | undefined
  const correo = (buyer?.email as string | undefined)?.trim()
  // Hotmart manda la fecha de creación del evento en milisegundos — se usa para ignorar avisos
  // que lleguen desordenados (reintentos de red, colas) y no reactiven/cancelen un plan con un
  // evento más viejo que el último ya aplicado para esa cuenta.
  const creationDateMs = body.creation_date as number | undefined
  const eventoEn = typeof creationDateMs === 'number' ? new Date(creationDateMs).toISOString() : null

  if (!evento || !correo) return json({ ok: true, procesado: false })

  let nuevoPlan: 'pro' | 'gratis' | null = null
  if (EVENTOS_ACTIVAN[evento]) nuevoPlan = 'pro'
  else if (EVENTOS_DESACTIVAN[evento]) nuevoPlan = 'gratis'
  if (!nuevoPlan) return json({ ok: true, procesado: false })

  const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
  const { data: resultado, error } = await supabaseAdmin.rpc('hotmart_actualizar_plan', {
    correo_comprador: correo,
    nuevo_plan: nuevoPlan,
    p_evento_en: eventoEn,
  })
  if (error) {
    console.error('hotmart-webhook: error actualizando el plan:', error)
    return json({ ok: false }, 200)
  }

  // El pago (o cancelación) es real, pero no hay ninguna cuenta de MargenPro con ese correo —
  // casi siempre porque la persona escribió un correo distinto al de su cuenta en Hotmart. Se
  // deja registrado para que la dueña lo revise a mano en el panel (sección "Pagos sin cuenta").
  if (resultado !== true) {
    const purchase = data?.purchase as Record<string, unknown> | undefined
    const transaccion = (purchase?.transaction as string | undefined) ?? null
    const { error: errorRegistro } = await supabaseAdmin
      .from('hotmart_pagos_sin_cuenta')
      .insert({ correo, evento, transaccion })
    if (errorRegistro) console.error('hotmart-webhook: no se pudo registrar el pago sin cuenta:', errorRegistro)
  }

  return json({ ok: true, procesado: true, cuentaEncontrada: resultado === true })
}
