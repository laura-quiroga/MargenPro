import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PhoneFrame from '../components/PhoneFrame'
import { Toast, useToast } from '../components/Toast'
import { guardarIntentoDeCompra } from '../lib/hotmart'
import './Paywall.css'

const PRECIO_ANUAL_FINAL = 6.99

function PrecioAnualAnimado() {
  const [valor, setValor] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setValor(PRECIO_ANUAL_FINAL); return }
    let inicio: number | null = null
    const duracion = 700
    let raf = 0
    function paso(ts: number) {
      if (inicio === null) inicio = ts
      const prog = Math.min((ts - inicio) / duracion, 1)
      setValor(Number((PRECIO_ANUAL_FINAL * (1 - Math.pow(1 - prog, 3))).toFixed(2)))
      if (prog < 1) raf = requestAnimationFrame(paso)
    }
    raf = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(raf)
  }, [])
  return <>${valor.toFixed(2)}</>
}

/** Mismo dispositivo de firma que la landing ("Radar de Ganancia"), en miniatura, como marca
 * de agua sutil en la tarjeta recomendada — el detalle de identidad propia que pedía el
 * revisor-visual (ver docs/revisiones/paywall-veredicto.md, defecto de identidad). */
function RadarFirmaMini() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="radar-firma-mini">
      <circle cx="50" cy="50" r="44" fill="none" stroke="var(--accent)" strokeOpacity=".5" strokeWidth="1.2" strokeDasharray="2 5" />
      <circle cx="50" cy="50" r="28" fill="none" stroke="var(--accent)" strokeOpacity=".6" strokeWidth="1.2" strokeDasharray="2 5" />
      <line x1="50" y1="50" x2="84" y2="20" stroke="var(--accent)" strokeOpacity=".7" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="50" cy="50" r="2.5" fill="var(--accent)" fillOpacity=".7" />
    </svg>
  )
}

function IconoAvisoPago() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M12 9v4M12 17h.01" /><circle cx="12" cy="12" r="9" />
    </svg>
  )
}

function IconoChevron({ abierto }: { abierto: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"
      style={{ flexShrink: 0, transform: abierto ? 'rotate(180deg)' : 'none', transition: 'transform .2s ease' }}>
      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Misma marca del radar, en tamaño de ícono en línea — segunda nota de identidad (la primera
 * es la del plan recomendado), esta vez junto a la garantía, para que la promesa de "15 días"
 * se vea firmada por el mismo mecanismo y no por un ícono genérico de candado/escudo. */
function RadarFirmaIcono() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="19" height="19" className="radar-firma-icono">
      <circle cx="12" cy="12" r="10.5" fill="none" stroke="var(--accent)" strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="1.2 3" />
      <circle cx="12" cy="12" r="6" fill="none" stroke="var(--accent)" strokeOpacity=".7" strokeWidth="1.5" strokeDasharray="1.2 3" />
      <line x1="12" y1="12" x2="19.5" y2="5.5" stroke="var(--accent)" strokeOpacity=".85" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="12" r="1.6" fill="var(--accent)" />
    </svg>
  )
}

