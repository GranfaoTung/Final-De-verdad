import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Empleado } from '@/types'
import { apiCall } from '@/api/client'

interface AuthState {
  user: Empleado | null
  loading: boolean
  error: string | null
  login: (pin: string) => Promise<boolean>
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      loading: false,
      error: null,

      login: async (pin: string) => {
        set({ loading: true, error: null })
        const res = await apiCall<Empleado>('login', { pin })
        if (res.success && res.data) {
          set({ user: res.data, loading: false })
          return true
        }
        set({ loading: false, error: res.error || 'PIN incorrecto' })
        return false
      },

      logout: () => {
        set({ user: null, error: null })
      },
    }),
    {
      name: 'panal-auth',
      partialize: (state) => ({ user: state.user }),
    }
  )
)
