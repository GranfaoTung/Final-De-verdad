import { useEffect, useState } from 'react'
import { useConfigStore } from '@/store/configStore'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { BonusTier } from '@/types'
import { Settings, Save, Plus, Trash2 } from 'lucide-react'

export function DuenoConfiguracion() {
  const { config, fetchConfig, updateConfig } = useConfigStore()
  const [precioPorRollo, setPrecioPorRollo] = useState('')
  const [salarioBaseCapataz, setSalarioBaseCapataz] = useState('')
  const [tiempoDefault, setTiempoDefault] = useState('')
  const [bonusTiers, setBonusTiers] = useState<BonusTier[]>([])
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetchConfig()
  }, [fetchConfig])

  useEffect(() => {
    setPrecioPorRollo(config.precioPorRollo.toString())
    setSalarioBaseCapataz(config.salarioBaseCapataz.toString())
    setTiempoDefault(config.tiempoDefaultRollo.toString())
    setBonusTiers([...config.bonusConfig])
  }, [config])

  const handleSave = async () => {
    setSaving(true)
    await updateConfig('precioPorRollo', precioPorRollo)
    await updateConfig('salarioBaseCapataz', salarioBaseCapataz)
    await updateConfig('tiempoDefaultRollo', tiempoDefault)
    await updateConfig('bonusConfig', JSON.stringify(bonusTiers))
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const addTier = () => {
    setBonusTiers([...bonusTiers, { min: 0, bonus: 0 }])
  }

  const removeTier = (idx: number) => {
    setBonusTiers(bonusTiers.filter((_, i) => i !== idx))
  }

  const updateTier = (idx: number, field: keyof BonusTier, value: number) => {
    const updated = [...bonusTiers]
    updated[idx] = { ...updated[idx], [field]: value }
    setBonusTiers(updated)
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Configuracion</h2>
        <p className="text-sm text-gray-500">Ajustes generales del sistema</p>
      </div>

      {/* General settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">General</h3>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Precio por Rollo ($)"
            type="number"
            value={precioPorRollo}
            onChange={(e) => setPrecioPorRollo(e.target.value)}
          />
          <Input
            label="Salario Base Capataz ($)"
            type="number"
            value={salarioBaseCapataz}
            onChange={(e) => setSalarioBaseCapataz(e.target.value)}
          />
          <Input
            label="Tiempo limite default (minutos)"
            type="number"
            value={tiempoDefault}
            onChange={(e) => setTiempoDefault(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Bonus tiers */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-accent" />
              <h3 className="font-semibold">Niveles de Bonus</h3>
            </div>
            <Button variant="ghost" size="sm" onClick={addTier}>
              <Plus className="w-4 h-4" />
              Agregar
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {bonusTiers
            .sort((a, b) => a.min - b.min)
            .map((tier, idx) => (
              <div key={idx} className="flex items-end gap-3">
                <Input
                  label={`Min. rollos`}
                  type="number"
                  value={tier.min.toString()}
                  onChange={(e) => updateTier(idx, 'min', Number(e.target.value))}
                  className="flex-1"
                />
                <Input
                  label={`Bonus ($)`}
                  type="number"
                  value={tier.bonus.toString()}
                  onChange={(e) => updateTier(idx, 'bonus', Number(e.target.value))}
                  className="flex-1"
                />
                <button
                  onClick={() => removeTier(idx)}
                  className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-danger transition-colors mb-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          {bonusTiers.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">No hay niveles de bonus configurados</p>
          )}
        </CardContent>
      </Card>

      {/* Save button */}
      <Button onClick={handleSave} disabled={saving} size="lg" className="w-full">
        <Save className="w-5 h-5" />
        {saving ? 'Guardando...' : saved ? 'Guardado!' : 'Guardar Configuracion'}
      </Button>
    </div>
  )
}
