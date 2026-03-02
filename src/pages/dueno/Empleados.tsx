import { useEffect, useState } from 'react'
import { useEmployeeStore } from '@/store/employeeStore'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Dialog } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { generateId } from '@/lib/utils'
import type { Empleado, Rol } from '@/types'
import { Plus, Pencil, Trash2, Eye, EyeOff, Phone, Mail } from 'lucide-react'

export function DuenoEmpleados() {
  const { empleados, fetchEmpleados, createEmpleado, updateEmpleado, deleteEmpleado } =
    useEmployeeStore()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Empleado | null>(null)
  const [showPins, setShowPins] = useState(false)
  const [search, setSearch] = useState('')

  // Form state
  const [nombre, setNombre] = useState('')
  const [pin, setPin] = useState('')
  const [rol, setRol] = useState<Rol>('empleado')
  const [telefono, setTelefono] = useState('')
  const [email, setEmail] = useState('')
  const [salarioBase, setSalarioBase] = useState('0')

  useEffect(() => {
    fetchEmpleados()
  }, [fetchEmpleados])

  const resetForm = () => {
    setNombre('')
    setPin('')
    setRol('empleado')
    setTelefono('')
    setEmail('')
    setSalarioBase('0')
    setEditing(null)
  }

  const openEdit = (emp: Empleado) => {
    setEditing(emp)
    setNombre(emp.nombre)
    setPin(emp.pin)
    setRol(emp.rol)
    setTelefono(emp.telefono)
    setEmail(emp.email)
    setSalarioBase(emp.salarioBase.toString())
    setShowForm(true)
  }

  const handleSubmit = async () => {
    if (!nombre || !pin) return

    if (editing) {
      await updateEmpleado({
        id: editing.id,
        nombre,
        pin,
        rol,
        telefono,
        email,
        salarioBase: rol === 'capataz' ? Number(salarioBase) : 0,
      })
    } else {
      const nuevo: Empleado = {
        id: generateId(),
        nombre,
        pin,
        rol,
        telefono,
        email,
        salarioBase: rol === 'capataz' ? Number(salarioBase) : 0,
        activo: true,
        fechaCreacion: new Date().toISOString(),
      }
      await createEmpleado(nuevo)
    }

    setShowForm(false)
    resetForm()
  }

  const handleDelete = async (id: string) => {
    if (confirm('Seguro que deseas eliminar este empleado?')) {
      await deleteEmpleado(id)
    }
  }

  const filtered = empleados
    .filter((e) => e.activo && e.rol !== 'dueno')
    .filter(
      (e) =>
        e.nombre.toLowerCase().includes(search.toLowerCase()) ||
        e.rol.includes(search.toLowerCase())
    )

  const rolBadge = (r: Rol) => {
    if (r === 'capataz') return <Badge variant="info">Capataz</Badge>
    return <Badge variant="default">Empleado</Badge>
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Empleados</h2>
          <p className="text-sm text-gray-500">{filtered.length} empleados activos</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowPins(!showPins)}
          >
            {showPins ? <EyeOff className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
            {showPins ? 'Ocultar PINs' : 'Ver PINs'}
          </Button>
          <Button onClick={() => { resetForm(); setShowForm(true) }}>
            <Plus className="w-4 h-4" />
            Nuevo Empleado
          </Button>
        </div>
      </div>

      <Input
        placeholder="Buscar por nombre o rol..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Employee Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((emp) => (
          <Card key={emp.id} className="hover:shadow-md transition-shadow">
            <CardContent>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{emp.nombre}</h3>
                  {rolBadge(emp.rol)}
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(emp)}
                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(emp.id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-danger transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 text-sm">
                <div className="flex items-center gap-2 text-gray-500">
                  <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">
                    PIN: {showPins ? emp.pin : '****'}
                  </span>
                </div>
                {emp.telefono && (
                  <div className="flex items-center gap-2 text-gray-500">
                    <Phone className="w-3.5 h-3.5" />
                    <span className="text-xs">{emp.telefono}</span>
                  </div>
                )}
                {emp.email && (
                  <div className="flex items-center gap-2 text-gray-500">
                    <Mail className="w-3.5 h-3.5" />
                    <span className="text-xs">{emp.email}</span>
                  </div>
                )}
                {emp.rol === 'capataz' && (
                  <div className="text-xs text-info font-medium">
                    Salario base: ${emp.salarioBase.toLocaleString()}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No hay empleados</p>
        </div>
      )}

      {/* Form Dialog */}
      <Dialog
        open={showForm}
        onClose={() => { setShowForm(false); resetForm() }}
        title={editing ? 'Editar Empleado' : 'Nuevo Empleado'}
      >
        <div className="space-y-4">
          <Input
            label="Nombre completo"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Juan Perez"
          />
          <Input
            label="PIN (4 digitos)"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="1234"
            maxLength={4}
          />
          <Select
            label="Rol"
            options={[
              { value: 'empleado', label: 'Empleado' },
              { value: 'capataz', label: 'Capataz' },
            ]}
            value={rol}
            onChange={(e) => setRol(e.target.value as Rol)}
          />
          <Input
            label="Telefono"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            placeholder="+54 11 1234-5678"
          />
          <Input
            label="Email (opcional)"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="juan@email.com"
          />
          {rol === 'capataz' && (
            <Input
              label="Salario Base"
              type="number"
              value={salarioBase}
              onChange={(e) => setSalarioBase(e.target.value)}
              placeholder="2850"
            />
          )}
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => { setShowForm(false); resetForm() }} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={!nombre || !pin} className="flex-1">
              {editing ? 'Guardar' : 'Crear'}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
