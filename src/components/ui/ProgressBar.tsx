import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number
  max?: number
  label?: string
  sublabel?: string
  color?: 'primary' | 'accent' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

export function ProgressBar({
  value,
  max = 100,
  label,
  sublabel,
  color = 'accent',
  size = 'md',
}: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div className="w-full">
      {(label || sublabel) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
          {sublabel && <span className="text-xs text-gray-500">{sublabel}</span>}
        </div>
      )}
      <div
        className={cn('w-full bg-gray-200 rounded-full overflow-hidden', {
          'h-2': size === 'sm',
          'h-3': size === 'md',
          'h-4': size === 'lg',
        })}
      >
        <div
          className={cn('h-full rounded-full transition-all duration-500 ease-out', {
            'bg-primary': color === 'primary',
            'bg-accent': color === 'accent',
            'bg-success': color === 'success',
            'bg-warning': color === 'warning',
            'bg-danger': color === 'danger',
          })}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
