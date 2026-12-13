
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import api from '../api'

const schema = z.object({
  name: z.string().trim().min(3, 'Name must contain at least 3 characters'),
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(6, 'Password must contain at least 6 characters'),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
})

function Register() {
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPasswords, setShowPasswords] = useState(false)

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

    api.post('/auth/register', {
      name: data.name,
      email: data.email,
      password: data.password
    })
      .then(() => navigate('/login', { state: { message: 'Your account is ready. Please log in.' } }))
      .catch(error => {
        setMessage(error.response?.data?.message || 'Registration failed')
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
          Create Account
        </h2>

        <p className="mb-8 text-center text-slate-500">
          Join Eventora today
        </p>

        <label htmlFor="register-name" className="mb-2 block text-sm font-semibold text-slate-700">Full Name</label>
        <input
          id="register-name"
          autoComplete="name"
          {...register('name')}
          className="mb-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-purple-600 focus:ring-4 focus:ring-purple-100"
          placeholder="Enter your name"
        />
        {errors.name && <p className="mb-4 mt-1 text-sm text-red-600">{errors.name.message}</p>}

        <label htmlFor="register-email" className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
        <input
          id="register-email"
          type="email"
          autoComplete="email"
          {...register('email')}
          className="mb-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-purple-600 focus:ring-4 focus:ring-purple-100"
          placeholder="Enter your email"
        />
        {errors.email && <p className="mb-4 mt-1 text-sm text-red-600">{errors.email.message}</p>}

        <label htmlFor="register-password" className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
        <div className="relative">
          <input
            id="register-password"
            type={showPasswords ? 'text' : 'password'}
            autoComplete="new-password"
            {...register('password')}
            className="mb-1 w-full rounded-xl border border-slate-300 px-4 py-3 pr-20 outline-none transition focus:border-purple-600 focus:ring-4 focus:ring-purple-100"
            placeholder="At least 6 characters"
          />
          <button type="button" onClick={() => setShowPasswords(show => !show)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-sm font-semibold text-purple-700 hover:bg-purple-50">
            {showPasswords ? 'Hide' : 'Show'}
          </button>
        </div>
        {errors.password && <p className="mb-4 mt-1 text-sm text-red-600">{errors.password.message}</p>}

        <label htmlFor="register-confirm-password" className="mb-2 block text-sm font-semibold text-slate-700">Confirm Password</label>
        <input
          id="register-confirm-password"
          type={showPasswords ? 'text' : 'password'}
          autoComplete="new-password"
          {...register('confirmPassword')}
          className="mb-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-purple-600 focus:ring-4 focus:ring-purple-100"
          placeholder="Confirm password"
        />
        {errors.confirmPassword && <p className="mb-4 mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>}

        {message && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{message}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-xl bg-purple-700 py-3 font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? 'Registering...' : 'Register'}
        </button>

        <p className="mt-7 text-center text-slate-600">
          Already registered? <Link to="/login" className="font-semibold text-purple-700 underline-offset-4 hover:underline">Log in</Link>
        </p>
      </form>
    </div>
  )
}

export default Register
