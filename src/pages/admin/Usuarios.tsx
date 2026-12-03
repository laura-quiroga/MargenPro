import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import InfoTooltip from '../../components/InfoTooltip'

const IconoUsuarios = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><path d="M16 6.2a3.2 3.2 0 010 6M21 20c0-2.8-1.9-5.1-4.5-5.8" /></svg>
)
const IconoRayo = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h7l-1 8 11-14h-7l1-6z" /></svg>
)
const IconoAncla = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="2.2" /><path d="M12 7v14M5 12H2a10 10 0 0020 0h-3M5 12a7 7 0 0014 0" /></svg>
)

interface FilaUsuario {
  user_id: string
  email: string
  name: string | null
  role: 'user' | 'admin'
  access_status: 'active' | 'disabled'
  plan: 'gratis' | 'pro'
  source: string | null
  acceso_temporal_desde: string | null
  acceso_temporal_hasta: string | null
  created_at: string
  insumos_count: number
  recetas_count: number
  cotizaciones_count: number
}

const CATEGORIAS = [
  { valor: '', etiqueta: 'Sin clasificar' },
  { valor: 'cliente', etiqueta: 'Cliente (pagó)' },
  { valor: 'afiliado', etiqueta: 'Afiliado' },
  { valor: 'regalo', etiqueta: 'Regalo / prueba' },
] as const

type FiltroCategoria = 'todos' | 'cliente' | 'afiliado' | 'regalo'

