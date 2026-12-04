import { describe, expect, it } from 'vitest'
import { calcularCostoReceta, costoPorUnidadBase, redondearPrecioVenta } from './costeo'
import type { ConfigNegocio, Insumo, InsumoUsado } from './types'

const CFG_VACIA: ConfigNegocio = { fijoPct: 0, variablePct: 0, valorHora: 0 }

describe('costoPorUnidadBase', () => {
  it('convierte kilos a precio por gramo', () => {
    expect(costoPorUnidadBase(12000, 'kg', 1)).toBe(12)
  })
  it('reparte el precio de un paquete entre sus piezas', () => {
    expect(costoPorUnidadBase(14000, 'docena', 12)).toBeCloseTo(1166.67, 1)
  })
})

describe('calcularCostoReceta en USD (sin redondear de más)', () => {
  const insumoHarinaUSD: Insumo = { id: 'harina', nombre: 'Harina', unidad: 'kg', precio: 1.2, unidadesQueTrae: 1, categoria: 'ingrediente' }
  const usoMedioKilo: InsumoUsado[] = [{ insumoId: 'harina', cantidadGramosOPiezas: 500 }]

  it('500g a US$1.20/kg cuestan US$0.60, sin redondear a entero', () => {
    const r = calcularCostoReceta([insumoHarinaUSD], usoMedioKilo, 40, 0, 1, false, CFG_VACIA)
    expect(r.costoBase).toBeCloseTo(0.6, 5)
  })

  it('con 40% de margen, el precio sugerido es US$1.00 (no US$2)', () => {
    const r = calcularCostoReceta([insumoHarinaUSD], usoMedioKilo, 40, 0, 1, false, CFG_VACIA)
    expect(r.precioSugerido).toBeCloseTo(1, 5)
  })
})

describe('calcularCostoReceta en COP (debe dar exactamente igual que siempre)', () => {
  it('1kg de un insumo comprado a $20.000 por 5kg, con 50% de margen, da costo $4.000 y precio $8.000', () => {
    const precioPorKilo = 20000 / 5
    const insumoCOP: Insumo = { id: 'x', nombre: 'Insumo', unidad: 'kg', precio: precioPorKilo, unidadesQueTrae: 1, categoria: 'ingrediente' }
    const uso: InsumoUsado[] = [{ insumoId: 'x', cantidadGramosOPiezas: 1000 }]
    const r = calcularCostoReceta([insumoCOP], uso, 50, 0, 1, false, CFG_VACIA)
    expect(Math.round(r.costoBase)).toBe(4000)
    expect(Math.round(r.precioSugerido)).toBe(8000)
  })
})

describe('redondearPrecioVenta', () => {
  it('en COP (por defecto) redondea hacia arriba al múltiplo de 50 más cercano', () => {
    expect(redondearPrecioVenta(31013)).toBe(31050)
    expect(redondearPrecioVenta(44093)).toBe(44100)
  })
  it('un múltiplo exacto de 50 se queda igual', () => {
    expect(redondearPrecioVenta(31000)).toBe(31000)
  })
  it('en USD/MXN/PEN redondea solo al centavo más cercano, nunca al múltiplo de 50', () => {
    expect(redondearPrecioVenta(1.203, 'USD')).toBeCloseTo(1.21, 5)
    expect(redondearPrecioVenta(0.6, 'USD')).toBeCloseTo(0.6, 5)
    expect(redondearPrecioVenta(25.5, 'MXN')).toBeCloseTo(25.5, 5)
    expect(redondearPrecioVenta(3.001, 'PEN')).toBeCloseTo(3.01, 5)
  })
})
