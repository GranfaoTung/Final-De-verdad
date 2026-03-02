import type { BonusTier } from '@/types'

export interface BonusResult {
  rollos: number
  tierAlcanzado: BonusTier | null
  bonusMonto: number
  siguienteTier: BonusTier | null
  progreso: number // 0-100
  rollosFaltantes: number
}

export function calcularBonus(
  rollos: number,
  tiers: BonusTier[]
): BonusResult {
  const sorted = [...tiers].sort((a, b) => a.min - b.min)
  let tierAlcanzado: BonusTier | null = null
  let siguienteTier: BonusTier | null = null

  for (let i = 0; i < sorted.length; i++) {
    if (rollos >= sorted[i].min) {
      tierAlcanzado = sorted[i]
      siguienteTier = sorted[i + 1] || null
    } else {
      if (!tierAlcanzado) {
        siguienteTier = sorted[i]
      }
      break
    }
  }

  const bonusMonto = tierAlcanzado?.bonus ?? 0

  let progreso = 0
  let rollosFaltantes = 0

  if (siguienteTier) {
    const base = tierAlcanzado?.min ?? 0
    const rango = siguienteTier.min - base
    const avance = rollos - base
    progreso = Math.min(100, Math.max(0, (avance / rango) * 100))
    rollosFaltantes = siguienteTier.min - rollos
  } else if (tierAlcanzado) {
    progreso = 100
    rollosFaltantes = 0
  } else if (sorted.length > 0) {
    progreso = Math.min(100, (rollos / sorted[0].min) * 100)
    rollosFaltantes = sorted[0].min - rollos
  }

  return {
    rollos,
    tierAlcanzado,
    bonusMonto,
    siguienteTier,
    progreso,
    rollosFaltantes,
  }
}
