import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { Delete } from 'lucide-react'

export function Login() {
  const [pin, setPin] = useState('')
  const { login, loading, error } = useAuthStore()
  const navigate = useNavigate()

  const handleDigit = (digit: string) => {
    if (pin.length < 4) setPin((p) => p + digit)
  }

  const handleDelete = () => {
    setPin((p) => p.slice(0, -1))
  }

  const handleSubmit = async () => {
    if (pin.length !== 4) return
    const success = await login(pin)
    if (success) {
      const user = useAuthStore.getState().user
      if (user) navigate(`/${user.rol}`, { replace: true })
    }
    setPin('')
  }

  return (
    <div className="min-h-screen bg-primary-dark flex items-center justify-center p-4">
      <div className="w-full max-w-sm animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <img
            src="/logo-panal.png"
            alt="PanAl Software Solutions"
            className="h-28 w-auto mx-auto mb-4"
          />
          <h1 className="text-2xl font-bold text-white">PanAl</h1>
          <p className="text-white/60 text-sm">Software Solutions</p>
        </div>

        {/* PIN Display */}
        <div className="bg-white/10 rounded-2xl p-6 backdrop-blur-sm mb-6">
          <p className="text-white/60 text-sm text-center mb-4">Ingresa tu PIN</p>
          <div className="flex justify-center gap-3 mb-6">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center text-2xl font-bold transition-all duration-200 ${
                  pin.length > i
                    ? 'border-accent bg-accent/20 text-accent'
                    : 'border-white/20 text-transparent'
                }`}
              >
                {pin.length > i ? '*' : ''}
              </div>
            ))}
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center mb-4">{error}</p>
          )}

          {/* Numpad */}
          <div className="grid grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                onClick={() => handleDigit(d)}
                className="h-14 rounded-xl bg-white/10 text-white text-xl font-semibold hover:bg-white/20 active:bg-white/30 transition-colors"
              >
                {d}
              </button>
            ))}
            <button
              onClick={handleDelete}
              className="h-14 rounded-xl bg-white/5 text-white/60 hover:bg-white/10 transition-colors flex items-center justify-center"
            >
              <Delete className="w-6 h-6" />
            </button>
            <button
              onClick={() => handleDigit('0')}
              className="h-14 rounded-xl bg-white/10 text-white text-xl font-semibold hover:bg-white/20 active:bg-white/30 transition-colors"
            >
              0
            </button>
            <Button
              onClick={handleSubmit}
              disabled={pin.length !== 4 || loading}
              variant="secondary"
              className="h-14 rounded-xl text-base"
            >
              {loading ? '...' : 'OK'}
            </Button>
          </div>
        </div>

        <p className="text-white/40 text-xs text-center">
          PIN por defecto del administrador: 1234
        </p>
      </div>
    </div>
  )
}
