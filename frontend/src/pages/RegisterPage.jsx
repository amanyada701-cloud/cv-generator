import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    try {
      const response = await api.post('/auth/register', { name, email, password })
      login(response.user, response.access_token)
      navigate('/dashboard')
    } catch (err) {
      setError(err?.message || 'Unable to register')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/50 backdrop-blur-lg">
        <h1 className="mb-4 text-3xl font-semibold text-white">Create your account</h1>
        {error && <div className="mb-4 rounded-xl bg-red-500/10 px-4 py-3 text-red-200">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm text-slate-300">Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full p-3" type="text" placeholder="Your Name" />
          </label>
          <label className="block">
            <span className="text-sm text-slate-300">Email</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full p-3" type="email" placeholder="you@example.com" />
          </label>
          <label className="block">
            <span className="text-sm text-slate-300">Password</span>
            <input value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full p-3" type="password" placeholder="••••••••" />
          </label>
          <button className="w-full rounded-2xl bg-sky-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-sky-400" type="submit">
            Register
          </button>
        </form>
        <p className="mt-6 text-center text-slate-500">
          Already have an account? <Link className="text-sky-400 hover:underline" to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
