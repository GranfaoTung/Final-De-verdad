import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { ProtectedRoute } from './ProtectedRoute'
import { Login } from '@/pages/Login'

// Dueno pages
import { DuenoDashboard } from '@/pages/dueno/Dashboard'
import { DuenoEmpleados } from '@/pages/dueno/Empleados'
import { DuenoRollos } from '@/pages/dueno/Rollos'
import { DuenoAdelantos } from '@/pages/dueno/Adelantos'
import { DuenoCierre } from '@/pages/dueno/CierreSemana'
import { DuenoReportes } from '@/pages/dueno/Reportes'
import { DuenoConfiguracion } from '@/pages/dueno/Configuracion'

// Capataz pages
import { CapatazDashboard } from '@/pages/capataz/Dashboard'
import { CapatazRollos } from '@/pages/capataz/Rollos'
import { CapatazFinanzas } from '@/pages/capataz/Finanzas'

// Empleado pages
import { EmpleadoDashboard } from '@/pages/empleado/Dashboard'
import { EmpleadoFinanzas } from '@/pages/empleado/Finanzas'
import { EmpleadoCambiarPin } from '@/pages/empleado/CambiarPin'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  // Dueno routes
  {
    path: '/dueno',
    element: (
      <ProtectedRoute roles={['dueno']}>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DuenoDashboard /> },
      { path: 'empleados', element: <DuenoEmpleados /> },
      { path: 'rollos', element: <DuenoRollos /> },
      { path: 'adelantos', element: <DuenoAdelantos /> },
      { path: 'cierre', element: <DuenoCierre /> },
      { path: 'reportes', element: <DuenoReportes /> },
      { path: 'configuracion', element: <DuenoConfiguracion /> },
    ],
  },
  // Capataz routes
  {
    path: '/capataz',
    element: (
      <ProtectedRoute roles={['capataz']}>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <CapatazDashboard /> },
      { path: 'rollos', element: <CapatazRollos /> },
      { path: 'finanzas', element: <CapatazFinanzas /> },
    ],
  },
  // Empleado routes
  {
    path: '/empleado',
    element: (
      <ProtectedRoute roles={['empleado']}>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <EmpleadoDashboard /> },
      { path: 'finanzas', element: <EmpleadoFinanzas /> },
      { path: 'pin', element: <EmpleadoCambiarPin /> },
    ],
  },
])
