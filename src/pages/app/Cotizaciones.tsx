import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAppStore } from '../../lib/appStore'
import { redondearPrecioVenta } from '../../lib/costeo'
import { Toast, useToast } from '../../components/Toast'
import { Confetti, useConfeti } from '../../components/Confetti'
import { generarImagenCotizacion } from '../../lib/imagenCotizacion'
import { logEvent } from '../../lib/eventos'
import type { EstadoCotizacion, ItemCotizacion } from '../../lib/types'
import './Cotizaciones.css'

function fechaCotizacionTexto() {
  return `Cotización del ${new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}`
}

const FILTROS: { valor: 'todas' | EstadoCotizacion; label: string }[] = [
  { valor: 'todas', label: 'Todas' },
  { valor: 'vendida', label: 'Vendidas' },
  { valor: 'pendiente', label: 'Pendientes' },
  { valor: 'rechazada', label: 'Rechazadas' },
]

const IconoVolver = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M15 18l-6-6 6-6" /></svg>
)
const IconoVendida = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8"><path d="M20 6L9 17l-5-5" /></svg>
)
const IconoPendiente = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
)
const IconoRechazada = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8"><path d="M18 6L6 18M6 6l12 12" /></svg>
)
const IconoWhatsapp = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></svg>
)
const IconoDescargar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16"><path d="M12 3v12m0 0l-4-4m4 4l4-4" strokeLinecap="round" strokeLinejoin="round" /><path d="M5 19h14" strokeLinecap="round" /></svg>
)
const IconoOk = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5" /></svg>
)
const IconoReloj = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
)
const IconoX = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 12h8M12 8v8" transform="rotate(45 12 12)" /></svg>
)
const IconoAviso = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" /><path d="M12 9v4M12 17h.01" /></svg>
)
const IconoQuitar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
)
const IconoPapelera = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0l-1 14a2 2 0 01-2 2H7a2 2 0 01-2-2L4 6" /><path d="M10 11v6M14 11v6" /></svg>
)

function iconoEstado(estado: EstadoCotizacion) {
  if (estado === 'vendida') return <IconoVendida />
  if (estado === 'pendiente') return <IconoPendiente />
  return <IconoRechazada />
}

const ETIQUETA_ESTADO: Record<EstadoCotizacion, string> = { vendida: 'Marcar vendida', pendiente: 'Marcar pendiente', rechazada: 'Marcar rechazada' }

const MENSAJE_VENTA = '✨ ¡La mejor calidad al mejor precio!'

interface ItemPreview {
  recetaId?: string
  producto: string
  cantidad: number
  monto: number
}

interface PreviewCotizacion {
  items: ItemPreview[]
  total: number
}

interface FilaCotizacion {
  producto: string
  cantidad: string
}

