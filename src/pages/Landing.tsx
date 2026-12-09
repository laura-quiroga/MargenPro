import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import './Landing.css'

const PRECIO_HEROE_FINAL = 160

function RadarFirma() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" style={{ width: '100%', height: '100%' }}>
      <circle cx="100" cy="100" r="88" fill="none" stroke="var(--accent)" strokeOpacity=".2" strokeWidth="1.5" strokeDasharray="3 7" />
      <circle cx="100" cy="100" r="60" fill="none" stroke="var(--accent)" strokeOpacity=".26" strokeWidth="1.5" strokeDasharray="3 7" />
      <circle cx="100" cy="100" r="32" fill="none" stroke="var(--accent)" strokeOpacity=".32" strokeWidth="1.5" strokeDasharray="3 7" />
      <line x1="100" y1="100" x2="166" y2="46" stroke="var(--accent)" strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" />
      <circle cx="100" cy="100" r="4.5" fill="var(--accent)" fillOpacity=".65" />
      <circle cx="166" cy="46" r="4.5" fill="var(--accent)" fillOpacity=".75" />
    </svg>
  )
}

function PrecioHeroeAnimado() {
  const [valor, setValor] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValor(PRECIO_HEROE_FINAL)
      return
    }
    let inicio: number | null = null
    const duracion = 900
    let raf = 0
    const timeout = setTimeout(() => {
      function paso(ts: number) {
        if (inicio === null) inicio = ts
        const prog = Math.min((ts - inicio) / duracion, 1)
        const curr = Math.round(PRECIO_HEROE_FINAL * (1 - Math.pow(1 - prog, 3)))
        setValor(curr)
        if (prog < 1) raf = requestAnimationFrame(paso)
      }
      raf = requestAnimationFrame(paso)
    }, 250)
    return () => { clearTimeout(timeout); cancelAnimationFrame(raf) }
  }, [])
  return <span>US${(valor / 100).toFixed(2)}</span>
}

// "¿Te suena?" — las 3 preguntas, junto a las imágenes antes/después.
const DOLORES = [
  { icono: <path d="M12 6v6l4 2M12 3a9 9 0 100 18 9 9 0 000-18z" />, texto: '¿Llegas a fin de mes y no sabes si tu negocio ganó o perdió?' },
  { icono: <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />, texto: '¿Te da pánico subirle el precio a tu producto por miedo a perder al cliente?' },
  { icono: <><circle cx="12" cy="12" r="9" /><path d="M12 8v4M12 16h.01" /></>, texto: '¿Un pedido grande te paraliza porque no sabes cuánto cobrar?' },
]

// "La cuenta real" — bloque aparte, lista liviana (no tarjetas con ícono grande).
const CUENTA_REAL = [
  'Cada vez que vendes sin calcular bien tus costos, puedes estar ganando menos de lo que crees.',
  'Ingredientes, empaques, tiempo y otros gastos: si no los tienes en cuenta, una parte de tu trabajo puede quedarse sin cobrar.',
  'Y al final del día, quizás no sabes cuánto dinero te quedó realmente después de cubrir tus gastos.',
]

