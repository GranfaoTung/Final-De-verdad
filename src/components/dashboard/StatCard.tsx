import { useState, type ReactNode } from 'react'
import { Card } from '@/components/ui/Card'
import { ChevronDown, ChevronUp } from 'lucide-react'

interface StatCardProps {
  titulo: string
  valor: string | number
  icono: ReactNode
  color: string
  detalle?: ReactNode
  onClick?: () => void
}

export function StatCard({ titulo, valor, icono, color, detalle, onClick }: StatCardProps) {
  const [expanded, setExpanded] = useState(false)

  const handleClick = () => {
    if (onClick) {
      onClick()
    } else if (detalle) {
      setExpanded(!expanded)
    }
  }

  return (
    <Card
      hover={!!detalle || !!onClick}
      className="overflow-hidden"
      onClick={handleClick}
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-500 mb-1">{titulo}</p>
            <p className="text-2xl font-bold text-gray-900">{valor}</p>
          </div>
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${color}15`, color }}
          >
            {icono}
          </div>
        </div>
        {detalle && (
          <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            <span>{expanded ? 'Ocultar detalle' : 'Ver detalle'}</span>
          </div>
        )}
      </div>
      {expanded && detalle && (
        <div className="px-5 pb-4 pt-0 border-t border-gray-50 animate-fade-in">
          {detalle}
        </div>
      )}
    </Card>
  )
}
