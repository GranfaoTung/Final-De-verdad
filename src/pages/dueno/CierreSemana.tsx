import { useEffect, useState } from 'react'
import { useEmployeeStore } from '@/store/employeeStore'
import { useRollStore } from '@/store/rollStore'
import { useFinanceStore } from '@/store/financeStore'
import { useConfigStore } from '@/store/configStore'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { formatCurrency, generateId } from '@/lib/utils'
import { getCurrentWeek, formatWeekLabel } from '@/lib/weekUtils'
import { calcularBonus } from '@/lib/bonusCalculator'
import { generarReciboPDF } from '@/lib/pdfBuilder'
import type { Empleado, CierreSemana } from '@/types'
import { CalendarCheck, FileText, CheckCircle2, AlertCircle } from 'lucide-react'

interface CierrePreview {
  empleado: Empleado
  rollosTotal: number
  montoRollos: number
  bonus: number
  adelantosTotal: number
  salarioBase: number
  totalPagar: number
}

export function DuenoCierre() {
  const { empleados, fetchEmpleados } = useEmployeeStore()
  const { rollos, fetchRollos } = useRollStore()
  const { adelantos, fetchAdelantos, cierres, fetchCierres, createCierre } = useFinanceStore()
  const { config, fetchConfig } = useConfigStore()
  const [previews, setPreviews] = useState<CierrePreview[]>([])
  const [showConfirm, setShowConfirm] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [processing, setProcessing] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const { semana, anio } = getCurrentWeek()

  useEffect(() => {
    Promise.all([
      fetchEmpleados(),
      fetchRollos(),
      fetchAdelantos(),
      fetchCierres(semana, anio),
      fetchConfig(),
    ]).then(() => setLoaded(true))
  }, [fetchEmpleados, fetchRollos, fetchAdelantos, fetchCierres, fetchConfig, semana, anio])

  useEffect(() => {
    if (!loaded) return
    const emps = empleados.filter((e) => e.activo && e.rol !== 'dueno')
    const previews = emps.map((emp) => {
      const empRollos = rollos
        .filter((r) => r.empleadoId === emp.id && !r.eliminado)
        .reduce((s, r) => s + r.cantidad, 0)

      const bonusResult = calcularBonus(empRollos, config.bonusConfig)
      const montoRollos = empRollos * config.precioPorRollo
      const empAdelantos = adelantos
        .filter((a) => a.empleadoId === emp.id)
        .reduce((s, a) => s + a.monto, 0)
      const salBase = emp.rol === 'capataz' ? emp.salarioBase || config.salarioBaseCapataz : 0
      const total = montoRollos + bonusResult.bonusMonto - empAdelantos + salBase

      return {
        empleado: emp,
        rollosTotal: empRollos,
        montoRollos,
        bonus: bonusResult.bonusMonto,
        adelantosTotal: empAdelantos,
        salarioBase: salBase,
        totalPagar: Math.max(0, total),
      }
    })
    setPreviews(previews)
  }, [loaded, empleados, rollos, adelantos, config])

  const yaCerrado = (empId: string) => cierres.some((c) => c.empleadoId === empId)

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const selectAll = () => {
    const disponibles = previews
      .filter((p) => !yaCerrado(p.empleado.id))
      .map((p) => p.empleado.id)
    setSelectedIds(disponibles)
  }

  const handleCerrar = async () => {
    setProcessing(true)
    for (const preview of previews.filter((p) => selectedIds.includes(p.empleado.id))) {
      const cierre: CierreSemana = {
        id: generateId(),
        empleadoId: preview.empleado.id,
        semanaNumero: semana,
        anio,
        rollosTotal: preview.rollosTotal,
        montoRollos: preview.montoRollos,
        bonus: preview.bonus,
        adelantosTotal: preview.adelantosTotal,
        salarioBase: preview.salarioBase,
        totalPagar: preview.totalPagar,
        fecha: new Date().toISOString(),
      }
      await createCierre(cierre)
    }
    await fetchCierres(semana, anio)
    setProcessing(false)
    setShowConfirm(false)
    setSelectedIds([])
  }

  const handleDownloadPDF = (preview: CierrePreview) => {
    generarReciboPDF({
      empleado: preview.empleado,
      semana,
      anio,
      rollosTotal: preview.rollosTotal,
      montoRollos: preview.montoRollos,
      bonus: preview.bonus,
      adelantosTotal: preview.adelantosTotal,
      salarioBase: preview.salarioBase,
      totalPagar: preview.totalPagar,
      precioPorRollo: config.precioPorRollo,
    })
  }

  if (!loaded) {
    return <div className="flex items-center justify-center h-64 text-gray-400">Cargando...</div>
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Cierre de Semana</h2>
          <p className="text-sm text-gray-500">{formatWeekLabel(semana, anio)}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={selectAll}>
            Seleccionar Todos
          </Button>
          <Button
            onClick={() => setShowConfirm(true)}
            disabled={selectedIds.length === 0}
          >
            <CalendarCheck className="w-4 h-4" />
            Cerrar Seleccionados ({selectedIds.length})
          </Button>
        </div>
      </div>

      {/* Employee closing cards */}
      <div className="space-y-3">
        {previews.map((preview) => {
          const cerrado = yaCerrado(preview.empleado.id)
          const selected = selectedIds.includes(preview.empleado.id)

          return (
            <Card
              key={preview.empleado.id}
              className={`transition-all ${cerrado ? 'opacity-60' : ''} ${
                selected ? 'ring-2 ring-primary' : ''
              }`}
            >
              <CardContent>
                <div className="flex items-center gap-4">
                  {!cerrado && (
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleSelect(preview.empleado.id)}
                      className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                  )}
                  {cerrado && (
                    <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{preview.empleado.nombre}</h3>
                      <Badge variant={preview.empleado.rol === 'capataz' ? 'info' : 'default'}>
                        {preview.empleado.rol}
                      </Badge>
                      {cerrado && <Badge variant="success">Cerrado</Badge>}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                      <div>
                        <span className="text-gray-500">Rollos: </span>
                        <span className="font-semibold">{preview.rollosTotal}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Monto: </span>
                        <span className="font-semibold">{formatCurrency(preview.montoRollos)}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Bonus: </span>
                        <span className="font-semibold text-success">{formatCurrency(preview.bonus)}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Adelantos: </span>
                        <span className="font-semibold text-danger">-{formatCurrency(preview.adelantosTotal)}</span>
                      </div>
                      {preview.salarioBase > 0 && (
                        <div>
                          <span className="text-gray-500">Base: </span>
                          <span className="font-semibold">{formatCurrency(preview.salarioBase)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold text-primary">{formatCurrency(preview.totalPagar)}</p>
                    {(cerrado || !selectedIds.includes(preview.empleado.id)) && (
                      <button
                        onClick={() => handleDownloadPDF(preview)}
                        className="text-xs text-info hover:underline flex items-center gap-1 mt-1"
                      >
                        <FileText className="w-3 h-3" />
                        PDF
                      </button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {previews.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No hay empleados para cerrar</p>
        </div>
      )}

      {/* Confirm dialog */}
      <Dialog open={showConfirm} onClose={() => setShowConfirm(false)} title="Confirmar Cierre" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Se cerrara la semana para {selectedIds.length} empleado(s). Esta accion registrara los pagos y no se puede deshacer.
          </p>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setShowConfirm(false)} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={handleCerrar} disabled={processing} className="flex-1">
              {processing ? 'Procesando...' : 'Confirmar Cierre'}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
