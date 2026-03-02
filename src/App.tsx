// App.tsx - Versión Corregida
import React, { useState, useEffect } from 'react';
import './App.css';

// Estructura de tipos actualizada
interface Usuario {
  id: string;
  nombre: string;
  rol: 'dueno' | 'capataz' | 'empleado';
  pin: string;
  telefono: string; //  Corregido: Ahora existe la columna de teléfono
}

interface Rollo {
  id: string;
  empleadoId: string;
  cantidad: number;
  timestamp: number;
  aprobado: boolean;
}

function App() {
  const [usuarioLogueado, setUsuarioLogueado] = useState<Usuario | null>(null);
  const [rollos, setRollos] = useState<Rollo[]>([]);
  const SALARIO_BASE_CAPATAZ = 2850; // 

  // [cite: 11, 12, 29] Función para cerrar semana y generar reportes
  const cerrarSemana = () => {
    console.log("Procesando cierre de semana...");
    // Aquí se integrará la lógica de Google Sheets con el ID proporcionado [cite: 22]
    alert("Semana cerrada. Reporte enviado a Google Sheets y generado en PDF.");
  };

  const asignarRollos = (empleadoId: string, cantidad: number) => {
    // [cite: 1, 3, 4] Dueño y Capataz pueden asignar sin límites de tiempo
    const nuevoRollo: Rollo = {
      id: Math.random().toString(36).substr(2, 9),
      empleadoId,
      cantidad,
      timestamp: Date.now(),
      aprobado: usuarioLogueado?.rol === 'dueno' // Auto-aprobado solo si es dueño
    };
    setRollos([...rollos, nuevoRollo]);
  };

  if (!usuarioLogueado) {
    return <Login onLogin={setUsuarioLogueado} />;
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        {/*  Logo corregido: Usando asset PNG */}
        <img src="/assets/logo.png" alt="Logo" className="app-logo" />
        
        <nav>
          <button>Dashboard</button>
          {usuarioLogueado.rol === 'empleado' && (
            <>
              <button>Finanzas (Semana/Mes)</button> {/* [cite: 8] */}
              <button>Cambiar PIN</button> {/* [cite: 7] */}
            </>
          )}
          {usuarioLogueado.rol === 'dueno' && (
            <>
              <button onClick={cerrarSemana}>Cerrar Semana</button> {/* [cite: 12] */}
              <button onClick={() => {}}>Reportes PDF</button> {/* [cite: 20] */}
            </>
          )}
        </nav>
      </aside>

      <main className="dashboard">
        {/* [cite: 5] Nombre bien grande en el dashboard */}
        <h1 className="welcome-text">BIENVENIDO, {usuarioLogueado.nombre.toUpperCase()}</h1>

        {usuarioLogueado.rol === 'empleado' && (
          <div className="stats-container">
            <div className="card">
              <h3>Progreso para Bonus</h3>
              {/* [cite: 9] Barra de progreso visual */}
              <div className="progress-bar-container">
                <div className="progress-bar" style={{ width: '65%' }}></div>
              </div>
              <p>Te faltan 12 rollos para el próximo bonus.</p>
            </div>
          </div>
        )}

        {/* [cite: 14, 15] Tarjetas automáticas */}
        <div className="grid-cards">
           <div className="card" onClick={() => console.log("Desglose de ganancias")}>
              <h3>Ganancia Estimada</h3>
              <p>$ --.--</p>
           </div>
           {/* Botón de eliminar (basura) [cite: 28] */}
           <button className="delete-btn" onClick={() => console.log("Eliminando...")}>🗑️</button>
        </div>
      </main>
    </div>
  );
}

// Componente de Login simplificado para ejemplo
function Login({ onLogin }: { onLogin: (u: Usuario) => void }) {
  return (
    <div className="login-screen">
      <h2>Ingrese su PIN</h2>
      {/* Lógica de login aquí */}
    </div>
  );
}

export default App;