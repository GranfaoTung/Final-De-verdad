import { useEffect, useState } from 'react'
import { useRollStore } from '@/store/rollStore'
import { useEmployeeStore } from '@/store/employeeStore'
import { useAuthStore } from '@/store/authStore'
import { RollCard } from '@/components/rolls/RollCard'
import { AssignRollDialog } from '@/components/rolls/AssignRollDialog'
import { Button } from '@/components/ui/Button'
import { Plus, Package } from 'lucide-react'

export function CapatazRollos() {
  const user = useAuthStore((s) => s.user)
  const { rollos, fetchRollos, updateRollo } = useRollStore()
  const { empleados, fetchEmpleados } = useEmployeeStore()
  const [showAssign, setShowAssign] = useState(false)

  useEffect(() => {
    fetchRollos()
    fetchEmpleados()
  }, [fetchRollos, fetchEmpleados])

  const getEmpleado = (id: string) => empleados.find((e) => e.id === id)

  // Capataz can see rolls they assigned + their own
  const myRollos = rollos.filter(
    (r) => r.asignadoPorId === user?.id || r.empleadoId === user?.id
  )

  const handleApprove = async (id: string) => {
    const rollo = rollos.find((r) => r.id === id)
    // Capataz cannot approve their own rolls
    if (rollo?.empleadoId === user?.id) {
      alert('No podes aprobar tus propios rollos')
      return
    }
    await updateRollo({ id, estado: 'aprobado' })
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Rollos</h2>
          <p className="text-sm text-gray-500">{myRollos.length} rollos</p>
        </div>
        <Button onClick={() => setShowAssign(true)}>
          <Plus className="w-4 h-4" />
          Asignar Rollos
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {myRollos.map((rollo) => (
          <RollCard
            key={rollo.id}
            rollo={rollo}
            empleado={getEmpleado(rollo.empleadoId)}
            onApprove={handleApprove}
            canApprove={rollo.empleadoId !== user?.id}
            canDelete={false}
          />
        ))}
      </div>

      {myRollos.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No hay rollos</p>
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