const PASOS_SOLUCION = [
  { icono: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="M21 15l-5-5L5 21" /></>, titulo: 'Registra o fotografía tus insumos', texto: 'Anota el precio de lo que compras, o solo toma una foto del recibo.' },
  { icono: <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" fill="var(--accent)" stroke="none" />, titulo: 'El Radar calcula tu costo real', texto: 'Arma tu receta y mira el costo exacto de producirla, al instante.' },
  { icono: <path d="M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />, titulo: 'Te dice cuánto cobrar', texto: 'Elige tu margen de ganancia y recibe el precio justo para lo que vendas.' },
]

const TABS_MINI = [
  { label: 'Panorama', activo: true, icono: <><path d="M3 10.5L12 3l9 7.5" /><path d="M5 9.5V21h5v-6h4v6h5V9.5" /></> },
  { label: 'Insumos', activo: false, icono: <><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8" /><path d="M12 13v8" /></> },
  { label: 'Recetas', activo: false, icono: <><path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" /></> },
  { label: 'Cotiza', activo: false, icono: <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /> },
  { label: 'Ajustes', activo: false, icono: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 008.6 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H2a2 2 0 010-4h.09A1.65 1.65 0 003.6 8.6a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H8a1.65 1.65 0 001-1.51V2a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V8a1.65 1.65 0 001.51 1H22a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></> },
]

const FAQ = [
  { q: '¿Necesito saber de tecnología o matemáticas para usar esto?', a: 'No. Escribes el nombre y precio de lo que compras, o le tomas una foto al recibo y la app hace el resto.', critica: true },
  { q: '¿Y si pago y no me sirve?', a: 'Tienes 7 días de prueba antes de que te cobremos algo (en USD). Y si ya pagaste y aun así no te sirve, tienes 15 días más con la Garantía del Primer Precio Real — te devolvemos todo.', critica: true },
  { q: 'Mis ingredientes cambian de precio cada semana en mi país, ¿se adapta?', a: 'Sí: registras TUS precios reales. Cuando uno sube, actualizas ese insumo y todas tus recetas se recalculan solas.', critica: false },
  { q: 'Vender comida desde casa o un local pequeño no es un negocio serio, es solo algo informal', a: 'Organizas tus números como cualquier negocio real — y hasta mandas cotizaciones profesionales con tu logo, sea cual sea lo que vendas.', critica: false },
]

/** Agrega la clase "visto" a un elemento la PRIMERA vez que entra en pantalla al hacer scroll
 * — dispara la animación de entrada con stagger definida en Landing.css (.aparece.visto).
 * `threshold:0` (cualquier intersección, no 15%) + `rootMargin` que dispara un poco antes de que
 * la sección entre del todo: así un scroll rápido/con inercia en un celular real no puede "saltarse"
 * la ventana de detección. Además, un chequeo manual en cada evento de scroll (geometría real con
 * `getBoundingClientRect`) sirve de RESPALDO si por lo que sea el observer nunca dispara — esta es
 * una pantalla de dinero: una sección que se queda en blanco PARA SIEMPRE porque el observer falló
 * es mucho peor que perderse la animación de entrada.
 * Usa un CALLBACK REF (no useRef + useEffect) a propósito: Landing() hace un early-return mientras
 * `revisandoSesion` es true, así que el primer render de este hook ocurre antes de que el nodo real
 * exista — con useEffect([]) esa instalación nunca se reintenta y la sección queda invisible para
 * siempre en producción. El callback ref se dispara quando el nodo real se monta, sin importar en
 * qué render ocurra. */
function useAparecerAlScroll<T extends HTMLElement>() {
  const [visto, setVisto] = useState(false)
  const limpiarRef = useRef<(() => void) | null>(null)
  const ref = useCallback((nodo: T | null) => {
    limpiarRef.current?.()
    limpiarRef.current = null
    if (!nodo) return
    const el = nodo
    let activo = true
    function revelar() {
      if (!activo) return
      activo = false
      setVisto(true)
      obs.disconnect()
      window.removeEventListener('scroll', chequeoManual)
    }
    const obs = new IntersectionObserver(([entrada]) => {
      if (entrada.isIntersecting) revelar()
    }, { threshold: 0, rootMargin: '0px 0px -5% 0px' })
    obs.observe(el)
    function chequeoManual() {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) revelar()
    }
    window.addEventListener('scroll', chequeoManual, { passive: true })
    chequeoManual()
    limpiarRef.current = () => { activo = false; obs.disconnect(); window.removeEventListener('scroll', chequeoManual) }
  }, [])
  useEffect(() => () => limpiarRef.current?.(), [])
  return { ref, visto }
}

function FaqItem({ q, a, abiertoInicial }: { q: string; a: string; abiertoInicial: boolean }) {
  const [abierto, setAbierto] = useState(abiertoInicial)
  return (
    <div className={`faq-item ${abierto ? 'abierto' : ''}`}>
      <button className="faq-q" onClick={() => setAbierto((v) => !v)}>
        {q}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      <div className="faq-a">{a}</div>
    </div>
  )
}

export default function Landing() {
  // Si ya hay sesión iniciada en este dispositivo, no tiene sentido volver a mostrar la página
  // de ventas — se manda directo a la app, como cualquier app a la que ya se le dio acceso antes.
  const [revisandoSesion, setRevisandoSesion] = useState(true)
  const navigate = useNavigate()
  useEffect(() => {
    let activo = true
    supabase.auth.getSession().then(({ data }) => {
      if (!activo) return
      if (data.session) navigate('/app', { replace: true })
      else setRevisandoSesion(false)
    })
    return () => { activo = false }
  }, [navigate])

  const [stickyVisible, setStickyVisible] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)
  const ofertaRef = useRef<HTMLDivElement>(null)
  const ctaFinalRef = useRef<HTMLDivElement>(null)

  const problemaScroll = useAparecerAlScroll<HTMLDivElement>()
  const solucionScroll = useAparecerAlScroll<HTMLDivElement>()
  const accionScroll = useAparecerAlScroll<HTMLDivElement>()
  const ofertaScroll = useAparecerAlScroll<HTMLDivElement>()
  const garantiaScroll = useAparecerAlScroll<HTMLDivElement>()
  const faqScroll = useAparecerAlScroll<HTMLDivElement>()

  useEffect(() => {
    function actualizar() {
      const hero = heroRef.current?.getBoundingClientRect()
      const oferta = ofertaRef.current?.getBoundingClientRect()
      const ctaFinal = ctaFinalRef.current?.getBoundingClientRect()
      if (!hero || !oferta || !ctaFinal) return
      const pasoHero = hero.bottom < 0
      const cercaOfertaOCta =
        (oferta.top < window.innerHeight && oferta.bottom > 0) ||
        (ctaFinal.top < window.innerHeight && ctaFinal.bottom > 0)
      setStickyVisible(pasoHero && !cercaOfertaOCta)
    }
    window.addEventListener('scroll', actualizar)
    actualizar()
    return () => window.removeEventListener('scroll', actualizar)
  }, [])

  // Mientras se revisa si ya hay sesión (normalmente es instantáneo, lee la sesión guardada en
  // el dispositivo, no un viaje de red) se muestra el mismo tratamiento de marca que la pantalla
  // de carga de index.html, nunca una pantalla en blanco — esta es la puerta de entrada de todo
  // el embudo de venta.
  if (revisandoSesion) {
    return (
      <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <img src="/isotipo.svg" alt="MargenPro" style={{ width: 56, height: 56, borderRadius: 16 }} />
      </div>
    )
  }

  return (
    <div className="landing">
      <header className="top">
        <div className="wrap topbar">
          <Link className="logo" to="/"><img className="mark" src="/isotipo.svg" alt="MargenPro" /> MargenPro</Link>
          <nav className="nav-rapida" aria-label="Enlaces rápidos">
            <a href="#oferta">Precios</a>
            <a className="solo-desktop" href="#faq">Preguntas</a>
          </nav>
          <Link className="entrar" to="/login">Entrar</Link>
        </div>
      </header>

      {/* 1. HERO */}
      <section className="hero" id="hero" ref={heroRef}>
        <div className="wrap hero-grid">
          <div>
            <h1 className="entrada">El precio justo para tu negocio, con <span className="acento">ganancia real</span></h1>
            <p className="sub entrada">Comida rápida, postres, platos por encargo o bebidas: el <strong>Radar de Ganancia</strong> calcula cuánto te cuesta cada producto y cuánto cobrar para ganar de verdad — sin Excel, sin libretas, sin miedo.</p>
            <Link className="btn-cta entrada" to="/onboarding">Calcular mi primer precio gratis →</Link>
            <div className="social-proof entrada">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round"><path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="10" /></svg>
              Pruébalo gratis con tu primera receta — sin tarjeta, sin compromiso
            </div>
          </div>
          <div className="hero-visual entrada">
            <div className="telefono-frame">
              <div className="status"><span>9:41</span><span>●●●●</span></div>
              <div className="pantalla">
                <div className="heroe-tarjeta">
                  <div>
                    <div className="paso-indicador">Paso 3 de 3</div>
                    <div className="receta-nombre">Torta de chocolate · 12 porciones</div>
                    <div className="precio-heroe"><PrecioHeroeAnimado /><span className="sm">precio sugerido por unidad</span></div>
                    <div className="fila-dato"><span>Costo real</span><span>US$0.80</span></div>
                    <div className="fila-dato"><span>Tu ganancia</span><span style={{ color: 'var(--accent)', fontWeight: 700 }}>50%</span></div>
                  </div>
                </div>
                <div className="heroe-reciente">
                  <div className="titulo">Cotizaciones recientes</div>
                  <div className="fila">
                    <div><div className="nombre">Torta de chocolate</div><div className="meta">Valentina R.</div></div>
                    <span className="estado vendida">Vendida</span>
                  </div>
                  <div className="fila">
                    <div><div className="nombre">Combo hamburguesa x10</div><div className="meta">Catering Luna</div></div>
                    <span className="estado pendiente">Pendiente</span>
                  </div>
                  <div className="fila">
                    <div><div className="nombre">Pan de yuca x50</div><div className="meta">Doña Marta</div></div>
                    <span className="estado vendida">Vendida</span>
                  </div>
                </div>
                <div className="tabbar-mini">
                  {TABS_MINI.map((t) => (
                    <div key={t.label} className={`tab-mini${t.activo ? ' activo' : ''}`}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{t.icono}</svg>
                      <span>{t.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PROBLEMA — "¿Te suena?" (preguntas) + "La cuenta real" (lista), una sola sección. */}
      <section className="elevado" id="problema">
        <div className={`wrap aparece${problemaScroll.visto ? ' visto' : ''}`} ref={problemaScroll.ref}>
          <div className="kicker">¿Te suena?</div>
          <h2>Lo que te quita el sueño cada fin de mes</h2>
          <div className="antes-despues">
            <div className="escena">
              <img src="/ilustraciones/escena-antes.webp" alt="Antes: calculando precios de noche, a ojo y preocupada" />
              <span className="etiqueta">Antes</span>
            </div>
            <div className="escena despues">
              <img src="/ilustraciones/escena-despues.webp" alt="Con MargenPro: tranquila, con el precio ya resuelto" />
              <span className="etiqueta despues">Con MargenPro</span>
            </div>
          </div>
          <div className="preguntas">
            {DOLORES.map((p, i) => (
              <div className="pregunta-card" key={i}>
                <div className="chip-icono"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round">{p.icono}</svg></div>
                <p>{p.texto}</p>
              </div>
            ))}
          </div>

          <div className="cuenta-real-bloque">
            <div className="kicker">La cuenta real</div>
            <h3>Lo que te está costando <span className="acento">no saberlo</span></h3>
            <ul className="agitacion-lista">
              {CUENTA_REAL.map((texto, i) => (
                <li key={i}>
                  <span className="punto-cuenta-real" aria-hidden="true" />
                  <span>{texto}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. SOLUCION */}
      <section id="solucion">
        <div className="blob" aria-hidden="true" />
        <div className={`wrap aparece${solucionScroll.visto ? ' visto' : ''}`} ref={solucionScroll.ref}>
          <div className="kicker">Cómo funciona</div>
          <h2>Tu precio justo, <span className="acento">calculado en segundos</span></h2>
          <p className="sub">No te faltan ventas — te falta ver lo que de verdad te cuesta cada receta. El <strong>Radar de Ganancia</strong> lo calcula por ti y te dice cuánto cobrar para ganar de verdad.</p>
          <div className="pasos">
            {PASOS_SOLUCION.map((p, i) => (
              <div className="paso" key={i}>
                <div className="paso-top">
                  <div className="num">{i + 1}</div>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round">{p.icono}</svg>
                </div>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. LA APP EN ACCIÓN — el GIF real de la app como única prueba visual. */}
      <section className="elevado" id="app-en-accion">
        <div className="blob" aria-hidden="true" />
        <div className={`wrap aparece${accionScroll.visto ? ' visto' : ''}`} ref={accionScroll.ref} style={{ textAlign: 'center' }}>
          <h2>Esto es lo que vas a <span className="acento">ver y usar</span></h2>
          <p className="sub" style={{ margin: '0 auto' }}>Esta es la app real, grabada tal cual la vas a usar tú: agregas un insumo, ves el precio calculado y marcas una cotización como vendida.</p>
          <div className="gif-app-real">
            <div className="status"><span>9:41</span><span>●●●●</span></div>
            <div className="gif-crop">
              <img src="/ilustraciones/app-en-accion.gif" alt="Grabación real de MargenPro: agregar un insumo, ver el precio calculado de una receta y marcar una cotización como vendida" />
            </div>
          </div>
          <div className="beneficios-visuales">
            <div><span className="check-custom"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span> Tu costo real, siempre a la vista</div>
            <div><span className="check-custom"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span> El precio sugerido, calculado solo</div>
            <div><span className="check-custom"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span> Tu ganancia, confirmada al vender</div>
          </div>
          <div style={{ textAlign: 'center', marginTop: 28 }}><Link className="btn-cta" to="/onboarding">Calcular mi primer precio gratis →</Link></div>
        </div>
      </section>

      {/* 5. OFERTA */}
      <section id="oferta" ref={ofertaRef}>
        <div className="radar-firma" aria-hidden="true"><RadarFirma /></div>
        <div className={`wrap aparece${ofertaScroll.visto ? ' visto' : ''}`} ref={ofertaScroll.ref}>
          <div className="kicker">Precio</div>
          <h2>Empieza gratis. Sigue por <span className="acento">menos de $0.25 al día</span></h2>
          <p className="sub" style={{ marginBottom: 0 }}>Todos los precios de esta página están en dólares (USD).</p>
          <div className="stack-valor">
            <div className="linea"><span>MargenPro completo con el Radar de Ganancia (12 meses)</span><span>$96</span></div>
            <div className="linea"><span>Escaneo de facturas con IA (30 al mes)</span><span>$30</span></div>
            <div className="linea"><span>Cotizaciones profesionales con tu logo por WhatsApp</span><span>$20</span></div>
            <div className="total"><span>Valor total al año</span><span><span className="tachado">$146</span> hoy $83.88/año</span></div>
          </div>
          <p className="nota-confianza">Los dos planes empiezan con 7 días de prueba gratis — te pedimos tu tarjeta para activarla, pero no te cobramos nada hasta el día 7, y puedes cancelar antes sin pagar un centavo.</p>
          <h3 className="separador-planes">Elige tu plan</h3>
          <div className="planes">
            <div className="plan recomendado recomendado-animado"><div className="inner">
              <span className="badge">MÁS POPULAR</span>
              <div className="nombre-plan">Anual</div>
              <div className="precio-plan">$6.99 <span>/mes</span></div>
              <div className="nota-plan">Se cobra $83.88/año</div>
              <div className="ahorro">3 meses gratis</div>
              <ul className="features-plan">
                <li><span className="check-custom"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span> Recetas e insumos ilimitados</li>
                <li><span className="check-custom"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span> Escaneo de facturas con IA (30/mes)</li>
                <li><span className="check-custom"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span> Cotizaciones por WhatsApp con tu logo</li>
                <li><span className="check-custom"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span> Resumen mensual de ganancia real</li>
              </ul>
              <Link className="btn-cta" to="/onboarding">Empezar mis 7 días gratis</Link>
            </div></div>
            <div className="plan">
              <div className="nombre-plan">Mensual</div>
              <div className="precio-plan">$9.99 <span>/mes</span></div>
              <div className="nota-plan">Se cobra mes a mes</div>
              <div className="ahorro" style={{ opacity: 0 }}>—</div>
              <ul className="features-plan">
                <li><span className="check-custom"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span> Recetas e insumos ilimitados</li>
                <li><span className="check-custom"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span> Escaneo de facturas con IA (30/mes)</li>
                <li><span className="check-custom"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span> Cotizaciones por WhatsApp con tu logo</li>
                <li><span className="check-custom"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg></span> Cancelas cuando quieras</li>
              </ul>
              <Link className="elegir-mensual" to="/onboarding">Elegir mensual →</Link>
            </div>
          </div>
          <div className="enlace-cancelar"><Link to="/como-cancelar">¿Cómo cancelo si ya no quiero seguir?</Link></div>
        </div>
      </section>

      {/* 6. GARANTIA */}
      <section className="elevado" id="garantia">
        <div className={`wrap aparece${garantiaScroll.visto ? ' visto' : ''}`} ref={garantiaScroll.ref}>
          <div className="garantia-box">
            <div className="radar-firma" aria-hidden="true"><RadarFirma /></div>
            <div className="escudo"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--on-accent)" strokeWidth="2"><path d="M12 2l8 4v6c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V6l8-4z" /><path d="M9 12l2 2 4-4" /></svg></div>
            <div>
              <h3>La Garantía del Primer Precio Real</h3>
              <p>Si ya pagaste y en tus primeros 15 días no tienes clara tu primera receta costeada con el precio justo, escribes un correo y te devolvemos todo. <strong>Sin preguntas.</strong></p>
              <div className="piso">Garantía propia de MargenPro · 15 días</div>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: 26 }}><Link className="btn-cta" to="/onboarding">Calcular mi primer precio gratis →</Link></div>
        </div>
      </section>

      {/* 7. FAQ — las 2 preguntas críticas (pago/garantía) destacadas; el resto, un poco más
          compacto pero igual de legible. */}
      <section id="faq">
        <div className={`wrap aparece${faqScroll.visto ? ' visto' : ''}`} style={{ maxWidth: 760 }} ref={faqScroll.ref}>
          <div className="kicker">Preguntas frecuentes</div>
          <h2>Antes de que lo decidas</h2>
          <div>
            {FAQ.map((f, i) => (
              <div className={f.critica ? '' : 'faq-secundaria'} key={i}>
                <FaqItem q={f.q} a={f.a} abiertoInicial={i === 0} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CTA FINAL */}
      <section id="cta-final" ref={ctaFinalRef}>
        <div className="cta-final">
          <h2>Imagina cerrar el mes <span className="acento">sabiendo cuánto ganaste</span></h2>
          <p className="pacing">Terminas de preparar tu producto, lo armas en la app, y en segundos ya sabes cuánto cobrar — sin dudas, sin culpa, sin regalar tu trabajo.</p>
          <Link className="btn-cta" to="/onboarding">Calcular mi primer precio gratis →</Link>
          <div className="recap">7 días de prueba antes de pagar · Garantía del Primer Precio Real de 15 días después</div>
          <p className="ps">PS: y si ya pagaste, tienes 15 días más con la Garantía del Primer Precio Real — si no tienes clara tu primera receta costeada, te devolvemos todo.</p>
        </div>
      </section>

      {/* 9. FOOTER */}
      <footer>
        <div className="wrap">
          <div className="footer-links">
            <Link to="/privacidad">Privacidad</Link>
            <Link to="/terminos">Términos y Condiciones</Link>
            <Link to="/reembolsos">Reembolsos</Link>
            <Link to="/aviso-ia">Aviso de uso de IA</Link>
            <Link to="/como-cancelar">Cómo cancelar</Link>
          </div>
          <div className="footer-meta">MargenPro · soporte@margenpro.club</div>
        </div>
      </footer>

      <div className={`sticky-cta ${stickyVisible ? 'visible' : ''}`}>
        <Link className="btn-cta" to="/onboarding">Calcular mi primer precio gratis</Link>
      </div>
    </div>
  )
}
