import { create } from 'zustand'
import type { Rollo } from '@/types'
import { apiCall } from '@/api/client'
import { getCurrentWeek } from '@/lib/weekUtils'

interface RollState {
  rollos: Rollo[]
  loading: boolean
  error: string | null
  fetchRollos: (semana?: number, anio?: number) => Promise<void>
  fetchRollosEmpleado: (empleadoId: string, semana?: number, anio?: number) => Promise<void>
  createRollo: (rollo: Rollo) => Promise<boolean>
  updateRollo: (rollo: Partial<Rollo> & { id: string }) => Promise<boolean>
  deleteRollo: (id: string) => Promise<boolean>
  getTotalRollosSemana: (empleadoId: string) => number
}

export const useRollStore = create<RollState>()((set, get) => ({
  rollos: [],
  loading: false,
  error: null,

  fetchRollos: async (semana?: number, anio?: number) => {
    set({ loading: true })
    const { semana: s, anio: a } = getCurrentWeek()
    const res = await apiCall<Rollo[]>('getRollos', {
      semanaNumero: semana ?? s,
      anio: anio ?? a,
    })
    if (res.success && res.data) {
      set({ rollos: res.data, loading: false })
    } else {
      set({ error: res.error || 'Error cargando rollos', loading: false })
    }
  },

  fetchRollosEmpleado: async (empleadoId: string, semana?: number, anio?: number) => {
    set({ loading: true })
    const { semana: s, anio: a } = getCurrentWeek()
    const res = await apiCall<Rollo[]>('getRollos', {
      empleadoId,
      semanaNumero: semana ?? s,
      anio: anio ?? a,
    })
    if (res.success && res.data) {
      set({ rollos: res.data, loading: false })
    } else {
      set({ error: res.error || 'Error cargando rollos', loading: false })
    }
  },

  createRollo: async (rollo) => {
    const res = await apiCall('createRollo', { rollo })
    if (res.success) {
      const { semana, anio } = getCurrentWeek()
      await get().fetchRollos(semana, anio)
      return true
    }
    set({ error: res.error || 'Error creando rollo' })
    return false
  },

  updateRollo: async (rollo) => {
    const res = await apiCall('updateRollo', { rollo })
    if (res.success) {
      const { semana, anio } = getCurrentWeek()
      await get().fetchRollos(semana, anio)
      return true
    }
    set({ error: res.error || 'Error actualizando rollo' })
    return false
  },

  deleteRollo: async (id) => {
    const res = await apiCall('deleteRollo', { id })
    if (res.success) {
      const { semana, anio } = getCurrentWeek()
      await get().fetchRollos(semana, anio)
      return true
    }
    set({ error: res.error || 'Error eliminando rollo' })
    return false
  },

  getTotalRollosSemana: (empleadoId: string) => {
    const { semana, anio } = getCurrentWeek()
    return get()
      .rollos.filter(
        (r) =>
          r.empleadoId === empleadoId &&
          r.semanaNumero === semana &&
          r.anio === anio &&
          !r.eliminado
      )
      .reduce((sum, r) => sum + r.cantidad, 0)
  },
}))