export default function Cotizaciones() {
  const { recetas: todasLasRecetas, cotizaciones, cargandoCotizaciones, crearCotizacion, cambiarEstadoCotizacion, eliminarCotizacion, money, costear, modoCalculo, ajustarInventarioPorVenta, logoNegocio, nombreNegocio, lineaAtencion, plan, moneda } = useAppStore()
  // Una subreceta/adicional nunca se vende sola — solo las recetas completas se cotizan.
  const recetas = todasLasRecetas.filter((r) => !r.esSubreceta)
  const { toast, mostrarToast } = useToast()
  const { piezas, lanzar } = useConfeti()
  const location = useLocation()
  const [vista, setVista] = useState<'lista' | 'nueva' | 'revisar'>('lista')
  const [filtro, setFiltro] = useState<'todas' | EstadoCotizacion>('todas')

  const [cliente, setCliente] = useState('')
  const [filas, setFilas] = useState<FilaCotizacion[]>([])
  const [telefono, setTelefono] = useState('')
  const [preview, setPreview] = useState<PreviewCotizacion | null>(null)
  const [confettiIdx, setConfettiIdx] = useState<number | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [confirmandoEliminarIdx, setConfirmandoEliminarIdx] = useState<number | null>(null)

  function filaNuevaPara(nombreProducto: string): FilaCotizacion {
    const receta = recetas.find((r) => r.nombre === nombreProducto)
    return { producto: nombreProducto, cantidad: receta ? String(receta.unidades) : '' }
  }

  function abrirNueva() {
    setCliente('')
    const primeraReceta = recetas[0]
    setFilas(primeraReceta ? [filaNuevaPara(primeraReceta.nombre)] : [])
    setTelefono('')
    setVista('nueva')
  }

  function actualizarFila(idx: number, cambios: Partial<FilaCotizacion>) {
    setFilas((prev) => prev.map((f, i) => (i === idx ? { ...f, ...cambios } : f)))
  }

  function elegirProductoFila(idx: number, nombreNuevo: string) {
    // Al cambiar de producto, la cantidad vuelve al tamaño de tanda de ESA receta por defecto
    // — el usuario la puede cambiar después si el cliente quiere otra cantidad.
    actualizarFila(idx, filaNuevaPara(nombreNuevo))
  }

  function agregarFila() {
    const siguienteReceta = recetas.find((r) => !filas.some((f) => f.producto === r.nombre)) ?? recetas[0]
    if (siguienteReceta) setFilas((prev) => [...prev, filaNuevaPara(siguienteReceta.nombre)])
  }

  function quitarFila(idx: number) {
    setFilas((prev) => prev.filter((_, i) => i !== idx))
  }

  useEffect(() => {
    if ((location.state as { abrirNueva?: boolean } | null)?.abrirNueva) abrirNueva()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sigue siempre el modo elegido en Ajustes (Configuración) — así el precio de un producto es
  // idéntico al que muestra Recetas para esa misma receta, sin un interruptor propio que lo pueda
  // desviar. Se costea con el tamaño de tanda PROPIO de cada receta (así los insumos usados son
  // correctos) y luego se escala el precio por unidad a la cantidad real que pidió el cliente —
  // puede ser distinta al tamaño de tanda (ej. la receta rinde 5 pero el cliente quiere 12). El
  // monto de cada producto se redondea hacia arriba — en COP al múltiplo de $50 más cercano; en
  // monedas con centavos (USD/MXN/PEN), al centavo más cercano (ver redondearPrecioVenta en costeo.ts).
  function calcularItems(): ItemPreview[] | null {
    const items: ItemPreview[] = []
    for (const f of filas) {
      const cantidadNum = parseFloat(f.cantidad) || 0
      if (cantidadNum <= 0) return null
      const receta = recetas.find((r) => r.nombre === f.producto)
      const calc = receta ? costear(receta.insumosUsados, receta.margen, receta.horas, receta.unidades, receta.incluirManoDeObraEnSencillo, receta.subrecetasUsadas) : null
      const precioPorUnidad = calc ? calc.precioPorUnidad : 20000
      items.push({ recetaId: receta?.id, producto: f.producto, cantidad: cantidadNum, monto: redondearPrecioVenta(precioPorUnidad * cantidadNum, moneda) })
    }
    return items
  }

  function irARevisar() {
    if (!cliente.trim()) { mostrarToast(<IconoAviso />, 'Escribe el nombre del cliente.'); return }
    // El teléfono ya NO es obligatorio aquí — hay quienes prefieren guardar la cotización como
    // imagen y mandarla por otro medio (correo, otra app de mensajería, en persona).
    const items = calcularItems()
    if (!items) { mostrarToast(<IconoAviso />, 'Escribe cuántas unidades quiere el cliente de cada producto.'); return }
    setPreview({ items, total: items.reduce((acc, it) => acc + it.monto, 0) })
    setVista('revisar')
  }

  /** Guarda la cotización de una vez, sin pasar por la vista previa — para quien solo quiere
   * dejarla anotada (para su propio seguimiento/historial) sin generar una imagen ni mandarla
   * a ningún lado todavía. No exige teléfono. */
  async function guardarDirecto() {
    if (enviando) return
    if (!cliente.trim()) { mostrarToast(<IconoAviso />, 'Escribe el nombre del cliente.'); return }
    const items = calcularItems()
    if (!items) { mostrarToast(<IconoAviso />, 'Escribe cuántas unidades quiere el cliente de cada producto.'); return }
    setEnviando(true)
    const clienteFinal = cliente.trim() || 'Tu cliente'
    const soloDigitos = telefono.replace(/\D/g, '')
    const itemsParaGuardar: ItemCotizacion[] = items.map((it) => ({ recetaId: it.recetaId, producto: it.producto, cantidad: it.cantidad, monto: it.monto }))
    const ok = await crearCotizacion({ cliente: clienteFinal, telefono: soloDigitos || undefined, items: itemsParaGuardar })
    if (!ok) { mostrarToast(<IconoAviso />, 'No pudimos guardar la cotización. Intenta de nuevo.'); setEnviando(false); return }
    void logEvent('cotizacion_creada')
    mostrarToast(<IconoOk />, 'Cotización guardada.')
    setVista('lista')
    setEnviando(false)
  }

  /** Guarda la cotización como imagen para quien prefiera mandarla por otro medio (correo, otra
   * app de mensajería, en persona) — no abre WhatsApp y no exige número de teléfono. */
  async function guardarComoImagen() {
    if (!preview || enviando) return
    setEnviando(true)
    const clienteFinal = cliente.trim() || 'Tu cliente'
    const negocioFinal = nombreNegocio.trim() || 'MargenPro'

    const blob = await generarImagenCotizacion({
      logo: plan === 'pro' ? logoNegocio : null,
      nombreNegocio: negocioFinal,
      cliente: clienteFinal,
      items: preview.items.map((it) => ({ etiqueta: it.cantidad > 1 ? `${it.producto} x${it.cantidad}` : it.producto, montoTexto: money(it.monto) })),
      totalTexto: money(preview.total),
      mensajeVenta: MENSAJE_VENTA,
      fechaTexto: fechaCotizacionTexto(),
    })

    const soloDigitos = telefono.replace(/\D/g, '')
    const itemsParaGuardar: ItemCotizacion[] = preview.items.map((it) => ({ recetaId: it.recetaId, producto: it.producto, cantidad: it.cantidad, monto: it.monto }))
    const ok = await crearCotizacion({ cliente: clienteFinal, telefono: soloDigitos || undefined, items: itemsParaGuardar })
    if (!ok) {
      setEnviando(false)
      mostrarToast(<IconoAviso />, 'No pudimos guardar la cotización. Intenta de nuevo.')
      return
    }
    void logEvent('cotizacion_creada')

    if (blob) {
      const url = URL.createObjectURL(blob)
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = 'cotizacion.png'
      document.body.appendChild(enlace)
      enlace.click()
      enlace.remove()
      URL.revokeObjectURL(url)
      mostrarToast(<IconoOk />, 'Guardamos tu cotización como imagen — ya la puedes enviar por donde prefieras.')
    } else {
      mostrarToast(<IconoOk />, 'Anotado. No pudimos generar la imagen, pero la cotización ya quedó guardada.')
    }
    setVista('lista')
    setEnviando(false)
  }

  async function enviarPorWhatsapp() {
    if (!preview || enviando) return
    const soloDigitosValidar = telefono.replace(/\D/g, '')
    if (soloDigitosValidar.length < 7) { mostrarToast(<IconoAviso />, 'Escribe el número de WhatsApp del cliente para enviarla por ahí — o usa "Guardar" si prefieres mandarla por otro medio.'); return }
    setEnviando(true)
    const clienteFinal = cliente.trim() || 'Tu cliente'
    const soloDigitos = telefono.replace(/\D/g, '')
    const negocioFinal = nombreNegocio.trim() || 'MargenPro'
    const nombresProductos = preview.items.map((it) => it.producto).join(' y ')
    const notaContacto = lineaAtencion.trim() ? ` Si tienes alguna inquietud no dudes en contactarnos a nuestra línea de atención ${lineaAtencion.trim()} — será un gusto ayudarte.` : ''
    const mensaje = `Hola ${clienteFinal}! Te hablamos de ${negocioFinal}. Aquí tienes tu cotización de *${nombresProductos}*.${notaContacto} ${MENSAJE_VENTA}`

    // Se reserva la pestaña de WhatsApp ANTES de generar la imagen (que toma un instante) —
    // si se abre después de un await, los navegadores la bloquean por no verla como un clic directo.
    const ventanaWa = window.open('', '_blank')

    const blob = await generarImagenCotizacion({
      // El logo de marca es de los planes pagos — en el plan gratis la cotización sale sin logo.
      logo: plan === 'pro' ? logoNegocio : null,
      nombreNegocio: negocioFinal,
      cliente: clienteFinal,
      items: preview.items.map((it) => ({ etiqueta: it.cantidad > 1 ? `${it.producto} x${it.cantidad}` : it.producto, montoTexto: money(it.monto) })),
      totalTexto: money(preview.total),
      mensajeVenta: MENSAJE_VENTA,
      fechaTexto: fechaCotizacionTexto(),
    })

    const itemsParaGuardar: ItemCotizacion[] = preview.items.map((it) => ({ recetaId: it.recetaId, producto: it.producto, cantidad: it.cantidad, monto: it.monto }))
    const ok = await crearCotizacion({ cliente: clienteFinal, telefono: soloDigitos, items: itemsParaGuardar })
    if (!ok) {
      ventanaWa?.close()
      setEnviando(false)
      mostrarToast(<IconoAviso />, 'No pudimos guardar la cotización. Intenta de nuevo.')
      return
    }
    void logEvent('cotizacion_creada')

    let compartidoNativo = false
    if (blob) {
      const archivo = new File([blob], 'cotizacion.png', { type: 'image/png' })
      const navegadorComparte = typeof navigator.canShare === 'function' && navigator.canShare({ files: [archivo] })
      if (navegadorComparte) {
        try {
          await navigator.share({ files: [archivo], text: mensaje })
          compartidoNativo = true
        } catch (err) {
          if ((err as Error)?.name === 'AbortError') compartidoNativo = true // el usuario canceló a propósito, no forzar el respaldo
        }
      }
      if (compartidoNativo) {
        ventanaWa?.close()
      } else {
        const url = URL.createObjectURL(blob)
        const enlace = document.createElement('a')
        enlace.href = url
        enlace.download = 'cotizacion.png'
        document.body.appendChild(enlace)
        enlace.click()
        enlace.remove()
        URL.revokeObjectURL(url)
        const waUrl = `https://wa.me/${soloDigitos}?text=${encodeURIComponent(mensaje)}`
        if (ventanaWa) ventanaWa.location.href = waUrl
        else window.open(waUrl, '_blank')
        mostrarToast(<IconoReloj />, `Descargamos la imagen de tu cotización — adjúntala en WhatsApp. Te recordamos seguir con ${clienteFinal} en 2 días.`)
      }
    } else {
      const waUrl = `https://wa.me/${soloDigitos}?text=${encodeURIComponent(mensaje)}`
      if (ventanaWa) ventanaWa.location.href = waUrl
      else window.open(waUrl, '_blank')
    }

    if (blob === null || compartidoNativo) {
      mostrarToast(<IconoReloj />, `Anotado. Te recordamos hacerle seguimiento a ${clienteFinal} en 2 días.`)
    }
    setVista('lista')
    setEnviando(false)
  }

  async function cambiarEstado(idx: number, nuevoEstado: EstadoCotizacion) {
    const cotizacion = cotizaciones[idx]
    const estadoAnterior = cotizacion.estado
    if (estadoAnterior === nuevoEstado) return
    const ok = await cambiarEstadoCotizacion(cotizacion.id, nuevoEstado)
    if (!ok) { mostrarToast(<IconoAviso />, 'No pudimos actualizar la cotización. Intenta de nuevo.'); return }
    let insumosBajos: string[] = []
    if (nuevoEstado === 'vendida') {
      insumosBajos = ajustarInventarioPorVenta(cotizacion.items, -1)
    } else if (estadoAnterior === 'vendida') {
      ajustarInventarioPorVenta(cotizacion.items, 1)
    }
    if (nuevoEstado === 'vendida') {
      setConfettiIdx(idx)
      lanzar()
      mostrarToast(<IconoOk />, '¡Vendida! Esta es tu ganancia real de hoy.')
      if (insumosBajos.length) {
        setTimeout(() => mostrarToast(<IconoAviso />, `Se te está acabando: ${insumosBajos.join(', ')}.`), 4000)
      }
    } else if (nuevoEstado === 'rechazada') {
      mostrarToast(<IconoX />, 'Este cliente dijo que no — pero tu precio sigue siendo justo. Sigue cotizando.')
    }
  }

  async function eliminarCotizacionIdx(idx: number) {
    const cotizacion = cotizaciones[idx]
    const eraVendida = cotizacion.estado === 'vendida'
    const ok = await eliminarCotizacion(cotizacion.id)
    setConfirmandoEliminarIdx(null)
    if (!ok) { mostrarToast(<IconoAviso />, 'No pudimos eliminar esta cotización. Intenta de nuevo.'); return }
    if (eraVendida) {
      // Estaba vendida: al venderla se le había restado el stock a los insumos que usó — borrarla
      // se lo devuelve, para que tu inventario y tu ganancia real no queden descuadrados.
      ajustarInventarioPorVenta(cotizacion.items, 1)
      mostrarToast(<IconoOk />, 'Cotización eliminada — te devolvimos los insumos que había descontado.')
    } else {
      mostrarToast(<IconoOk />, 'Cotización eliminada.')
    }
  }

  const listaFiltrada = cotizaciones
    .map((c, idx) => ({ c, idx }))
    .filter(({ c }) => filtro === 'todas' || c.estado === filtro)

  if (vista === 'nueva') {
    // Desglose en 3 partes que suma EXACTO al monto ya redondeado de la fila: lo que de verdad
    // costó (insumos + tiempo + gastos del negocio, 0 en modo simple) y lo que queda de ganancia
    // se calcula por diferencia — así nunca hay un centavo de descuadre contra el precio mostrado.
    function calcularFila(f: FilaCotizacion): { monto: number; insumosYTiempo: number; gastosNegocio: number; ganancia: number } | null {
      const cantidadNum = parseFloat(f.cantidad) || 0
      if (cantidadNum <= 0) return null
      const receta = recetas.find((r) => r.nombre === f.producto)
      if (!receta) return { monto: redondearPrecioVenta(20000 * cantidadNum, moneda), insumosYTiempo: 0, gastosNegocio: 0, ganancia: 0 }
      const calc = costear(receta.insumosUsados, receta.margen, receta.horas, receta.unidades, receta.incluirManoDeObraEnSencillo, receta.subrecetasUsadas)
      const factor = cantidadNum / receta.unidades
      const monto = redondearPrecioVenta(calc.precioPorUnidad * cantidadNum, moneda)
      // costoBase ya excluye tu tiempo si "incluir mi tiempo" estaba apagado en modo simple — por
      // eso se resta de ahí (y no se suma costoManoDeObra directo, que no respeta ese interruptor).
      const gastosNegocio = (calc.costoFijoAsignado + calc.costoVariableAsignado) * factor
      const insumosYTiempo = calc.costoBase * factor - gastosNegocio
      return { monto, insumosYTiempo, gastosNegocio, ganancia: monto - insumosYTiempo - gastosNegocio }
    }
    const filasCalc = filas.map(calcularFila)
    const montosVivos = filasCalc.map((c) => c?.monto ?? null)
    const totalVivo = filasCalc.some((c) => c === null) ? null : filasCalc.reduce<number>((acc, c) => acc + (c?.monto ?? 0), 0)
    const desgloseVivo = filasCalc.some((c) => c === null) ? null : {
      insumosYTiempo: filasCalc.reduce<number>((acc, c) => acc + (c?.insumosYTiempo ?? 0), 0),
      gastosNegocio: filasCalc.reduce<number>((acc, c) => acc + (c?.gastosNegocio ?? 0), 0),
      ganancia: filasCalc.reduce<number>((acc, c) => acc + (c?.ganancia ?? 0), 0),
    }
    return (
      <>
        <button className="btn-atras-sub" onClick={() => setVista('lista')}><IconoVolver />Cotizaciones</button>
        <h2 className="titulo-seccion" style={{ fontSize: 19 }}>Nueva cotización</h2>
        {!recetas.length ? (
          <div className="vacio"><p>Primero costea una receta en la pestaña Recetas — así puedes cotizarla.</p></div>
        ) : (
          <>
            <div className="campo">
              <label>Nombre del cliente</label>
              <input value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Ej: Juliana Restrepo" />
            </div>
            <p className="ayuda-campo" style={{ marginBottom: 16 }}>
              {modoCalculo === 'real'
                ? 'Este precio ya incluye tus gastos reales (arriendo y demás), porque así lo configuraste en '
                : 'Este precio solo cubre insumos y tu margen — para que incluya tu arriendo y demás gastos, actívalo en '}
              <Link to="/app/ajustes" style={{ color: 'var(--accent)', fontWeight: 700, textDecoration: 'underline' }}>Configuración</Link>.
            </p>
            <h3 style={{ fontSize: 14, marginBottom: 10 }}>¿Qué le vas a cobrar?</h3>
            {filas.map((f, idx) => (
              <div key={idx} className="insumo-chip" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  <select style={{ flex: '1 1 160px', minWidth: 0, padding: '9px 8px', borderRadius: 9, border: '1.5px solid var(--sunken)', background: 'var(--surface)', fontSize: 12.5 }}
                    value={f.producto} onChange={(e) => elegirProductoFila(idx, e.target.value)}>
                    {recetas.map((r) => <option key={r.id} value={r.nombre}>{r.nombre}</option>)}
                  </select>
                  <input type="number" value={f.cantidad} onChange={(e) => actualizarFila(idx, { cantidad: e.target.value })} placeholder="Cant."
                    style={{ width: 64, flexShrink: 0, padding: '9px 8px', borderRadius: 9, border: '1.5px solid var(--sunken)', background: 'var(--surface)', fontSize: 12.5 }} />
                  {filas.length > 1 && <button onClick={() => quitarFila(idx)} aria-label="Quitar producto"><IconoQuitar /></button>}
                </div>
                <p className="ayuda-campo" style={{ margin: 0 }}>
                  Rinde {recetas.find((r) => r.nombre === f.producto)?.unidades ?? 1} por tanda{montosVivos[idx] !== null ? ` — ${money(montosVivos[idx] as number)}` : ''}
                </p>
              </div>
            ))}
            {filas.length < recetas.length && (
              <button className="btn-secundario" onClick={agregarFila}>+ Agregar otro producto</button>
            )}
            {totalVivo !== null && (
              <div className="tarjeta" style={{ margin: '16px 0', padding: '12px 16px' }}>
                <p style={{ fontSize: 12, color: 'var(--text-2)' }}>Le vas a cobrar en total</p>
                <p style={{ fontWeight: 800, fontSize: 22 }}>{money(totalVivo)}</p>
                {desgloseVivo && (
                  <div className="desglose-costo" style={{ marginTop: 10 }}>
                    <div className="fila"><span>Insumos y tu tiempo</span><span>{money(desgloseVivo.insumosYTiempo)}</span></div>
                    <div className="fila"><span>Tus gastos del negocio</span><span>{money(desgloseVivo.gastosNegocio)}</span></div>
                    <div className="fila"><span>Tu ganancia</span><span>{money(desgloseVivo.ganancia)}</span></div>
                  </div>
                )}
              </div>
            )}
            <div className="campo">
              <label>Número de WhatsApp del cliente (opcional)</label>
              <p className="ayuda-campo">Solo si la vas a enviar por WhatsApp — con el indicativo del país, solo números. Ej: 573001234567. Si prefieres mandarla por otro medio, déjalo vacío y usa "Guardar".</p>
              <input type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="Ej: 573001234567" />
            </div>
            <button className="btn-cta" onClick={irARevisar}>Revisar cotización →</button>
            <button className="btn-secundario" onClick={guardarDirecto} disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar'}</button>
          </>
        )}
        <Toast toast={toast} />
      </>
    )
  }

  if (vista === 'revisar' && preview) {
    return (
      <>
        <button className="btn-atras-sub" onClick={() => setVista('nueva')}><IconoVolver />Editar</button>
        <h2 className="titulo-seccion" style={{ fontSize: 19 }}>Así la va a ver tu cliente</h2>
        <div className="tarjeta-cotizacion">
          <img src={logoNegocio || '/isotipo.svg'} alt="Logo de tu negocio" className="logo-negocio" />
          <p className="nombre-negocio">{nombreNegocio.trim() || 'MargenPro'}</p>
          <div className="linea-cot"><span>Cliente</span><span>{cliente.trim() || 'Tu cliente'}</span></div>
          {preview.items.map((it, idx) => (
            <div className="linea-cot" key={idx}><span>{it.producto}{it.cantidad > 1 ? ` x${it.cantidad}` : ''}</span><span>{money(it.monto)}</span></div>
          ))}
          <div className="linea-cot total"><span>Total</span><span>{money(preview.total)}</span></div>
          <p className="mensaje-venta">{MENSAJE_VENTA}</p>
          <p className="fecha-cot">{fechaCotizacionTexto()}</p>
        </div>
        <button className="btn-cta" onClick={enviarPorWhatsapp} disabled={enviando}><IconoWhatsapp />{enviando ? 'Preparando…' : 'Enviar por WhatsApp'}</button>
        <button className="btn-secundario" onClick={guardarComoImagen} disabled={enviando}><IconoDescargar />{enviando ? 'Preparando…' : 'Guardar como imagen'}</button>
        <Toast toast={toast} />
      </>
    )
  }

  return (
    <>
      <h2 className="titulo-seccion">Cotizaciones</h2>
      <p className="sub-seccion">Lo que le has cotizado a tus clientes.</p>
      <button className="btn-cta" style={{ marginBottom: 14 }} onClick={abrirNueva}>+ Nueva cotización</button>
      <div className="fila-filtros">
        {FILTROS.map((f) => (
          <button key={f.valor} className={`filtro-chip${filtro === f.valor ? ' activo' : ''}`} onClick={() => setFiltro(f.valor)}>{f.label}</button>
        ))}
      </div>
      {cargandoCotizaciones ? (
        <div className="vacio"><p>Cargando tus cotizaciones…</p></div>
      ) : !listaFiltrada.length ? (
        <div className="vacio"><p>No hay cotizaciones en este filtro.</p></div>
      ) : (
        <div>
          {listaFiltrada.map(({ c, idx }) => (
            <div className="tarjeta" key={idx}>
              {confettiIdx === idx && <Confetti piezas={piezas} />}
              <div className="tarjeta-fila" style={{ marginBottom: 10 }}>
                <div className={`chip-icono${c.estado === 'rechazada' ? ' error' : c.estado === 'pendiente' ? ' aviso' : ''}`}>{iconoEstado(c.estado)}</div>
                <div className="info"><div className="nombre">{c.cliente}</div><div className="meta">{c.producto} · {c.fecha}</div></div>
                <div className="cifra">{money(c.monto)}</div>
                <button aria-label="Eliminar cotización" style={{ flexShrink: 0, color: 'var(--text-2)' }} onClick={() => setConfirmandoEliminarIdx(idx)}><IconoPapelera /></button>
              </div>
              <span className={`estado-pill ${c.estado}`}>{c.estado}</span>
              {confirmandoEliminarIdx === idx ? (
                <div style={{ marginTop: 12 }}>
                  <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                    {c.estado === 'vendida'
                      ? 'Esta cotización está vendida — al eliminarla te devolvemos los insumos que había descontado. Hazlo solo si fue una venta equivocada o duplicada, no para "deshacer" una venta real.'
                      : '¿Eliminar esta cotización para siempre?'}
                  </p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn-secundario" style={{ margin: 0, width: 'auto', flex: 1 }} onClick={() => setConfirmandoEliminarIdx(null)}>Cancelar</button>
                    <button className="btn-secundario" style={{ margin: 0, width: 'auto', flex: 1, borderColor: 'rgb(var(--error-tint)/.4)', color: 'var(--error)' }} onClick={() => eliminarCotizacionIdx(idx)}>Eliminar</button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                  {(['vendida', 'pendiente', 'rechazada'] as EstadoCotizacion[]).filter((e) => e !== c.estado).map((e) => (
                    <button key={e} className="btn-secundario" style={{ margin: 0, ...(e === 'rechazada' ? { borderColor: 'rgb(var(--error-tint)/.4)', color: 'var(--error)' } : {}) }} onClick={() => cambiarEstado(idx, e)}>
                      {ETIQUETA_ESTADO[e]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <Toast toast={toast} />
    </>
  )
}
