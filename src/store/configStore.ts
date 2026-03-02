import { create } from 'zustand'
import type { Configuracion, BonusTier } from '@/types'
import { apiCall } from '@/api/client'

interface ConfigState {
  config: Configuracion
  loading: boolean
  fetchConfig: () => Promise<void>
  updateConfig: (clave: string, valor: string) => Promise<boolean>
}

const DEFAULT_CONFIG: Configuracion = {
  precioPorRollo: 350,
  salarioBaseCapataz: 2850,
  bonusConfig: [
    { min: 50, bonus: 500 },
    { min: 80, bonus: 1000 },
    { min: 100, bonus: 2000 },
  ],
  tiempoDefaultRollo: 60,
}

export const useConfigStore = create<ConfigState>()((set) => ({
  config: DEFAULT_CONFIG,
  loading: false,

  fetchConfig: async () => {
    set({ loading: true })
    const res = await apiCall<Array<{ clave: string; valor: string }>>('getConfiguracion')
    if (res.success && res.data) {
      const map = new Map(res.data.map((c) => [c.clave, c.valor]))
      const config: Configuracion = {
        precioPorRollo: Number(map.get('precioPorRollo')) || DEFAULT_CONFIG.precioPorRollo,
        salarioBaseCapataz:
          Number(map.get('salarioBaseCapataz')) || DEFAULT_CONFIG.salarioBaseCapataz,
        bonusConfig: map.get('bonusConfig')
          ? (JSON.parse(map.get('bonusConfig')!) as BonusTier[])
          : DEFAULT_CONFIG.bonusConfig,
        tiempoDefaultRollo:
          Number(map.get('tiempoDefaultRollo')) || DEFAULT_CONFIG.tiempoDefaultRollo,
      }
      set({ config, loading: false })
    } else {
      set({ loading: false })
    }
  },

  updateConfig: async (clave: string, valor: string) => {
    const res = await apiCall('updateConfiguracion', { clave, valor })
    if (res.success) {
      const store = useConfigStore.getState()
      await store.fetchConfig()
      return true
    }
    return false
  },
}))
