
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import api from '../api'
import { useAuth } from '../AuthContext'

const schema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters')
})

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [message, setMessage] = useState('')
  const [successMessage] = useState(location.state?.message || '')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(schema)
  })

  const onSubmit = (data) => {
    setLoading(true)
    setMessage('')

    api.post('/auth/login', data)
      .then(response => {
        login(response.data.token, response.data.user)
        navigate(response.data.user.role === 'admin' ? '/admin' : '/')
      })
      .catch(error => {
        setMessage(error.response?.data?.message || 'Login failed')
      })
      .finally(() => setLoading(false))
  }

  return (
    <div className="auth-page flex min-h-[65vh] items-center justify-center p-6">
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="auth-panel w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-purple-950/10 sm:p-10">

        <h2 className="mb-2 text-center text-3xl font-bold tracking-tight text-slate-900">
          Welcome Back
        </h2>

        <p className="mb-8 text-center text-slate-500">
          Login to your Eventora account
        </p>

        {successMessage && <p role="status" className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{successMessage}</p>}

        <label htmlFor="login-email" className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'login-email-error' : undefined}
          {...register('email', { onChange: () => setMessage('') })}
          className="mb-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-purple-600 focus:ring-4 focus:ring-purple-100"
          placeholder="Enter email"
        />
        {errors.email && <p id="login-email-error" className="mb-4 mt-1 text-sm text-red-600">{errors.email.message}</p>}

        <label htmlFor="login-password" className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'login-password-error' : undefined}
            {...register('password', { onChange: () => setMessage('') })}
            className="mb-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-20 text-slate-900 outline-none transition focus:border-purple-600 focus:ring-4 focus:ring-purple-100"
            placeholder="Enter password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(visible => !visible)}
            aria-pressed={showPassword}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-sm font-semibold text-purple-700 hover:bg-purple-50"
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
        {errors.password && <p id="login-password-error" className="mb-4 mt-1 text-sm text-red-600">{errors.password.message}</p>}

        {message && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{message}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-xl bg-purple-700 py-3 font-semibold text-white transition hover:bg-purple-800 focus:outline-none focus:ring-4 focus:ring-purple-200 disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <p className="mt-7 text-center text-slate-600">
          New user? <Link to="/register" className="font-semibold text-purple-700 underline-offset-4 hover:underline">Register</Link>
        </p>
      </form>
    </div>
  )
}

export default Login
