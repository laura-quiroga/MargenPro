import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTemaOscuro } from './PhoneFrame'
import { NOMBRE_TAMANO, useTamanoTexto } from '../lib/useTamanoTexto'
import { logSesionIniciadaSiCorresponde } from '../lib/eventos'
import { supabase } from '../lib/supabaseClient'
import { useAppStore } from '../lib/appStore'
import { borrarBorradorOnboarding, leerBorradorOnboarding } from '../lib/onboardingDraft'
import './AppLayout.css'

const TABS = [
  { to: '/app', fin: true, label: 'Panorama', icono: <><path d="M3 10.5L12 3l9 7.5" /><path d="M5 9.5V21h5v-6h4v6h5V9.5" /></> },
  { to: '/app/insumos', fin: false, label: 'Insumos', icono: <><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8" /><path d="M12 13v8" /></> },
  { to: '/app/recetas', fin: false, label: 'Recetas', icono: <><path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" /></> },
  { to: '/app/cotiza', fin: false, label: 'Cotiza', icono: <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /> },
  { to: '/app/ajustes', fin: false, label: 'Ajustes', icono: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 008.6 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H2a2 2 0 010-4h.09A1.65 1.65 0 003.6 8.6a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H8a1.65 1.65 0 001-1.51V2a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V8a1.65 1.65 0 001.51 1H22a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></> },
]

export default function AppLayout() {
  const { oscuro, alternar } = useTemaOscuro()
  const { tamano, siguienteTamano } = useTamanoTexto()
  const [avisoTamano, setAvisoTamano] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { insumos, recetas, cargandoInsumos, cargandoRecetas, cargandoConfig, cfg, modoCalculo, nombreNegocio, lineaAtencion, logoNegocio, agregarInsumo, guardarRecetaNueva, guardarConfigNegocio } = useAppStore()
  // -1 si ninguna coincide (no debería pasar dentro de /app) — así el indicador deslizante
  // sabe detrás de cuál ícono ponerse, igual que la pestaña NavLink ya marcada "activa".
  const activeIndex = TABS.findIndex((t) => (t.fin ? location.pathname === t.to : location.pathname.startsWith(t.to)))
  const tabsRef = useRef<Array<HTMLAnchorElement | null>>([])
  const [indicadorPos, setIndicadorPos] = useState<{ left: number; width: number } | null>(null)

  // El indicador se posiciona midiendo el botón activo de verdad (offsetLeft/offsetWidth), no
  // asumiendo que las 5 pestañas miden lo mismo: con letra grande/muy grande, en una pantalla
  // angosta, una etiqueta larga como "Panorama" no le alcanza a su quinta parte del ancho y esa
  // pestaña queda más ancha que las demás — con un cálculo de "ancho igual para todas" el
  // indicador terminaba corrido respecto al ícono real. Midiendo el DOM real, siempre coincide,
  // sea cual sea el ancho real de cada pestaña.
  useEffect(() => {
    function medir() {
      const el = tabsRef.current[activeIndex]
      if (el) setIndicadorPos({ left: el.offsetLeft, width: el.offsetWidth })
    }
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [activeIndex, tamano])

  // Al cambiar de pestaña (Panorama/Insumos/Recetas/Cotiza/Ajustes) la pantalla siempre debe
  // empezar arriba — sin esto, si quedaste con scroll hacia abajo en una pestaña, la siguiente
  // pestaña carga en ese mismo punto en vez de mostrar primero su encabezado.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  function cambiarTamano() {
    siguienteTamano()
    setAvisoTamano(true)
    setTimeout(() => setAvisoTamano(false), 1400)
  }

  useEffect(() => {
    logSesionIniciadaSiCorresponde()
    async function revisarAcceso() {
      const { data: userData } = await supabase.auth.getUser()
      const usuario = userData.user
      if (!usuario) { navigate('/login'); return }
      const { data: perfil } = await supabase.from('profiles').select('access_status').eq('id', usuario.id).maybeSingle()
      if (perfil?.access_status === 'disabled') {
        await supabase.auth.signOut()
        navigate('/login', { state: { desactivado: true } })
      }
    }
    revisarAcceso()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Si esta persona hizo el onboarding sin cuenta (insumo + producto + precio) y acaba de
  // registrarse, su carga queda guardada en el navegador (ver onboardingDraft.ts) — apenas su
  // cuenta nueva carga vacía (sin insumos ni recetas todavía), se usa esa carga para crearle su
  // primer insumo y su primera receta de verdad, en vez de perderla. Si la cuenta YA tiene datos
  // (no es la primera vez que entra), no se toca nada — nunca se duplica.
  const yaIntentoAdopcion = useRef(false)
  useEffect(() => {
    if (yaIntentoAdopcion.current) return
    if (cargandoInsumos || cargandoRecetas || cargandoConfig) return
    if (insumos.length > 0 || recetas.length > 0) return
    const borrador = leerBorradorOnboarding()
    if (!borrador) return
    yaIntentoAdopcion.current = true
    async function adoptar(borrador: NonNullable<ReturnType<typeof leerBorradorOnboarding>>) {
      // El borrador NO se borra hasta confirmar que el insumo y la receta quedaron creados de
      // verdad — si se corta la red a mitad de camino, la carga de esta persona se queda guardada
      // en el navegador para la próxima vez, en vez de perderse en silencio.
      try {
        const insumosCreados: { id: string }[] = []
        for (const ins of borrador.insumos) {
          const nuevo = await agregarInsumo({ nombre: ins.nombre, unidad: ins.unidad, unidadesQueTrae: ins.unidadesQueTrae, precio: ins.precio, categoria: 'ingrediente' })
          if (nuevo) insumosCreados.push(nuevo)
        }
        if (!insumosCreados.length) return
        const insumosUsados = insumosCreados.map((ins, idx) => ({ insumoId: ins.id, cantidadGramosOPiezas: borrador.receta.usos[idx] || 0 }))
        const recetaCreada = await guardarRecetaNueva({ nombre: borrador.receta.nombre, margen: borrador.receta.margen, horas: 0, unidades: 1, esSubreceta: false, incluirManoDeObraEnSencillo: false, insumosUsados, subrecetasUsadas: [] })
        if (!recetaCreada) return
        await guardarConfigNegocio({ cfg, modoCalculo, moneda: borrador.moneda, nombreNegocio, lineaAtencion, logoNegocio })
        borrarBorradorOnboarding()
        navigate('/app/recetas')
      } catch {
        // Sin conexión u otro fallo inesperado — se deja el borrador intacto, no se pierde nada.
      }
    }
    adoptar(borrador)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargandoInsumos, cargandoRecetas, cargandoConfig, insumos.length, recetas.length])

  return (
    <div className="app-interna">
      <div className="app-frame">
        <div className="topbar">
          <div className="logo"><img className="mark" src="/isotipo.svg" alt="MargenPro" /> <span>Margen<span className="acento">Pro</span></span></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
            {avisoTamano && <span className="aviso-tamano-texto">Letra: {NOMBRE_TAMANO[tamano]}</span>}
            <button className="tema-toggle" aria-label="Cambiar el tamaño de la letra" onClick={cambiarTamano}>
              <svg width="21" height="17" viewBox="0 0 30 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19L9.5 5h1L16 19M5.5 15h9" /><path d="M24 3v6M21 6h6" /><path d="M21 17h6" /></svg>
            </button>
            {/* Muestra el ícono de a dónde vas a pasar al tocar, no el del modo actual: en modo
                claro se ve una luna (vas a oscuro) y en modo oscuro un sol (vas a claro). */}
            <button className="tema-toggle" aria-label="Cambiar tema" onClick={alternar}>
              {oscuro ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M21.75 15A9.72 9.72 0 0118 15.75c-5.39 0-9.75-4.36-9.75-9.75 0-1.33.27-2.6.75-3.75A9.75 9.75 0 003 11.25C3 16.64 7.36 21 12.75 21a9.75 9.75 0 009-6z" /></svg>
              )}
            </button>
          </div>
        </div>

        <section className="seccion activa">
          <div className="entrada-interna">
            <Outlet />
          </div>
        </section>
      </div>

      <div className="tabbar">
        <div className="tabbar-inner">
          {indicadorPos && (
            <div className="tabbar-indicador" style={{ left: indicadorPos.left, width: indicadorPos.width }} />
          )}
          {TABS.map((t, idx) => (
            <NavLink key={t.to} ref={(el) => { tabsRef.current[idx] = el }} to={t.to} end={t.fin} className={({ isActive }) => `tab-btn${isActive ? ' activo' : ''}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{t.icono}</svg>
              <span>{t.label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  )
}
