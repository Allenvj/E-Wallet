import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../api/api'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { loginUser } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await login(form)
      loginUser(res.data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password')
    } finally { setLoading(false) }
  }

  return (
    <div style={s.page}>
      <div style={s.left}>
        <div style={s.leftInner}>
          <div style={s.brand}>
            <div style={s.logo}>S</div>
            <span style={s.brandName}>Sterling</span>
          </div>
          <h2 style={s.tagline}>Your money,<br/>your control.</h2>
          <p style={s.tagSub}>Send, receive and manage money instantly with Sterling E-Wallet.</p>
          <div style={s.features}>
            {['🔒 Bank-grade security', '⚡ Instant transfers', '💳 Pay anywhere', '📱 Mobile recharge'].map(f => (
              <div key={f} style={s.feature}>{f}</div>
            ))}
          </div>
        </div>
      </div>

      <div style={s.right}>
        <div style={s.formCard}>
          <h1 style={s.title}>Welcome back</h1>
          <p style={s.sub}>Sign in to your Sterling account</p>

          {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="input-group">
              <label>Email address</label>
              <div className="input-icon">
                <span className="icon">✉</span>
                <input type="email" placeholder="you@example.com"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
            </div>

            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label>Password</label>
                <Link to="/forgot-password" style={s.forgotLink}>Forgot password?</Link>
              </div>
              <div className="input-icon" style={{ position: 'relative' }}>
                <span className="icon">🔒</span>
                <input type={showPassword ? 'text' : 'password'} placeholder="Enter your password"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required
                  style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 16 }}>
                  {showPassword ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ padding: '13px', fontSize: 15 }}>
              {loading ? <span className="spin">↻</span> : 'Sign In'}
            </button>
          </form>

          <div style={s.dividerRow}><span style={s.dividerLine}/><span style={s.dividerText}>Demo Accounts</span><span style={s.dividerLine}/></div>

          <div style={s.demoGrid}>
            {[
              { email: 'simran@sterling.com', label: 'User Account', color: 'var(--accent)' },
              { email: 'admin@sterling.com',  label: 'Admin Account', color: 'var(--purple)' },
            ].map(d => (
              <button key={d.email} className="btn btn-ghost" style={{ flexDirection: 'column', gap: 2, padding: '10px' }}
                onClick={() => setForm({ email: d.email, password: d.email.includes('admin') ? 'Admin@123' : 'Password@123' })}>
                <span style={{ fontSize: 11, fontWeight: 700, color: d.color, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{d.label}</span>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>{d.email}</span>
              </button>
            ))}
          </div>

          <p style={s.footer}>
            Don't have an account?{' '}
            <Link to="/register" style={s.link}>Create account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

const s = {
  page: { display: 'flex', minHeight: '100vh', background: 'var(--bg)' },
  left: { flex: 1, background: 'linear-gradient(135deg, #1E40AF 0%, #2563EB 50%, #0EA5E9 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 48, '@media(max-width:768px)': { display: 'none' } },
  leftInner: { maxWidth: 400, color: '#fff' },
  brand: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 48 },
  logo: { width: 44, height: 44, background: 'rgba(255,255,255,0.2)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800, color: '#fff', fontFamily: 'Outfit, sans-serif', backdropFilter: 'blur(10px)' },
  brandName: { fontSize: 24, fontWeight: 800, fontFamily: 'Outfit, sans-serif', color: '#fff' },
  tagline: { fontSize: 42, fontWeight: 800, fontFamily: 'Outfit, sans-serif', lineHeight: 1.1, marginBottom: 16, color: '#fff' },
  tagSub: { fontSize: 16, opacity: 0.85, lineHeight: 1.6, marginBottom: 40, color: '#fff' },
  features: { display: 'flex', flexDirection: 'column', gap: 12 },
  feature: { background: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: '12px 16px', fontSize: 14, fontWeight: 500, color: '#fff', backdropFilter: 'blur(10px)' },
  right: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32 },
  formCard: { width: '100%', maxWidth: 420, background: 'var(--bg2)', borderRadius: 24, padding: '40px 36px', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)', animation: 'slideUp 0.3s ease' },
  title: { fontSize: 28, fontWeight: 800, color: 'var(--text)', marginBottom: 6 },
  sub: { fontSize: 14, color: 'var(--muted)', marginBottom: 28 },
  forgotLink: { fontSize: 12, color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 },
  dividerRow: { display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0 16px' },
  dividerLine: { flex: 1, height: 1, background: 'var(--border)' },
  dividerText: { fontSize: 12, color: 'var(--muted)', fontWeight: 600, whiteSpace: 'nowrap' },
  demoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 24 },
  footer: { textAlign: 'center', fontSize: 14, color: 'var(--muted)' },
  link: { color: 'var(--accent)', textDecoration: 'none', fontWeight: 700 },
}
