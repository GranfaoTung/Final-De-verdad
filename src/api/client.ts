import type { ApiResponse } from '@/types'

const GAS_URL = import.meta.env.VITE_GAS_URL as string

// Demo mode: when GAS_URL is not configured, use local storage
const isDemoMode = !GAS_URL || GAS_URL.includes('YOUR_DEPLOYMENT_ID')

// Local storage helpers for demo mode
function getLocalData<T>(key: string, defaultVal: T): T {
  try {
    const raw = localStorage.getItem(`panal_${key}`)
    return raw ? JSON.parse(raw) : defaultVal
  } catch {
    return defaultVal
  }
}

function setLocalData<T>(key: string, data: T): void {
  localStorage.setItem(`panal_${key}`, JSON.stringify(data))
}

// Default seed data for demo mode
function seedIfEmpty() {
  const empleados = getLocalData('empleados', null)
  if (empleados !== null) return

  const defaultEmpleados = [
    {
      id: 'dueno-001',
      nombre: 'Administrador',
      pin: '1234',
      rol: 'dueno',
      telefono: '',
      email: '',
      salarioBase: 0,
      activo: true,
      fechaCreacion: new Date().toISOString(),
    },
  ]

  const defaultConfig = [
    { clave: 'precioPorRollo', valor: '350' },
    { clave: 'salarioBaseCapataz', valor: '2850' },
    {
      clave: 'bonusConfig',
      valor: JSON.stringify([
        { min: 50, bonus: 500 },
        { min: 80, bonus: 1000 },
        { min: 100, bonus: 2000 },
      ]),
    },
    { clave: 'tiempoDefaultRollo', valor: '60' },
  ]

  setLocalData('empleados', defaultEmpleados)
  setLocalData('rollos', [])
  setLocalData('adelantos', [])
  setLocalData('cierres', [])
  setLocalData('configuracion', defaultConfig)
}

