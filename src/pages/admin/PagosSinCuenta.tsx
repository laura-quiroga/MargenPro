import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'

interface FilaPago { id: string; correo: string; evento: string; transaccion: string | null; created_at: string }

export default function AdminPagosSinCuenta() {
  const [filas, setFilas] = useState<FilaPago[] | null>(null)

  useEffect(() => {
    let activo = true
    supabase.from('hotmart_pagos_sin_cuenta').select('*').order('created_at', { ascending: false }).limit(100).then(({ data }) => {
      if (!activo) return
      setFilas((data as FilaPago[] | null) ?? [])
    })
    return () => { activo = false }
  }, [])

  return (
    <div>
      <h1 className="admin-titulo">Pagos sin cuenta</h1>
      <p className="admin-subtitulo">Pagos aprobados en Hotmart con un correo que no coincide con ninguna cuenta de MargenPro — probablemente la persona escribió un correo distinto al de su registro. Dale el plan a mano desde "Usuarios" una vez ubiques a quién corresponde.</p>

      {filas && filas.length === 0 ? (
        <div className="admin-seccion">
          <div className="admin-sin-datos-bloque">
            <strong>Sin casos pendientes</strong>
            Cuando un pago aprobado (o una cancelación/reembolso) no encuentre la cuenta por el
            correo, aparecerá acá con la fecha, el correo usado y el tipo de evento.
          </div>
        </div>
      ) : (
        <div className="admin-seccion">
          <h3>Casos pendientes</h3>
          <table className="admin-tabla">
            <thead><tr><th>Fecha</th><th>Correo en Hotmart</th><th>Evento</th><th>Transacción</th></tr></thead>
            <tbody>
              {(filas ?? []).map((f) => (
                <tr key={f.id}>
                  <td>{new Date(f.created_at).toLocaleString('es-CO')}</td>
                  <td>{f.correo}</td>
                  <td>{f.evento}</td>
                  <td>{f.transaccion ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
