import { useEffect, useState } from 'react'
import { useRollStore } from '@/store/rollStore'
import { useEmployeeStore } from '@/store/employeeStore'
import { useAuthStore } from '@/store/authStore'
import { RollCard } from '@/components/rolls/RollCard'
import { AssignRollDialog } from '@/components/rolls/AssignRollDialog'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Plus, Package } from 'lucide-react'

export function DuenoRollos() {
  const { rollos, fetchRollos, deleteRollo, updateRollo } = useRollStore()
  const { empleados, fetchEmpleados } = useEmployeeStore()
  const user = useAuthStore((s) => s.user)
  const [showAssign, setShowAssign] = useState(false)
  const [filterEmpleado, setFilterEmpleado] = useState('')
  const [filterEstado, setFilterEstado] = useState('')

  useEffect(() => {
    fetchRollos()
    fetchEmpleados()
  }, [fetchRollos, fetchEmpleados])

  const getEmpleado = (id: string) => empleados.find((e) => e.id === id)

  const handleDelete = async (id: string) => {
    if (confirm('Eliminar este rollo?')) {
      await deleteRollo(id)
    }
  }

  const handleApprove = async (id: string) => {
    await updateRollo({ id, estado: 'aprobado' })
  }

  let filtered = rollos
  if (filterEmpleado) filtered = filtered.filter((r) => r.empleadoId === filterEmpleado)
  if (filterEstado) filtered = filtered.filter((r) => r.estado === filterEstado)

  const empOptions = [
    { value: '', label: 'Todos los empleados' },
    ...empleados
      .filter((e) => e.activo && e.rol !== 'dueno')
      .map((e) => ({ value: e.id, label: e.nombre })),
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Rollos</h2>
          <p className="text-sm text-gray-500">{filtered.length} rollos esta semana</p>
        </div>
        <Button onClick={() => setShowAssign(true)}>
          <Plus className="w-4 h-4" />
          Asignar Rollos
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="w-64">
          <Select
            options={empOptions}
            value={filterEmpleado}
            onChange={(e) => setFilterEmpleado(e.target.value)}
          />
        </div>
        <div className="w-48">
          <Select
            options={[
              { value: '', label: 'Todos los estados' },
              { value: 'pendiente', label: 'Pendiente' },
              { value: 'en_progreso', label: 'En Progreso' },
              { value: 'completado', label: 'Completado' },
              { value: 'aprobado', label: 'Aprobado' },
            ]}
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
          />
        </div>
      </div>

      {/* Roll Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((rollo) => (
          <RollCard
            key={rollo.id}
            rollo={rollo}
            empleado={getEmpleado(rollo.empleadoId)}
            onDelete={handleDelete}
            onApprove={handleApprove}
            canDelete={user?.rol === 'dueno'}
            canApprove={true}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No hay rollos asignados</p>
        </div>
      )}

      <AssignRollDialog
        open={showAssign}
        onClose={() => setShowAssign(false)}
        empleados={empleados}
      />
    </div>
  )
}
