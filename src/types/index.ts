export type Rol = 'dueno' | 'capataz' | 'empleado'

export interface Empleado {
  id: string
  nombre: string
  pin: string
  rol: Rol
  telefono: string
  email: string
  salarioBase: number
  activo: boolean
  fechaCreacion: string
}

export type EstadoRollo = 'pendiente' | 'en_progreso' | 'completado' | 'aprobado'

export interface Rollo {
  id: string
  empleadoId: string
  asignadoPorId: string
  cantidad: number
  estado: EstadoRollo
  fechaAsignacion: string
  fechaCompletado: string
  tiempoLimite: number
  semanaNumero: number
  anio: number
  eliminado: boolean
}

export interface Adelanto {
  id: string
  empleadoId: string
  monto: number
  fecha: string
  semanaNumero: number
  anio: number
  registradoPorId: string
}

export interface CierreSemana {
  id: string
  empleadoId: string
  semanaNumero: number
  anio: number
  rollosTotal: number
  montoRollos: number
  bonus: number
  adelantosTotal: number
  salarioBase: number
  totalPagar: number
  fecha: string
}

export interface BonusTier {
  min: number
  bonus: number
}

export interface Configuracion {
  precioPorRollo: number
  salarioBaseCapataz: number
  bonusConfig: BonusTier[]
  tiempoDefaultRollo: number
}

export interface StatCardData {
  titulo: string
  valor: string | number
  icono: string
  color: string
  detalle?: string
  onClick?: () => void
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}
