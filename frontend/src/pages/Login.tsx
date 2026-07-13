import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonInput from '../components/NeonInput'
import NeonButton from '../components/NeonButton'
import { authAPI } from '../services/api'

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await authAPI.login(form)
      const { token, refreshToken, nickname, name } = res.data
      localStorage.setItem('token', token)
      if (refreshToken) localStorage.setItem('refreshToken', refreshToken)
      localStorage.setItem('user', JSON.stringify({ nickname, name }))
      navigate('/')
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Erro ao fazer login. Verifique suas credenciais.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-neon to-neon2 flex items-center justify-center font-title font-bold text-2xl text-bg shadow-neon">
            BA
          </div>
          <h2 className="font-title text-2xl text-neon tracking-wider">
            ENTRAR
          </h2>
          <p className="text-muted font-body mt-1">
            Acesse sua conta no Bilhar Arena
          </p>
        </div>

        {/* Form */}
        <GlassCard>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm font-body">
                {error}
              </div>
            )}

            <NeonInput
              label="Email"
              name="email"
              placeholder="Seu email"
              value={form.email}
              onChange={handleChange}
              required
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              }
            />

            <NeonInput
              label="Senha"
              name="password"
              type="password"
              placeholder="Sua senha"
              value={form.password}
              onChange={handleChange}
              required
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              }
            />

            <NeonButton
              type="submit"
              variant="neon"
              block
              size="lg"
              loading={loading}
            >
              Entrar
            </NeonButton>
          </form>
        </GlassCard>

        {/* Footer */}
        <p className="text-center text-sm text-muted font-body">
          Não tem uma conta?{' '}
          <Link to="/register" className="text-neon2 hover:underline font-semibold">
            Cadastre-se
          </Link>
        </p>
      </div>
    </div>
  )
}
