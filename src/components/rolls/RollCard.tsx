import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import type { Rollo, Empleado } from '@/types'
import { Lock, Clock, Package, Trash2, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RollCardProps {
  rollo: Rollo
  empleado?: Empleado
  onDelete?: (id: string) => void
  onApprove?: (id: string) => void
  canDelete?: boolean
  canApprove?: boolean
}

const estadoConfig = {
  pendiente: { badge: 'warning' as const, label: 'Pendiente', bg: 'bg-yellow-50 border-yellow-200' },
  en_progreso: { badge: 'info' as const, label: 'En Progreso', bg: 'bg-blue-50 border-blue-200' },
  completado: { badge: 'success' as const, label: 'Completado', bg: 'bg-green-50 border-green-200' },
  aprobado: { badge: 'default' as const, label: 'Aprobado', bg: 'bg-gray-50 border-gray-200' },
}

export function RollCard({ rollo, empleado, onDelete, onApprove, canDelete, canApprove }: RollCardProps) {
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const config = estadoConfig[rollo.estado]

  useEffect(() => {
    if (rollo.tiempoLimite <= 0 || rollo.estado === 'completado' || rollo.estado === 'aprobado') {
      setTimeLeft(null)
      return
    }

    const endTime = new Date(rollo.fechaAsignacion).getTime() + rollo.tiempoLimite * 60 * 1000
    const updateTimer = () => {
      const remaining = Math.max(0, endTime - Date.now())
      setTimeLeft(Math.ceil(remaining / 1000))
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [rollo.fechaAsignacion, rollo.tiempoLimite, rollo.estado])

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const isLocked = rollo.estado === 'en_progreso' && timeLeft !== null && timeLeft > 0

  return (
    <Card className={cn('relative overflow-hidden border-2 transition-all', config.bg)}>
      {/* Countdown bar */}
      {isLocked && rollo.tiempoLimite > 0 && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gray-200">
          <div
            className="h-full bg-accent transition-all duration-1000 ease-linear"
            style={{
              width: `${((timeLeft ?? 0) / (rollo.tiempoLimite * 60)) * 100}%`,
            }}
          />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={cn(
              'w-10 h-10 rounded-lg flex items-center justify-center',
              isLocked ? 'bg-accent/20 text-accent' : 'bg-primary/10 text-primary'
            )}>
              {isLocked ? <Lock className="w-5 h-5" /> : <Package className="w-5 h-5" />}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{rollo.cantidad} rollos</p>
              {empleado && (
                <p className="text-xs text-gray-500">{empleado.nombre}</p>
              )}
            </div>
          </div>
          <Badge variant={config.badge}>{config.label}</Badge>
        </div>

        {/* Timer */}
        {isLocked && timeLeft !== null && (
          <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-white/80 rounded-lg">
            <Clock className="w-4 h-4 text-accent" />
            <span className="text-sm font-mono font-bold text-accent">
              {formatTime(timeLeft)}
            </span>
            <span className="text-xs text-gray-500">restantes</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 mt-2">
          {canApprove && rollo.estado === 'completado' && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onApprove?.(rollo.id)
              }}
              className="flex items-center gap-1 px-3 py-1.5 bg-success/10 text-success rounded-lg text-xs font-medium hover:bg-success/20 transition-colors"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              Aprobar
            </button>
          )}
          {canDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDelete?.(rollo.id)
              }}
              className="flex items-center gap-1 px-3 py-1.5 bg-danger/10 text-danger rounded-lg text-xs font-medium hover:bg-danger/20 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Eliminar
            </button>
          )}
        </div>
      </div>
    </Card>
  )
}
