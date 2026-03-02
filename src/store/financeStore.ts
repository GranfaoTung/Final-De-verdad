import { create } from 'zustand'
import type { Adelanto, CierreSemana } from '@/types'
import { apiCall } from '@/api/client'
import { getCurrentWeek } from '@/lib/weekUtils'

interface FinanceState {
  adelantos: Adelanto[]
  cierres: CierreSemana[]
  loading: boolean
  error: string | null
  fetchAdelantos: (semana?: number, anio?: number, empleadoId?: string) => Promise<void>
  createAdelanto: (adelanto: Adelanto) => Promise<boolean>
  fetchCierres: (semana?: number, anio?: number, empleadoId?: string) => Promise<void>
  createCierre: (cierre: CierreSemana) => Promise<boolean>
  getTotalAdelantosSemana: (empleadoId: string) => number
}

export const useFinanceStore = create<FinanceState>()((set, get) => ({
  adelantos: [],
  cierres: [],
  loading: false,
  error: null,

  fetchAdelantos: async (semana?: number, anio?: number, empleadoId?: string) => {
    set({ loading: true })
    const { semana: s, anio: a } = getCurrentWeek()
    const params: Record<string, unknown> = {
      semanaNumero: semana ?? s,
      anio: anio ?? a,
    }
    if (empleadoId) params.empleadoId = empleadoId
    const res = await apiCall<Adelanto[]>('getAdelantos', params)
    if (res.success && res.data) {
      set({ adelantos: res.data, loading: false })
    } else {
      set({ error: res.error || 'Error cargando adelantos', loading: false })
    }
  },

  createAdelanto: async (adelanto) => {
    const res = await apiCall('createAdelanto', { adelanto })
    if (res.success) {
      const { semana, anio } = getCurrentWeek()
      await get().fetchAdelantos(semana, anio)
      return true
    }
    set({ error: res.error || 'Error creando adelanto' })
    return false
  },

  fetchCierres: async (semana?: number, anio?: number, empleadoId?: string) => {
    set({ loading: true })
    const params: Record<string, unknown> = {}
    if (semana) params.semanaNumero = semana
    if (anio) params.anio = anio
    if (empleadoId) params.empleadoId = empleadoId
    const res = await apiCall<CierreSemana[]>('getCierres', params)
    if (res.success && res.data) {
      set({ cierres: res.data, loading: false })
    } else {
      set({ error: res.error || 'Error cargando cierres', loading: false })
    }
  },

  createCierre: async (cierre) => {
    const res = await apiCall('createCierre', { cierre })
    if (res.success) {
      return true
    }
    set({ error: res.error || 'Error creando cierre' })
    return false
  },

  getTotalAdelantosSemana: (empleadoId: string) => {
    const { semana, anio } = getCurrentWeek()
    return get()
      .adelantos.filter(
        (a) =>
          a.empleadoId === empleadoId &&
          a.semanaNumero === semana &&
          a.anio === anio
      )
      .reduce((sum, a) => sum + a.monto, 0)
  },
}))
