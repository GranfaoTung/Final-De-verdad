import { NavLink } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import type { Rol } from '@/types'
import {
  LayoutDashboard,
  Users,
  Package,
  DollarSign,
  FileText,
  Settings,
  CalendarCheck,
  KeyRound,
  LogOut,
  Banknote,
} from 'lucide-react'

interface NavItem {
  to: string
  label: string
  icon: React.ReactNode
}

const navByRole: Record<Rol, NavItem[]> = {
  dueno: [
    { to: '/dueno', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { to: '/dueno/empleados', label: 'Empleados', icon: <Users className="w-5 h-5" /> },
    { to: '/dueno/rollos', label: 'Rollos', icon: <Package className="w-5 h-5" /> },
    { to: '/dueno/adelantos', label: 'Adelantos', icon: <Banknote className="w-5 h-5" /> },
    { to: '/dueno/cierre', label: 'Cierre Semana', icon: <CalendarCheck className="w-5 h-5" /> },
    { to: '/dueno/reportes', label: 'Reportes', icon: <FileText className="w-5 h-5" /> },
    { to: '/dueno/configuracion', label: 'Configuracion', icon: <Settings className="w-5 h-5" /> },
  ],
  capataz: [
    { to: '/capataz', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { to: '/capataz/rollos', label: 'Rollos', icon: <Package className="w-5 h-5" /> },
    { to: '/capataz/finanzas', label: 'Finanzas', icon: <DollarSign className="w-5 h-5" /> },
  ],
  empleado: [
    { to: '/empleado', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { to: '/empleado/finanzas', label: 'Finanzas', icon: <DollarSign className="w-5 h-5" /> },
    { to: '/empleado/pin', label: 'Cambiar PIN', icon: <KeyRound className="w-5 h-5" /> },
  ],
}

export function Sidebar() {
  const { user, logout } = useAuthStore()
  if (!user) return null

  const items = navByRole[user.rol]

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-primary-dark flex flex-col z-40">
      {/* Logo */}
      <div className="p-4 flex items-center justify-center border-b border-white/10">
        <img src="/logo-panal.png" alt="PanAl" className="h-16 w-auto" />
      </div>

      {/* User info */}
      <div className="px-4 py-3 border-b border-white/10">
        <p className="text-white font-semibold text-sm truncate">{user.nombre}</p>
        <p className="text-white/60 text-xs capitalize">{user.rol}</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-3">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === `/${user.rol}`}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white/15 text-accent-light'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {item.icon}
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-all"
        >
          <LogOut className="w-5 h-5" />
          Cerrar Sesion
        </button>
      </div>
    </aside>
  )
}
