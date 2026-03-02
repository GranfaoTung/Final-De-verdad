import { useState } from 'react'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import type { Empleado, Rollo } from '@/types'
import { useRollStore } from '@/store/rollStore'
import { useConfigStore } from '@/store/configStore'
import { useAuthStore } from '@/store/authStore'
import { generateId } from '@/lib/utils'
import { getCurrentWeek } from '@/lib/weekUtils'

interface AssignRollDialogProps {
  open: boolean
  onClose: () => void
  empleados: Empleado[]
}

export function AssignRollDialog({ open, onClose, empleados }: AssignRollDialogProps) {
  const [empleadoId, setEmpleadoId] = useState('')
  const [cantidad, setCantidad] = useState('1')
  const [tiempoLimite, setTiempoLimite] = useState('')
  const [loading, setLoading] = useState(false)

  const createRollo = useRollStore((s) => s.createRollo)
  const config = useConfigStore((s) => s.config)
  const user = useAuthStore((s) => s.user)

  const handleSubmit = async () => {
    if (!empleadoId || !cantidad || !user) return
    setLoading(true)

    const { semana, anio } = getCurrentWeek()
    const tiempo = tiempoLimite ? parseInt(tiempoLimite) : (user.rol === 'dueno' ? 0 : config.tiempoDefaultRollo)

    const rollo: Rollo = {
      id: generateId(),
      empleadoId,
      asignadoPorId: user.id,
      cantidad: parseInt(cantidad),
      estado: 'pendiente',
      fechaAsignacion: new Date().toISOString(),
      fechaCompletado: '',
      tiempoLimite: tiempo,
      semanaNumero: semana,
      anio,
      eliminado: false,
    }

    await createRollo(rollo)
    setLoading(false)
    setEmpleadoId('')
    setCantidad('1')
    setTiempoLimite('')
    onClose()
  }

  const empleadoOptions = [
    { value: '', label: 'Seleccionar empleado...' },
    ...empleados
      .filter((e) => e.activo && e.id !== 'dueno-001')
      .map((e) => ({ value: e.id, label: `${e.nombre} (${e.rol})` })),
  ]

  // Owner can also self-assign
  if (user?.rol === 'dueno') {
    empleadoOptions.push({ value: user.id, label: `${user.nombre} (yo mismo)` })
  }

  return (
    <Dialog open={open} onClose={onClose} title="Asignar Rollos">
      <div className="space-y-4">
        <Select
          label="Empleado"
          options={empleadoOptions}
          value={empleadoId}
          onChange={(e) => setEmpleadoId(e.target.value)}
        />

        <Input
          label="Cantidad de Rollos"
          type="number"
          min="1"
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          placeholder="Ej: 5"
        />

        <Input
          label="Tiempo limite (minutos, 0 = sin limite)"
          type="number"
          min="0"
          value={tiempoLimite}
          onChange={(e) => setTiempoLimite(e.target.value)}
          placeholder={`Default: ${user?.rol === 'dueno' ? 'Sin limite' : config.tiempoDefaultRollo + ' min'}`}
        />

        <div className="flex gap-3 pt-2">
          <Button variant="ghost" onClick={onClose} className="flex-1">
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!empleadoId || !cantidad || loading}
            className="flex-1"
          >
            {loading ? 'Asignando...' : 'Asignar'}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