// Demo mode handlers
async function handleDemoRequest(action: string, params: Record<string, unknown>): Promise<ApiResponse> {
  seedIfEmpty()

  switch (action) {
    // AUTH
    case 'login': {
      const empleados = getLocalData<Record<string, unknown>[]>('empleados', [])
      const user = empleados.find((e) => e.pin === params.pin && e.activo)
      if (user) return { success: true, data: user }
      return { success: false, error: 'PIN incorrecto' }
    }

    // EMPLEADOS
    case 'getEmpleados': {
      const empleados = getLocalData<Record<string, unknown>[]>('empleados', [])
      return { success: true, data: empleados.filter((e) => e.activo !== false) }
    }
    case 'getEmpleado': {
      const empleados = getLocalData<Record<string, unknown>[]>('empleados', [])
      const emp = empleados.find((e) => e.id === params.id)
      return emp ? { success: true, data: emp } : { success: false, error: 'No encontrado' }
    }
    case 'createEmpleado': {
      const empleados = getLocalData<Record<string, unknown>[]>('empleados', [])
      const nuevo = params.empleado as Record<string, unknown>
      empleados.push(nuevo)
      setLocalData('empleados', empleados)
      return { success: true, data: nuevo }
    }
    case 'updateEmpleado': {
      const empleados = getLocalData<Record<string, unknown>[]>('empleados', [])
      const idx = empleados.findIndex((e) => e.id === (params.empleado as Record<string, unknown>).id)
      if (idx >= 0) {
        empleados[idx] = { ...empleados[idx], ...(params.empleado as Record<string, unknown>) }
        setLocalData('empleados', empleados)
        return { success: true, data: empleados[idx] }
      }
      return { success: false, error: 'No encontrado' }
    }
    case 'deleteEmpleado': {
      const empleados = getLocalData<Record<string, unknown>[]>('empleados', [])
      const dIdx = empleados.findIndex((e) => e.id === params.id)
      if (dIdx >= 0) {
        empleados[dIdx].activo = false
        setLocalData('empleados', empleados)
        return { success: true }
      }
      return { success: false, error: 'No encontrado' }
    }

    // ROLLOS
    case 'getRollos': {
      const rollos = getLocalData<Record<string, unknown>[]>('rollos', [])
      let filtered = rollos.filter((r) => !r.eliminado)
      if (params.semanaNumero) filtered = filtered.filter((r) => r.semanaNumero === params.semanaNumero)
      if (params.anio) filtered = filtered.filter((r) => r.anio === params.anio)
      if (params.empleadoId) filtered = filtered.filter((r) => r.empleadoId === params.empleadoId)
      return { success: true, data: filtered }
    }
    case 'createRollo': {
      const rollos = getLocalData<Record<string, unknown>[]>('rollos', [])
      const nuevoRollo = params.rollo as Record<string, unknown>
      rollos.push(nuevoRollo)
      setLocalData('rollos', rollos)
      return { success: true, data: nuevoRollo }
    }
    case 'updateRollo': {
      const rollos = getLocalData<Record<string, unknown>[]>('rollos', [])
      const rIdx = rollos.findIndex((r) => r.id === (params.rollo as Record<string, unknown>).id)
      if (rIdx >= 0) {
        rollos[rIdx] = { ...rollos[rIdx], ...(params.rollo as Record<string, unknown>) }
        setLocalData('rollos', rollos)
        return { success: true, data: rollos[rIdx] }
      }
      return { success: false, error: 'No encontrado' }
    }
    case 'deleteRollo': {
      const rollos = getLocalData<Record<string, unknown>[]>('rollos', [])
      const drIdx = rollos.findIndex((r) => r.id === params.id)
      if (drIdx >= 0) {
        rollos[drIdx].eliminado = true
        setLocalData('rollos', rollos)
        return { success: true }
      }
      return { success: false, error: 'No encontrado' }
    }

    // ADELANTOS
    case 'getAdelantos': {
      const adelantos = getLocalData<Record<string, unknown>[]>('adelantos', [])
      let filteredA = adelantos
      if (params.semanaNumero) filteredA = filteredA.filter((a) => a.semanaNumero === params.semanaNumero)
      if (params.anio) filteredA = filteredA.filter((a) => a.anio === params.anio)
      if (params.empleadoId) filteredA = filteredA.filter((a) => a.empleadoId === params.empleadoId)
      return { success: true, data: filteredA }
    }
    case 'createAdelanto': {
      const adelantos = getLocalData<Record<string, unknown>[]>('adelantos', [])
      const nuevoA = params.adelanto as Record<string, unknown>
      adelantos.push(nuevoA)
      setLocalData('adelantos', adelantos)
      return { success: true, data: nuevoA }
    }

    // CIERRES
    case 'getCierres': {
      const cierres = getLocalData<Record<string, unknown>[]>('cierres', [])
      let filteredC = cierres
      if (params.semanaNumero) filteredC = filteredC.filter((c) => c.semanaNumero === params.semanaNumero)
      if (params.anio) filteredC = filteredC.filter((c) => c.anio === params.anio)
      if (params.empleadoId) filteredC = filteredC.filter((c) => c.empleadoId === params.empleadoId)
      return { success: true, data: filteredC }
    }
    case 'createCierre': {
      const cierres = getLocalData<Record<string, unknown>[]>('cierres', [])
      const nuevoC = params.cierre as Record<string, unknown>
      cierres.push(nuevoC)
      setLocalData('cierres', cierres)
      return { success: true, data: nuevoC }
    }

    // CONFIG
    case 'getConfiguracion': {
      const config = getLocalData<Record<string, string>[]>('configuracion', [])
      return { success: true, data: config }
    }
    case 'updateConfiguracion': {
      const config = getLocalData<Record<string, string>[]>('configuracion', [])
      const cIdx = config.findIndex((c) => c.clave === params.clave)
      if (cIdx >= 0) {
        config[cIdx].valor = params.valor as string
      } else {
        config.push({ clave: params.clave as string, valor: params.valor as string })
      }
      setLocalData('configuracion', config)
      return { success: true }
    }

    default:
      return { success: false, error: `Accion no reconocida: ${action}` }
  }
}

export async function apiCall<T = unknown>(
  action: string,
  params: Record<string, unknown> = {}
): Promise<ApiResponse<T>> {
  if (isDemoMode) {
    // Simulate network delay
    await new Promise((r) => setTimeout(r, 150))
    return handleDemoRequest(action, params) as Promise<ApiResponse<T>>
  }

  try {
    const res = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, ...params }),
    })
    const data = await res.json()
    return data as ApiResponse<T>
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error de conexion',
    }
  }
}
