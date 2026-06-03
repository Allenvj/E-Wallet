import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register, createWallet } from '../api/api'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const navigate = useNavigate()
  const { loginUser } = useAuth()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPass, setShowPass] = useState(false)
  const set = f => e => setForm({ ...form, [f]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 8) { setError('Password must be at least 8 characters'); return }
    if (!/^[0-9]{10}$/.test(form.phone)) { setError('Phone must be 10 digits'); return }
    setLoading(true); setError('')
    try {
      const res = await register(form)
      try { await createWallet(res.data.userId) } catch (_) {}
      loginUser(res.data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.')
    } finally { setLoading(false) }
  }

  const strength = form.password.length === 0 ? 0 : form.password.length < 6 ? 1 : form.password.length < 10 ? 2 : /[A-Z]/.test(form.password) && /[0-9]/.test(form.password) ? 4 : 3
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength]
  const strengthColor = ['', '#EF4444', '#F59E0B', '#3B82F6', '#10B981'][strength]

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.brand}>
          <div style={s.logo}>S</div>
          <span style={s.brandName}>Sterling</span>
        </div>
        <h1 style={s.title}>Create account</h1>
        <p style={s.sub}>Join millions using Sterling E-Wallet</p>

        {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="input-group">
            <label>Full Name</label>
            <div className="input-icon">
              <span className="icon">👤</span>
              <input placeholder="John Doe" value={form.fullName} onChange={set('fullName')} required />
            </div>
          </div>
          <div className="input-group">
            <label>Email Address</label>
            <div className="input-icon">
              <span className="icon">✉</span>
              <input type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
            </div>
          </div>
          <div className="input-group">
            <label>Phone Number</label>
            <div className="input-icon">
              <span className="icon">📱</span>
              <input placeholder="10-digit number" maxLength={10} value={form.phone} onChange={set('phone')} required style={{ fontFamily: 'monospace', letterSpacing: '0.05em' }} />
            </div>
          </div>
          <div className="input-group">
            <label>Password</label>
            <div className="input-icon" style={{ position: 'relative' }}>
              <span className="icon">🔒</span>
              <input type={showPass ? 'text' : 'password'} placeholder="Min 8 characters" value={form.password} onChange={set('password')} required style={{ paddingRight: 44 }} />
              <button type="button" onClick={() => setShowPass(!showPass)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 16 }}>
                {showPass ? '🙈' : '👁'}
              </button>
            </div>
            {form.password && (
              <div>
                <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                  {[1,2,3,4].map(i => (
                    <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: strength >= i ? strengthColor : 'var(--border)', transition: 'background 0.3s' }} />
                  ))}
                </div>
                <span style={{ fontSize: 12, color: strengthColor, fontWeight: 600 }}>Password strength: {strengthLabel}</span>
              </div>
            )}
          </div>

          <div style={s.terms}>
            By creating an account, you agree to our{' '}
            <a href="#" style={s.link}>Terms of Service</a> and{' '}
            <a href="#" style={s.link}>Privacy Policy</a>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ padding: 13, fontSize: 15 }}>
            {loading ? <span className="spin">↻</span> : 'Create Account'}
          </button>
        </form>

        <p style={s.footer}>
          Already have an account?{' '}
          <Link to="/login" style={s.linkBold}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}

const s = {
  page: { minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 420, background: 'var(--bg2)', borderRadius: 24, padding: '40px 36px', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)', animation: 'slideUp 0.3s ease' },
  brand: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 },
  logo: { width: 38, height: 38, background: 'var(--accent)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800, color: '#fff', fontFamily: 'Outfit' },
  brandName: { fontSize: 20, fontWeight: 800, fontFamily: 'Outfit', color: 'var(--text)' },
  title: { fontSize: 26, fontWeight: 800, color: 'var(--text)', marginBottom: 6 },
  sub: { fontSize: 14, color: 'var(--muted)', marginBottom: 24 },
  terms: { fontSize: 12, color: 'var(--muted)', lineHeight: 1.6 },
  link: { color: 'var(--accent)', textDecoration: 'none' },
  footer: { textAlign: 'center', fontSize: 14, color: 'var(--muted)', marginTop: 20 },
  linkBold: { color: 'var(--accent)', textDecoration: 'none', fontWeight: 700 },
}
