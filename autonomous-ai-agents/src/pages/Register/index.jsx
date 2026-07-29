import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await register(form.fullName, form.email, form.password)
      toast.success('Account created! Please sign in.')
      navigate('/login')
    } catch (err) {
      toast.error(err?.message || err?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0F172A' }}>
      <div className="w-full max-w-md p-8 rounded-2xl" style={{ background: '#1E293B', border: '1px solid #334155' }}>
        <h1 className="text-2xl font-bold mb-1" style={{ color: '#F1F5F9' }}>Create account</h1>
        <p className="text-sm mb-6" style={{ color: '#64748B' }}>Autonomous AI Agents &amp; Productivity</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: '#94A3B8' }}>Full Name</label>
            <input
              type="text" required
              value={form.fullName}
              onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: '#0F172A', border: '1px solid #334155', color: '#F1F5F9' }}
            />
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: '#94A3B8' }}>Email</label>
            <input
              type="email" required
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: '#0F172A', border: '1px solid #334155', color: '#F1F5F9' }}
            />
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: '#94A3B8' }}>Password <span style={{ color: '#475569' }}>(min 8 chars)</span></label>
            <input
              type="password" required minLength={8}
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: '#0F172A', border: '1px solid #334155', color: '#F1F5F9' }}
            />
          </div>
          <button
            type="submit" disabled={loading}
            className="w-full py-2.5 rounded-xl text-sm font-semibold transition-opacity"
            style={{ background: '#3B82F6', color: '#fff', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="text-xs text-center mt-4" style={{ color: '#64748B' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#3B82F6' }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
