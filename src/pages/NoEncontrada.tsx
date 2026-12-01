import { Link } from 'react-router-dom'
import './NoEncontrada.css'

/** Pantalla para cualquier URL que no existe (link mal escrito, favorito viejo, enlace roto) —
 * sin esto, React Router no renderiza nada y la persona ve una pantalla en blanco sin ninguna
 * pista de qué pasó ni cómo salir de ahí. */
export default function NoEncontrada() {
  return (
    <div className="no-encontrada">
      <div className="no-encontrada-icono" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--on-accent)" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
      </div>
      <h1>Esta página no existe</h1>
      <p>El enlace que seguiste puede estar roto, o la página se movió de lugar.</p>
      <Link className="btn-cta" to="/">Volver al inicio</Link>
    </div>
  )
}
