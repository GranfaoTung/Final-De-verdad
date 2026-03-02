import { create } from 'zustand'
import type { Empleado } from '@/types'
import { apiCall } from '@/api/client'

interface EmployeeState {
  empleados: Empleado[]
  loading: boolean
  error: string | null
  fetchEmpleados: () => Promise<void>
  createEmpleado: (empleado: Empleado) => Promise<boolean>
  updateEmpleado: (empleado: Partial<Empleado> & { id: string }) => Promise<boolean>
  deleteEmpleado: (id: string) => Promise<boolean>
}

export const useEmployeeStore = create<EmployeeState>()((set, get) => ({
  empleados: [],
  loading: false,
  error: null,

  fetchEmpleados: async () => {
    set({ loading: true })
    const res = await apiCall<Empleado[]>('getEmpleados')
    if (res.success && res.data) {
      set({ empleados: res.data, loading: false })
    } else {
      set({ error: res.error || 'Error cargando empleados', loading: false })
    }
  },

  createEmpleado: async (empleado) => {
    const res = await apiCall('createEmpleado', { empleado })
    if (res.success) {
      await get().fetchEmpleados()
      return true
    }
    set({ error: res.error || 'Error creando empleado' })
    return false
  },

  updateEmpleado: async (empleado) => {
    const res = await apiCall('updateEmpleado', { empleado })
    if (res.success) {
      await get().fetchEmpleados()
      return true
    }
    set({ error: res.error || 'Error actualizando empleado' })
    return false
  },

  deleteEmpleado: async (id) => {
    const res = await apiCall('deleteEmpleado', { id })
    if (res.success) {
      await get().fetchEmpleados()
      return true
    }
    set({ error: res.error || 'Error eliminando empleado' })
    return false
  },
}))
