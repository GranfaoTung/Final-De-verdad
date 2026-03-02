import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useRollStore } from '@/store/rollStore'
import { useFinanceStore } from '@/store/financeStore'
import { useConfigStore } from '@/store/configStore'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { formatCurrency, formatDate } from '@/lib/utils'
import { getCurrentWeek } from '@/lib/weekUtils'
import { calcularBonus } from '@/lib/bonusCalculator'
import { DollarSign, History, TrendingUp } from 'lucide-react'

export function CapatazFinanzas() {
  const user = useAuthStore((s) => s.user)
  const { rollos, fetchRollos } = useRollStore()
  const { cierres, fetchCierres } = useFinanceStore()
  const { config, fetchConfig } = useConfigStore()
  const [loaded, setLoaded] = useState(false)

  const { semana, anio } = getCurrentWeek()

  useEffect(() => {
    if (!user) return
    Promise.all([
      fetchRollos(),
      fetchCierres(undefined, anio, user.id),
      fetchConfig(),
    ]).then(() => setLoaded(true))
  }, [user, fetchRollos, fetchCierres, fetchConfig, anio])

  if (!loaded || !user) return <div className="flex items-center justify-center h-64 text-gray-400">Cargando...</div>

  const misRollos = rollos.filter((r) => r.empleadoId === user.id).reduce((s, r) => s + r.cantidad, 0)
  const bonusResult = calcularBonus(misRollos, config.bonusConfig)
  const salBase = user.salarioBase || config.salarioBaseCapataz
  const gananciaEstimada = misRollos * config.precioPorRollo + bonusResult.bonusMonto + salBase

  const misCierres = cierres
    .filter((c) => c.empleadoId === user.id)
    .sort((a, b) => b.semanaNumero - a.semanaNumero)

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Mis Finanzas</h2>
        <p className="text-sm text-gray-500">Semana {semana} - {anio}</p>
      </div>

      {/* Current week */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-accent" />
            <h3 className="font-semibold">Esta Semana</h3>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500">Rollos producidos</p>
              <p className="text-xl font-bold">{misRollos}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Ganancia estimada</p>
              <p className="text-xl font-bold text-accent">{formatCurrency(gananciaEstimada)}</p>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Rollos x precio</span>
              <span>{formatCurrency(misRollos * config.precioPorRollo)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Bonus</span>
              <span className="text-success">{formatCurrency(bonusResult.bonusMonto)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Salario base</span>
              <span>{formatCurrency(salBase)}</span>
            </div>
            <div className="flex justify-between font-bold border-t pt-2">
              <span>Total</span>
              <span className="text-primary">{formatCurrency(gananciaEstimada)}</span>
            </div>
          </div>

          <ProgressBar
            value={bonusResult.progreso}
            label="Progreso Bonus"
            sublabel={
              bonusResult.siguienteTier
                ? `Faltan ${bonusResult.rollosFaltantes} rollos`
                : 'Maximo!'
            }
            color="accent"
            size="lg"
          />
        </CardContent>
      </Card>

      {/* Payment history */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">Historial de Pagos</h3>
          </div>
        </CardHeader>
        <CardContent>
          {misCierres.length > 0 ? (
            <div className="space-y-3">
              {misCierres.map((c) => (
                <div key={c.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium">Semana {c.semanaNumero}</p>
                    <p className="text-xs text-gray-500">{formatDate(c.fecha)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">{formatCurrency(c.totalPagar)}</p>
                    <p className="text-xs text-gray-500">{c.rollosTotal} rollos</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-400">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Sin pagos anteriores</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