export default function Paywall() {
  const navigate = useNavigate()
  const [planElegido, setPlanElegido] = useState<'anual' | 'mensual'>('anual')
  const [verPro, setVerPro] = useState(false)
  const { toast, mostrarToast } = useToast()

  function elegirPro() {
    try {
      guardarIntentoDeCompra(planElegido)
    } catch {
      mostrarToast(<IconoAvisoPago />, 'No pudimos guardar tu plan elegido — igual puedes elegirlo de nuevo después de crear tu cuenta.')
    }
    navigate('/login')
  }

  return (
    <PhoneFrame onBack={() => navigate('/onboarding')}>
      <div className="paywall">
        <div className="pantalla-contenido">
          <div className="hero-hundido">
            <div className="paso-indicador entrada" style={{ textAlign: 'center' }}>Tu primer costeo está listo</div>
            <p className="sub entrada" style={{ textAlign: 'center', fontSize: 14.5, marginBottom: 2 }}>Son las 10pm y sacas la libreta para hacer cuentas. No sabes si ganaste o perdiste, y tu familia pregunta "¿cómo va el negocio?"</p>
            <h2 className="entrada" style={{ fontSize: 21, textAlign: 'center', marginBottom: 4 }}>El <span className="acento">Radar de Ganancia</span> te dice si ganaste o perdiste</h2>
          </div>

          <div className="plan recomendado informativa entrada">
            <div className="inner">
              <RadarFirmaMini />
              <span className="badge badge-neutro">EMPIEZA AQUÍ</span>
              <div className="nombre-plan">Gratis</div>
              <div className="precio-plan">$0</div>
              <div className="nota-plan">3 recetas y cotizaciones con tu costo real, sin tarjeta</div>
              <div className="ahorro ahorro-neutro">El resumen mensual completo es de Pro</div>
            </div>
          </div>

          <button
            type="button"
            className="btn-texto toggle-pro entrada"
            aria-expanded={verPro}
            onClick={() => setVerPro((v) => !v)}
          >
            {verPro ? 'Ocultar planes Pro' : 'Ver planes Pro (desde $6.99/mes)'}
            <IconoChevron abierto={verPro} />
          </button>

          {!verPro && (
            <ul className="valor-pro-resumen entrada">
              <li><span className="check-custom">✓</span> Recetas y cotizaciones ilimitadas</li>
              <li><span className="check-custom">✓</span> Resumen mensual: ganaste o perdiste</li>
              <li><span className="check-custom">✓</span> Escanea tus facturas con la cámara</li>
            </ul>
          )}

          <div className={`pro-colapsable${verPro ? ' abierto' : ''}`} aria-hidden={!verPro}>
           <div className="inner-colapsable">
            <p className="nota-moneda entrada">A diferencia del plan gratis, Pro pide una tarjeta — el cobro lo procesa Hotmart, una pasarela de pago segura (precio en USD).</p>
            <div
              className={`plan entrada${planElegido === 'anual' ? ' seleccionado' : ''}`}
              role="button" tabIndex={verPro ? 0 : -1} aria-pressed={planElegido === 'anual'}
              onClick={() => setPlanElegido('anual')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setPlanElegido('anual') }}
            >
              <span className="badge">MÁS POPULAR</span>
              <div className="nombre-plan">Anual</div>
              <div className="precio-plan"><PrecioAnualAnimado /> <span>/mes</span></div>
              <div className="nota-plan">Se cobra $83.88/año</div>
              <div className="ahorro">3 meses gratis</div>
            </div>
            <div
              className={`plan entrada${planElegido === 'mensual' ? ' seleccionado' : ''}`}
              role="button" tabIndex={verPro ? 0 : -1} aria-pressed={planElegido === 'mensual'}
              onClick={() => setPlanElegido('mensual')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setPlanElegido('mensual') }}
            >
              <div className="nombre-plan">Mensual</div>
              <div className="precio-plan">$9.99 <span>/mes</span></div>
              <div className="nota-plan">Se cobra mes a mes</div>
              <div className="ahorro ahorro-neutro">Cancelas cuando quieras</div>
            </div>

            <div className="timeline-trial entrada">
              <div className="punto-timeline"><div className="circulo activo">1</div><div className="texto"><strong>Hoy</strong><span>Pagas $0</span></div></div>
              <div className="linea-timeline" />
              <div className="punto-timeline"><div className="circulo">2</div><div className="texto"><strong>Antes del día 7</strong><span>Cancela si no quieres seguir</span></div></div>
              <div className="linea-timeline" />
              <div className="punto-timeline"><div className="circulo">3</div><div className="texto"><strong>Día 7</strong><span>Si no cancelaste, empieza tu plan</span></div></div>
            </div>
            <p className="sub entrada" style={{ textAlign: 'center', fontSize: '12.5px', marginTop: 10 }}>Cancelas cuando quieras desde Hotmart — <Link to="/como-cancelar" tabIndex={verPro ? 0 : -1}>te mostramos cómo</Link>, en 2 clics, sin llamadas ni trámites.</p>
            <button className="btn-pro-primario" tabIndex={verPro ? 0 : -1} onClick={elegirPro}>Quiero probar Pro 7 días gratis (plan {planElegido === 'anual' ? 'Anual' : 'Mensual'}) →</button>
            <p className="nota-paso-pago"><IconoAvisoPago /> En la página de pago de Hotmart, activa "Quiero un periodo gratis" para que los 7 días de Pro empiecen sin costo.</p>
            <p className="nota-garantia"><RadarFirmaIcono /> Pago seguro procesado por Hotmart · si pagas y no te convence, garantía propia de MargenPro · 15 días</p>
           </div>
          </div>
        </div>
        <div className={`pantalla-footer${verPro ? ' atenuado' : ''}`}>
          <button className="btn-cta" tabIndex={verPro ? -1 : 0} onClick={() => navigate('/login')}>Quiero mi primer costeo gratis →</button>
          <p className="nota-plan-elegido" style={{ fontSize: 11.5 }}>Sin tarjeta, sin compromiso — pasas a Pro cuando quieras</p>
        </div>
      </div>
      <Toast toast={toast} />
    </PhoneFrame>
  )
}
