import { useEffect, useState } from 'react'
import { StatCard } from '@/components/dashboard/StatCard'
import { useRollStore } from '@/store/rollStore'
import { useAuthStore } from '@/store/authStore'
import { useEmployeeStore } from '@/store/employeeStore'
import { useConfigStore } from '@/store/configStore'
import { useFinanceStore } from '@/store/financeStore'
import { formatCurrency } from '@/lib/utils'
import { getCurrentWeek, formatWeekLabel } from '@/lib/weekUtils'
import { calcularBonus } from '@/lib/bonusCalculator'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Package, DollarSign, Award, Users } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export function CapatazDashboard() {
  const user = useAuthStore((s) => s.user)
  const { rollos, fetchRollos } = useRollStore()
  const { empleados, fetchEmpleados } = useEmployeeStore()
  const { config, fetchConfig } = useConfigStore()
  const { cierres, fetchCierres } = useFinanceStore()
  const [loaded, setLoaded] = useState(false)

  const { semana, anio } = getCurrentWeek()

  useEffect(() => {
    Promise.all([
      fetchRollos(), fetchEmpleados(), fetchConfig(), fetchCierres(undefined, anio),
    ]).then(() => setLoaded(true))
  }, [fetchRollos, fetchEmpleados, fetchConfig, fetchCierres, anio])

  if (!loaded || !user) return <div className="flex items-center justify-center h-64 text-gray-400">Cargando...</div>

  const misRollos = rollos.filter((r) => r.empleadoId === user.id).reduce((s, r) => s + r.cantidad, 0)
  const bonusResult = calcularBonus(misRollos, config.bonusConfig)
  const miGanancia = misRollos * config.precioPorRollo + bonusResult.bonusMonto + (user.salarioBase || config.salarioBaseCapataz)

  // Empleados a cargo (rollos que yo asigne)
  const rollosAsignados = rollos.filter((r) => r.asignadoPorId === user.id)
  const empleadosACargo = [...new Set(rollosAsignados.map((r) => r.empleadoId))]

  const rollosPorEmpleado = empleadosACargo.map((eid) => {
    const emp = empleados.find((e) => e.id === eid)
    const empRollos = rollosAsignados.filter((r) => r.empleadoId === eid).reduce((s, r) => s + r.cantidad, 0)
    return { nombre: emp?.nombre.split(' ')[0] ?? 'N/A', rollos: empRollos }
  }).sort((a, b) => b.rollos - a.rollos)

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Capataz</h2>
        <p className="text-sm text-gray-500">{formatWeekLabel(semana, anio)}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          titulo="Mis Rollos"
          valor={misRollos}
          icono={<Package className="w-6 h-6" />}
          color="#1a5c4b"
        />
        <StatCard
          titulo="Mi Ganancia Estimada"
          valor={formatCurrency(miGanancia)}
          icono={<DollarSign className="w-6 h-6" />}
          color="#d4a843"
          detalle={
            <div className="mt-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Rollos</span>
                <span>{formatCurrency(misRollos * config.precioPorRollo)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Bonus</span>
                <span className="text-success">{formatCurrency(bonusResult.bonusMonto)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Salario base</span>
                <span>{formatCurrency(user.salarioBase || config.salarioBaseCapataz)}</span>
              </div>
            </div>
          }
        />
        <StatCard
          titulo="Bonus Actual"
          valor={formatCurrency(bonusResult.bonusMonto)}
          icono={<Award className="w-6 h-6" />}
          color="#16a34a"
        />
        <StatCard
          titulo="Empleados a Cargo"
          valor={empleadosACargo.length}
          icono={<Users className="w-6 h-6" />}
          color="#3b82f6"
        />
      </div>

      {/* Bonus progress */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Progreso hacia Bonus</h3>
        <ProgressBar
          value={bonusResult.progreso}
          label={`${misRollos} rollos`}
          sublabel={
            bonusResult.siguienteTier
              ? `Faltan ${bonusResult.rollosFaltantes} para ${formatCurrency(bonusResult.siguienteTier.bonus)}`
              : 'Maximo alcanzado!'
          }
          color="accent"
          size="lg"
        />
      </div>

      {/* Employees chart */}
      {rollosPorEmpleado.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Produccion de mi Equipo</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={rollosPorEmpleado}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="nombre" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="rollos" fill="#1a5c4b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
