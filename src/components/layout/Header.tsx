import { useAuthStore } from '@/store/authStore'
import { Bell } from 'lucide-react'

export function Header() {
  const user = useAuthStore((s) => s.user)
  if (!user) return null

  const now = new Date()
  const greeting =
    now.getHours() < 12 ? 'Buenos dias' : now.getHours() < 18 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 ml-64">
      <div>
        <h1 className="text-lg font-semibold text-gray-900">
          {greeting}, <span className="text-primary">{user.nombre}</span>
        </h1>
        <p className="text-xs text-gray-500">
          {now.toLocaleDateString('es-AR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
          <Bell className="w-5 h-5 text-gray-500" />
        </button>
        <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm">
          {user.nombre.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  )
}
