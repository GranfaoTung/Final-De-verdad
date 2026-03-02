import { useEffect, useState } from 'react'
import { useFinanceStore } from '@/store/financeStore'
import { useEmployeeStore } from '@/store/employeeStore'
import { useAuthStore } from '@/store/authStore'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Dialog } from '@/components/ui/Dialog'
import { formatCurrency, formatDate, generateId } from '@/lib/utils'
import { getCurrentWeek } from '@/lib/weekUtils'
import type { Adelanto } from '@/types'
import { Plus, Banknote } from 'lucide-react'

export function DuenoAdelantos() {
  const { adelantos, fetchAdelantos, createAdelanto } = useFinanceStore()
  const { empleados, fetchEmpleados } = useEmployeeStore()
  const user = useAuthStore((s) => s.user)
  const [showForm, setShowForm] = useState(false)
  const [empleadoId, setEmpleadoId] = useState('')
  const [monto, setMonto] = useState('')

  useEffect(() => {
    fetchAdelantos()
    fetchEmpleados()
  }, [fetchAdelantos, fetchEmpleados])

  const handleCreate = async () => {
    if (!empleadoId || !monto || !user) return
    const { semana, anio } = getCurrentWeek()
    const adelanto: Adelanto = {
      id: generateId(),
      empleadoId,
      monto: Number(monto),
      fecha: new Date().toISOString(),
      semanaNumero: semana,
      anio,
      registradoPorId: user.id,
    }
    await createAdelanto(adelanto)
    setShowForm(false)
    setEmpleadoId('')
    setMonto('')
  }

  const getEmpleadoNombre = (id: string) =>
    empleados.find((e) => e.id === id)?.nombre ?? 'Desconocido'

  const empOptions = [
    { value: '', label: 'Seleccionar empleado...' },
    ...empleados
      .filter((e) => e.activo && e.rol !== 'dueno')
      .map((e) => ({ value: e.id, label: e.nombre })),
  ]

  const totalAdelantos = adelantos.reduce((s, a) => s + a.monto, 0)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Adelantos</h2>
          <p className="text-sm text-gray-500">
            Total esta semana: {formatCurrency(totalAdelantos)}
          </p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4" />
          Nuevo Adelanto
        </Button>
      </div>

      {/* Adelantos list */}
      <div className="space-y-3">
        {adelantos.map((a) => (
          <Card key={a.id}>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-danger/10 flex items-center justify-center">
                    <Banknote className="w-5 h-5 text-danger" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{getEmpleadoNombre(a.empleadoId)}</p>
                    <p className="text-xs text-gray-500">{formatDate(a.fecha)}</p>
                  </div>
                </div>
                <p className="text-lg font-bold text-danger">{formatCurrency(a.monto)}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {adelantos.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <Banknote className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No hay adelantos esta semana</p>
        </div>
      )}

      <Dialog open={showForm} onClose={() => setShowForm(false)} title="Nuevo Adelanto">
        <div className="space-y-4">
          <Select
            label="Empleado"
            options={empOptions}
            value={empleadoId}
            onChange={(e) => setEmpleadoId(e.target.value)}
          />
          <Input
            label="Monto ($)"
            type="number"
            min="0"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            placeholder="Ej: 5000"
          />
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowForm(false)} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={handleCreate} disabled={!empleadoId || !monto} className="flex-1">
              Registrar
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