function formatearFecha(iso: string): string {
  return new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function AdminUsuarios() {
  const [filas, setFilas] = useState<FilaUsuario[] | null>(null)
  const [retencion, setRetencion] = useState<{ d1: number; d7: number; d30: number } | null>(null)
  const [emailNuevo, setEmailNuevo] = useState('')
  const [nombreNuevo, setNombreNuevo] = useState('')
  const [invitando, setInvitando] = useState(false)
  const [mensaje, setMensaje] = useState<string | null>(null)
  const [miPropioId, setMiPropioId] = useState<string | null>(null)
  const [confirmandoRol, setConfirmandoRol] = useState<string | null>(null)
  const [cambiandoRol, setCambiandoRol] = useState(false)
  const [filtroCategoria, setFiltroCategoria] = useState<FiltroCategoria>('todos')

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setMiPropioId(data.user?.id ?? null))
  }, [])

  async function cargar() {
    const { data } = await supabase.rpc('admin_resumen_usuarios')
    setFilas((data as FilaUsuario[] | null) ?? [])
    const { data: eventos } = await supabase.from('event_log').select('user_id, created_at').eq('evento', 'sesion_iniciada')
    if (eventos && data) {
      const altaPorUsuario = new Map((data as FilaUsuario[]).map((f) => [f.user_id, new Date(f.created_at).getTime()]))
      const conSesionEnDia = (dias: number) => {
        const usuarios = new Set<string>()
        eventos.forEach((e) => {
          const alta = altaPorUsuario.get(e.user_id)
          if (alta === undefined) return
          const diffDias = (new Date(e.created_at).getTime() - alta) / 86400000
          if (diffDias >= dias && diffDias < dias + 1) usuarios.add(e.user_id)
        })
        return usuarios.size
      }
      const totalUsuarios = (data as FilaUsuario[]).length || 1
      setRetencion({
        d1: Math.round((conSesionEnDia(1) / totalUsuarios) * 100),
        d7: Math.round((conSesionEnDia(7) / totalUsuarios) * 100),
        d30: Math.round((conSesionEnDia(30) / totalUsuarios) * 100),
      })
    }
  }

  useEffect(() => { cargar() }, [])

  async function invitar() {
    if (!emailNuevo.trim() || !emailNuevo.includes('@')) { setMensaje('Escribe un correo válido.'); return }
    setInvitando(true)
    setMensaje(null)
    const { data: sesion } = await supabase.auth.getSession()
    const token = sesion.session?.access_token
    const { data, error } = await supabase.functions.invoke('admin-invitar-usuario', {
      body: { email: emailNuevo.trim(), name: nombreNuevo.trim() || undefined },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
    setInvitando(false)
    if (error || !data?.ok) { setMensaje('No pudimos enviar la invitación. Intenta de nuevo.'); return }
    setMensaje('Invitación enviada.')
    setEmailNuevo('')
    setNombreNuevo('')
    cargar()
  }

  async function cambiarAcceso(userId: string, nuevo: 'active' | 'disabled') {
    // Nunca un update directo a profiles — role/access_status solo se pueden cambiar vía esta
    // función protegida (verificada en el servidor), para que nadie pueda auto-ascenderse a admin.
    const { error } = await supabase.rpc('admin_actualizar_usuario', { target_user_id: userId, nuevo_access_status: nuevo })
    if (error) { setMensaje('No pudimos cambiar el estado. Intenta de nuevo.'); return }
    setFilas((prev) => prev?.map((f) => (f.user_id === userId ? { ...f, access_status: nuevo } : f)) ?? null)
  }

  async function cambiarRol(userId: string, nuevo: 'user' | 'admin') {
    setCambiandoRol(true)
    const { error } = await supabase.rpc('admin_actualizar_usuario', { target_user_id: userId, nuevo_role: nuevo })
    setCambiandoRol(false)
    setConfirmandoRol(null)
    if (error) { setMensaje('No pudimos cambiar el rol. Intenta de nuevo.'); return }
    setFilas((prev) => prev?.map((f) => (f.user_id === userId ? { ...f, role: nuevo } : f)) ?? null)
  }

  // Mientras no esté conectado el webhook de Hotmart, así es como una venta real se refleja en
  // la app: el dueño confirma el pago a mano y marca aquí al usuario como "Pro". Cuando el
  // webhook exista, esto pasa a ser automático y este botón queda como respaldo manual.
  async function cambiarPlan(userId: string, nuevo: 'gratis' | 'pro') {
    const { error } = await supabase.rpc('admin_actualizar_usuario', { target_user_id: userId, nuevo_plan: nuevo })
    if (error) { setMensaje('No pudimos cambiar el plan. Intenta de nuevo.'); return }
    setFilas((prev) => prev?.map((f) => (f.user_id === userId ? { ...f, plan: nuevo } : f)) ?? null)
  }

  // La categoría es solo una etiqueta tuya (afiliado/cliente/regalo) — no cambia nada del
  // acceso real; eso sigue siendo "Marcar como Pro" + "Activar/Desactivar" de siempre.
  async function cambiarCategoria(userId: string, nuevaCategoria: string) {
    const { error } = await supabase.rpc('admin_actualizar_usuario', { target_user_id: userId, nuevo_source: nuevaCategoria })
    if (error) { setMensaje('No pudimos guardar la categoría. Intenta de nuevo.'); return }
    setFilas((prev) => prev?.map((f) => (f.user_id === userId ? { ...f, source: nuevaCategoria || null } : f)) ?? null)
  }

  // Da Pro por 1 o 2 meses exactos, con fecha de inicio y vencimiento guardadas. Una tarea
  // automática (una vez al día, en el servidor) le quita el Pro sola cuando se cumple la fecha
  // — no depende de que tú te acuerdes de entrar a desactivarlo.
  async function darAccesoTemporal(userId: string, meses: number) {
    const { error } = await supabase.rpc('admin_dar_acceso_temporal', { target_user_id: userId, meses })
    if (error) { setMensaje('No pudimos dar el acceso temporal. Intenta de nuevo.'); return }
    const ahora = new Date()
    const hasta = new Date(ahora); hasta.setMonth(hasta.getMonth() + meses)
    setFilas((prev) => prev?.map((f) => (f.user_id === userId
      ? { ...f, plan: 'pro', acceso_temporal_desde: ahora.toISOString(), acceso_temporal_hasta: hasta.toISOString() }
      : f)) ?? null)
  }

  const usuariosActivosD7 = filas ? filas.filter((f) => new Date(f.created_at).getTime() >= Date.now() - 7 * 86400000).length : 0
  const filasFiltradas = filas?.filter((f) => filtroCategoria === 'todos' || f.source === filtroCategoria) ?? null

  return (
    <div>
      <h1 className="admin-titulo">Usuarios</h1>
      <p className="admin-subtitulo">Quiénes son, qué tanto activaron y a quién invitar.</p>
      {mensaje && <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 14 }}>{mensaje}</p>}

      <div className="admin-grid">
        <div className="admin-card">
          <div className="admin-card-icono"><IconoUsuarios /></div>
          <div className="admin-card-label">Total de usuarios</div>
          <div className="admin-card-valor">{filas?.length ?? '…'}</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-icono"><IconoRayo /></div>
          <div className="admin-card-label">Nuevos últimos 7 días</div>
          <div className="admin-card-valor">{filas ? usuariosActivosD7 : '…'}</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-icono"><IconoAncla /></div>
          <div className="admin-card-label">Retención D1 / D7 / D30<InfoTooltip texto="De cada 100 personas que se registran, cuántas vuelven a abrir la app 1, 7 y 30 días después. Si baja mucho, la app no está enganchando." /></div>
          {retencion ? (
            <div className="admin-card-valor" style={{ fontSize: 18 }}>{retencion.d1}% / {retencion.d7}% / {retencion.d30}%</div>
          ) : (
            <div className="admin-card-sin-datos">Necesita más días de datos de uso real.</div>
          )}
        </div>
      </div>

      <div className="admin-seccion">
        <h3>Invitar usuario</h3>
        <div className="admin-form-inline">
          <div className="campo">
            <label htmlFor="emailNuevo">Correo</label>
            <input id="emailNuevo" type="email" value={emailNuevo} onChange={(e) => setEmailNuevo(e.target.value)} placeholder="correo@ejemplo.com" />
          </div>
          <div className="campo">
            <label htmlFor="nombreNuevo">Nombre (opcional)</label>
            <input id="nombreNuevo" value={nombreNuevo} onChange={(e) => setNombreNuevo(e.target.value)} placeholder="Nombre" />
          </div>
          <button className="admin-btn" disabled={invitando} onClick={invitar}>{invitando ? 'Enviando…' : 'Invitar'}</button>
        </div>
      </div>

      <div className="admin-seccion">
        <h3>Todos los usuarios</h3>
        <p className="admin-card-sin-datos" style={{ marginBottom: 10 }}>
          La categoría es solo para que tú organices a quién le diste acceso y por qué — no afecta nada del acceso real.
        </p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
          {([
            ['todos', 'Todos'],
            ['cliente', 'Clientes que pagaron'],
            ['afiliado', 'Afiliados'],
            ['regalo', 'Regalos / pruebas'],
          ] as [FiltroCategoria, string][]).map(([valor, etiqueta]) => (
            <button
              key={valor}
              className={`admin-btn ${filtroCategoria === valor ? '' : 'admin-btn-secundario'}`}
              onClick={() => setFiltroCategoria(valor)}
            >
              {etiqueta}
            </button>
          ))}
        </div>
        {!filasFiltradas ? null : filasFiltradas.length === 0 ? (
          <p className="admin-card-sin-datos">
            {filtroCategoria === 'todos' ? 'Todavía no hay usuarios registrados.' : 'Nadie tiene esta categoría todavía.'}
          </p>
        ) : (
          <table className="admin-tabla">
            <thead>
              <tr><th>Correo</th><th>Nombre</th><th>Categoría</th><th>Insumos</th><th>Recetas</th><th>Cotizaciones</th><th>Rol</th><th>Estado</th><th>Plan<InfoTooltip texto="Hasta que conectemos el pago automático de Hotmart, marca aquí manualmente a quien ya te pagó de verdad." /></th><th></th></tr>
            </thead>
            <tbody>
              {filasFiltradas.map((f) => (
                <tr key={f.user_id}>
                  <td>{f.email}</td>
                  <td>{f.name ?? '—'}</td>
                  <td>
                    <select value={f.source ?? ''} onChange={(e) => cambiarCategoria(f.user_id, e.target.value)}>
                      {CATEGORIAS.map((c) => (
                        <option key={c.valor} value={c.valor}>{c.etiqueta}</option>
                      ))}
                    </select>
                    {(f.source === 'afiliado' || f.source === 'regalo') && (
                      <div style={{ marginTop: 6 }}>
                        <select
                          value=""
                          onChange={(e) => { if (e.target.value) darAccesoTemporal(f.user_id, Number(e.target.value)) }}
                        >
                          <option value="">Dar acceso por…</option>
                          <option value="1">1 mes</option>
                          <option value="2">2 meses</option>
                        </select>
                        {f.acceso_temporal_hasta && (
                          <div style={{ fontSize: 11.5, color: 'var(--text-2)', marginTop: 4 }}>
                            Desde {formatearFecha(f.acceso_temporal_desde!)}<br />
                            Hasta {formatearFecha(f.acceso_temporal_hasta)} (se quita solo)
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                  <td>{f.insumos_count}</td>
                  <td>{f.recetas_count}</td>
                  <td>{f.cotizaciones_count}</td>
                  <td><span className={`admin-badge ${f.role === 'admin' ? 'activo' : ''}`}>{f.role === 'admin' ? 'Administrador' : 'Usuario'}</span></td>
                  <td><span className={`admin-badge ${f.access_status === 'active' ? 'activo' : 'disabled'}`}>{f.access_status === 'active' ? 'Activo' : 'Desactivado'}</span></td>
                  <td>
                    <span className={`admin-badge ${f.plan === 'pro' ? 'activo' : ''}`}>{f.plan === 'pro' ? 'Pro' : 'Gratis'}</span>{' '}
                    {f.user_id !== miPropioId && (
                      <button className="admin-btn admin-btn-secundario" style={{ marginTop: 4 }} onClick={() => cambiarPlan(f.user_id, f.plan === 'pro' ? 'gratis' : 'pro')}>
                        {f.plan === 'pro' ? 'Pasar a Gratis' : 'Marcar como Pro'}
                      </button>
                    )}
                  </td>
                  <td style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    {f.access_status === 'active' ? (
                      <button className="admin-btn admin-btn-secundario" onClick={() => cambiarAcceso(f.user_id, 'disabled')}>Desactivar</button>
                    ) : (
                      <button className="admin-btn admin-btn-secundario" onClick={() => cambiarAcceso(f.user_id, 'active')}>Activar</button>
                    )}
                    {f.user_id === miPropioId ? (
                      <span className="admin-card-sin-datos" style={{ fontStyle: 'normal' }}>Eres tú</span>
                    ) : confirmandoRol === f.user_id ? (
                      <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span style={{ fontSize: 12.5 }}>{f.role === 'admin' ? '¿Quitarle el acceso de administrador?' : '¿Hacerlo administrador?'}</span>
                        <button className="admin-btn" disabled={cambiandoRol} onClick={() => cambiarRol(f.user_id, f.role === 'admin' ? 'user' : 'admin')}>Sí</button>
                        <button className="admin-btn admin-btn-secundario" disabled={cambiandoRol} onClick={() => setConfirmandoRol(null)}>No</button>
                      </span>
                    ) : (
                      <button className="admin-btn admin-btn-secundario" onClick={() => setConfirmandoRol(f.user_id)}>
                        {f.role === 'admin' ? 'Quitar admin' : 'Hacer admin'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
