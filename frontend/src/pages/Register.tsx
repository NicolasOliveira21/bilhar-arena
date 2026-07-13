import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import GlassCard from '../components/GlassCard'
import NeonInput from '../components/NeonInput'
import NeonButton from '../components/NeonButton'
import { authAPI } from '../services/api'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    nickname: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('As senhas não conferem.')
      return
    }
    if (form.password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres.')
      return
    }

    setLoading(true)
    try {
      const res = await authAPI.register({
        name: form.name,
        email: form.email,
        password: form.password,
        nickname: form.nickname,
      })
      const { token, refreshToken, nickname, name } = res.data
      localStorage.setItem('token', token)
      if (refreshToken) localStorage.setItem('refreshToken', refreshToken)
      localStorage.setItem('user', JSON.stringify({ nickname, name }))
      navigate('/')
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Erro ao cadastrar. Tente novamente.'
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
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-neon2 to-neon3 flex items-center justify-center font-title font-bold text-2xl text-bg shadow-neon2">
            BA
          </div>
          <h2 className="font-title text-2xl text-neon2 tracking-wider">
            CADASTRO
          </h2>
          <p className="text-muted font-body mt-1">
            Crie sua conta no Bilhar Arena
          </p>
        </div>

        {/* Form */}
        <GlassCard>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm font-body">
                {error}
              </div>
            )}

            <NeonInput
              label="Nome *"
              name="name"
              placeholder="Seu nome completo"
              value={form.name}
              onChange={handleChange}
              required
            />
            <NeonInput
              label="Email *"
              name="email"
              type="email"
              placeholder="seu@email.com"
              value={form.email}
              onChange={handleChange}
              required
            />
            <NeonInput
              label="Apelido (nickname)"
              name="nickname"
              placeholder="Como aparecerá no ranking"
              value={form.nickname}
              onChange={handleChange}
            />
            <NeonInput
              label="Senha *"
              name="password"
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={form.password}
              onChange={handleChange}
              required
            />
            <NeonInput
              label="Confirmar Senha *"
              name="confirmPassword"
              type="password"
              placeholder="Repita a senha"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />

            <NeonButton
              type="submit"
              variant="neon2"
              block
              size="lg"
              loading={loading}
            >
              Criar Conta
            </NeonButton>
          </form>
        </GlassCard>

        {/* Footer */}
        <p className="text-center text-sm text-muted font-body">
          Já tem conta?{' '}
          <Link to="/login" className="text-neon hover:underline font-semibold">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  )
}
