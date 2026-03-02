import { useEffect, useState } from 'react'
import { useEmployeeStore } from '@/store/employeeStore'
import { useRollStore } from '@/store/rollStore'
import { useFinanceStore } from '@/store/financeStore'
import { useConfigStore } from '@/store/configStore'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { formatCurrency } from '@/lib/utils'
import { getCurrentWeek, formatWeekLabel } from '@/lib/weekUtils'
import { generarReporteGeneral } from '@/lib/pdfBuilder'
import {
  FileText,
  Download,
  Package,
  Users,
  TrendingUp,
  Calendar,
} from 'lucide-react'

export function DuenoReportes() {
  const { empleados, fetchEmpleados } = useEmployeeStore()
  const { rollos, fetchRollos } = useRollStore()
  const { cierres, fetchCierres } = useFinanceStore()
  const { config, fetchConfig } = useConfigStore()
  const [loaded, setLoaded] = useState(false)

  const { semana, anio } = getCurrentWeek()

  useEffect(() => {
    Promise.all([
      fetchEmpleados(),
      fetchRollos(),
      fetchCierres(undefined, anio),
      fetchConfig(),
    ]).then(() => setLoaded(true))
  }, [fetchEmpleados, fetchRollos, fetchCierres, fetchConfig, anio])

  if (!loaded) {
    return <div className="flex items-center justify-center h-64 text-gray-400">Cargando...</div>
  }

  const emps = empleados.filter((e) => e.activo && e.rol !== 'dueno')

  const reportes = [
    {
      titulo: 'Produccion Semanal',
      desc: 'Detalle de rollos producidos por cada empleado esta semana',
      icono: <Package className="w-6 h-6" />,
      color: '#1a5c4b',
      generar: () => {
        const filas = emps.map((e) => {
          const empRollos = rollos
            .filter((r) => r.empleadoId === e.id)
            .reduce((s, r) => s + r.cantidad, 0)
          return [e.nombre, e.rol, empRollos.toString(), formatCurrency(empRollos * config.precioPorRollo)]
        }).sort((a, b) => parseInt(b[2]) - parseInt(a[2]))

        generarReporteGeneral(
          `Produccion - ${formatWeekLabel(semana, anio)}`,
          ['Empleado', 'Rol', 'Rollos', 'Monto'],
          filas,
          `Produccion_S${semana}_${anio}`
        )
      },
    },
    {
      titulo: 'Ranking Empleados',
      desc: 'Clasificacion de empleados por cantidad de rollos producidos',
      icono: <Users className="w-6 h-6" />,
      color: '#3b82f6',
      generar: () => {
        const filas = emps.map((e) => {
          const empRollos = rollos
            .filter((r) => r.empleadoId === e.id)
            .reduce((s, r) => s + r.cantidad, 0)
          return [e.nombre, empRollos.toString(), formatCurrency(empRollos * config.precioPorRollo)]
        })
        .sort((a, b) => parseInt(b[1]) - parseInt(a[1]))
        .map((f, i) => [`#${i + 1}`, ...f])

        generarReporteGeneral(
          `Ranking - ${formatWeekLabel(semana, anio)}`,
          ['Pos', 'Empleado', 'Rollos', 'Valor'],
          filas,
          `Ranking_S${semana}_${anio}`
        )
      },
    },
    {
      titulo: 'Historial de Cierres',
      desc: 'Todos los cierres de semana del anio en curso',
      icono: <Calendar className="w-6 h-6" />,
      color: '#8b5cf6',
      generar: () => {
        const filas = cierres.map((c) => {
          const emp = empleados.find((e) => e.id === c.empleadoId)
          return [
            `S${c.semanaNumero}`,
            emp?.nombre ?? 'N/A',
            c.rollosTotal.toString(),
            formatCurrency(c.bonus),
            formatCurrency(c.adelantosTotal),
            formatCurrency(c.totalPagar),
          ]
        })

        generarReporteGeneral(
          `Historial Cierres ${anio}`,
          ['Semana', 'Empleado', 'Rollos', 'Bonus', 'Adelantos', 'Total'],
          filas,
          `Cierres_${anio}`
        )
      },
    },
    {
      titulo: 'Facturacion Semanal',
      desc: 'Resumen de facturacion por semana del anio',
      icono: <TrendingUp className="w-6 h-6" />,
      color: '#d4a843',
      generar: () => {
        const semanas = new Map<number, { rollos: number; total: number }>()
        cierres.forEach((c) => {
          const existing = semanas.get(c.semanaNumero) || { rollos: 0, total: 0 }
          existing.rollos += c.rollosTotal
          existing.total += c.totalPagar
          semanas.set(c.semanaNumero, existing)
        })

        const filas = Array.from(semanas.entries())
          .sort((a, b) => a[0] - b[0])
          .map(([sem, data]) => [
            `Semana ${sem}`,
            data.rollos.toString(),
            formatCurrency(data.total),
          ])

        generarReporteGeneral(
          `Facturacion ${anio}`,
          ['Semana', 'Rollos', 'Total Pagado'],
          filas,
          `Facturacion_${anio}`
        )
      },
    },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Reportes</h2>
        <p className="text-sm text-gray-500">Genera y descarga reportes PDF profesionales</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reportes.map((r) => (
          <Card key={r.titulo} hover className="overflow-hidden">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${r.color}15`, color: r.color }}
                >
                  {r.icono}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{r.titulo}</h3>
                  <p className="text-xs text-gray-500">{r.desc}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button onClick={r.generar} variant="outline" size="sm" className="w-full">
                <Download className="w-4 h-4" />
                Descargar PDF
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick info */}
      <Card>
        <CardContent>
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <FileText className="w-5 h-5 text-primary" />
            <p>
              Todos los reportes incluyen el logo de PanAl y estan formateados profesionalmente.
              Podes descargarlos y enviarlos por email o WhatsApp.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
