import { useEffect, useState } from 'react'
import { StatCard } from '@/components/dashboard/StatCard'
import { useRollStore } from '@/store/rollStore'
import { useEmployeeStore } from '@/store/employeeStore'
import { useFinanceStore } from '@/store/financeStore'
import { useConfigStore } from '@/store/configStore'
import { formatCurrency } from '@/lib/utils'
import { getCurrentWeek, formatWeekLabel } from '@/lib/weekUtils'
import { calcularBonus } from '@/lib/bonusCalculator'
import { Package, Users, DollarSign, TrendingUp, Award, Calendar } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export function DuenoDashboard() {
  const { rollos, fetchRollos } = useRollStore()
  const { empleados, fetchEmpleados } = useEmployeeStore()
  const { cierres, fetchCierres, adelantos, fetchAdelantos } = useFinanceStore()
  const { config, fetchConfig } = useConfigStore()
  const [loaded, setLoaded] = useState(false)

  const { semana, anio } = getCurrentWeek()

  useEffect(() => {
    Promise.all([
      fetchRollos(),
      fetchEmpleados(),
      fetchCierres(undefined, anio),
      fetchAdelantos(),
      fetchConfig(),
    ]).then(() => setLoaded(true))
  }, [fetchRollos, fetchEmpleados, fetchCierres, fetchAdelantos, fetchConfig, anio])

  if (!loaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400 text-lg">Cargando...</div>
      </div>
    )
  }

  const totalRollosSemana = rollos.reduce((s, r) => s + r.cantidad, 0)
  const empleadosActivos = empleados.filter((e) => e.activo && e.rol !== 'dueno')
  const totalAdelantos = adelantos.reduce((s, a) => s + a.monto, 0)

  // Ganancia estimada
  const gananciaEstimada = totalRollosSemana * config.precioPorRollo

  // Top empleados by rollos
  const rollosPorEmpleado = empleadosActivos.map((emp) => {
    const empRollos = rollos
      .filter((r) => r.empleadoId === emp.id)
      .reduce((s, r) => s + r.cantidad, 0)
    const bonus = calcularBonus(empRollos, config.bonusConfig)
    return {
      nombre: emp.nombre.split(' ')[0],
      rollos: empRollos,
      bonus: bonus.bonusMonto,
    }
  }).sort((a, b) => b.rollos - a.rollos)

  // Cierres por semana for chart
  const cierresPorSemana = Array.from({ length: Math.min(semana, 12) }, (_, i) => {
    const sem = semana - 11 + i
    if (sem < 1) return null
    const cierresSem = cierres.filter((c) => c.semanaNumero === sem && c.anio === anio)
    return {
      semana: `S${sem}`,
      total: cierresSem.reduce((s, c) => s + c.totalPagar, 0),
      rollos: cierresSem.reduce((s, c) => s + c.rollosTotal, 0),
    }
  }).filter(Boolean)

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-sm text-gray-500">{formatWeekLabel(semana, anio)}</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <StatCard
          titulo="Rollos esta semana"
          valor={totalRollosSemana}
          icono={<Package className="w-6 h-6" />}
          color="#1a5c4b"
          detalle={
            <div className="mt-3 space-y-2">
              <p className="text-xs font-medium text-gray-600 mb-2">Desglose por empleado:</p>
              {rollosPorEmpleado.map((e) => (
                <div key={e.nombre} className="flex justify-between text-xs">
                  <span className="text-gray-600">{e.nombre}</span>
                  <span className="font-semibold">{e.rollos} rollos</span>
                </div>
              ))}
            </div>
          }
        />

        <StatCard
          titulo="Ganancia Estimada"
          valor={formatCurrency(gananciaEstimada)}
          icono={<DollarSign className="w-6 h-6" />}
          color="#d4a843"
          detalle={
            <div className="mt-3 space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">Rollos x Precio</span>
                <span>{totalRollosSemana} x {formatCurrency(config.precioPorRollo)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">Subtotal Rollos</span>
                <span className="font-semibold">{formatCurrency(gananciaEstimada)}</span>
              </div>
              <div className="flex justify-between text-xs text-danger">
                <span>Adelantos dados</span>
                <span>-{formatCurrency(totalAdelantos)}</span>
              </div>
            </div>
          }
        />

        <StatCard
          titulo="Empleados Activos"
          valor={empleadosActivos.length}
          icono={<Users className="w-6 h-6" />}
          color="#3b82f6"
          detalle={
            <div className="mt-3 space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">Capataces</span>
                <span>{empleadosActivos.filter((e) => e.rol === 'capataz').length}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">Empleados</span>
                <span>{empleadosActivos.filter((e) => e.rol === 'empleado').length}</span>
              </div>
            </div>
          }
        />

        <StatCard
          titulo="Adelantos Semana"
          valor={formatCurrency(totalAdelantos)}
          icono={<TrendingUp className="w-6 h-6" />}
          color="#dc2626"
        />

        <StatCard
          titulo="Top Productor"
          valor={rollosPorEmpleado[0]?.nombre ?? '-'}
          icono={<Award className="w-6 h-6" />}
          color="#16a34a"
          detalle={
            rollosPorEmpleado.length > 0 ? (
              <div className="mt-3 space-y-1">
                {rollosPorEmpleado.slice(0, 5).map((e, i) => (
                  <div key={e.nombre} className="flex justify-between text-xs">
                    <span className="text-gray-600">#{i + 1} {e.nombre}</span>
                    <span className="font-semibold">{e.rollos} rollos</span>
                  </div>
                ))}
              </div>
            ) : null
          }
        />

        <StatCard
          titulo="Semana Actual"
          valor={`S${semana}`}
          icono={<Calendar className="w-6 h-6" />}
          color="#8b5cf6"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Production by employee */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Produccion por Empleado</h3>
          {rollosPorEmpleado.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={rollosPorEmpleado.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="nombre" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="rollos" fill="#1a5c4b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-8">Sin datos esta semana</p>
          )}
        </div>

        {/* Weekly trend */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Tendencia Semanal</h3>
          {cierresPorSemana.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={cierresPorSemana}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="semana" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="rollos" fill="#d4a843" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm text-center py-8">Sin cierres anteriores</p>
          )}
        </div>
      </div>
    </div>
  )
}
