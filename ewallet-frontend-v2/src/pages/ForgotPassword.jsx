import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function ForgotPassword() {
  const [step, setStep] = useState(1) // 1=email, 2=otp, 3=new password, 4=done
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [generatedOtp, setGeneratedOtp] = useState('')
  const [passwords, setPasswords] = useState({ password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Step 1 — Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    await new Promise(r => setTimeout(r, 1200))
    const code = Math.floor(100000 + Math.random() * 900000).toString()
    setGeneratedOtp(code)
    setLoading(false)
    setStep(2)
    alert(`Demo OTP: ${code}\n\n(In production this would be sent to your email)`)
  }

  // Step 2 — Verify OTP
  const handleVerifyOtp = (e) => {
    e.preventDefault()
    if (otp !== generatedOtp) { setError('Invalid OTP. Please try again.'); return }
    setError('')
    setStep(3)
  }

  // Step 3 — Reset Password
  const handleReset = async (e) => {
    e.preventDefault()
    if (passwords.password.length < 8) { setError('Password must be at least 8 characters'); return }
    if (passwords.password !== passwords.confirm) { setError('Passwords do not match'); return }
    setLoading(true); setError('')
    await new Promise(r => setTimeout(r, 1000))
    setLoading(false)
    setStep(4)
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <Link to="/login" style={s.back}>← Back to login</Link>

        <div style={s.iconWrap}>
          <span style={{ fontSize: 32 }}>🔐</span>
        </div>

        {/* Steps indicator */}
        <div style={s.steps}>
          {['Email', 'OTP', 'Reset'].map((label, i) => (
            <div key={label} style={s.stepItem}>
              <div style={{ ...s.stepDot, ...(step > i+1 ? s.stepDone : step === i+1 ? s.stepActive : {}) }}>
                {step > i+1 ? '✓' : i+1}
              </div>
              <span style={{ fontSize: 11, color: step === i+1 ? 'var(--accent)' : 'var(--muted2)', fontWeight: 600 }}>{label}</span>
            </div>
          ))}
        </div>

        {/* Step 1 - Email */}
        {step === 1 && (
          <>
            <h1 style={s.title}>Forgot Password?</h1>
            <p style={s.sub}>Enter your registered email and we'll send you a 6-digit OTP.</p>
            {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
            <form onSubmit={handleSendOtp} className="form-stack">
              <div className="input-group">
                <label>Email Address</label>
                <div className="input-icon">
                  <span className="icon">✉</span>
                  <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ padding: 13 }}>
                {loading ? <span className="spin">↻</span> : 'Send OTP'}
              </button>
            </form>
          </>
        )}

        {/* Step 2 - OTP */}
        {step === 2 && (
          <>
            <h1 style={s.title}>Enter OTP</h1>
            <p style={s.sub}>We've sent a 6-digit OTP to <strong>{email}</strong></p>
            {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
            <form onSubmit={handleVerifyOtp} className="form-stack">
              <div className="input-group">
                <label>6-Digit OTP</label>
                <input type="text" placeholder="• • • • • •" maxLength={6} value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                  style={{ fontSize: 28, letterSpacing: '0.5em', textAlign: 'center', fontWeight: 700, padding: '16px' }} required />
              </div>
              <button type="submit" className="btn btn-primary btn-full" style={{ padding: 13 }}>
                Verify OTP
              </button>
              <button type="button" className="btn btn-ghost btn-full"
                onClick={() => { const c = Math.floor(100000 + Math.random() * 900000).toString(); setGeneratedOtp(c); alert(`New OTP: ${c}`) }}>
                Resend OTP
              </button>
            </form>
          </>
        )}

        {/* Step 3 - New Password */}
        {step === 3 && (
          <>
            <h1 style={s.title}>New Password</h1>
            <p style={s.sub}>Create a strong password for your account.</p>
            {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
            <form onSubmit={handleReset} className="form-stack">
              <div className="input-group">
                <label>New Password</label>
                <input type="password" placeholder="Min 8 characters" value={passwords.password}
                  onChange={e => setPasswords({ ...passwords, password: e.target.value })} required />
                {passwords.password && (
                  <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                    {['Weak', 'Fair', 'Good', 'Strong'].map((level, i) => (
                      <div key={level} style={{ flex: 1, height: 4, borderRadius: 2,
                        background: passwords.password.length > (i * 2 + 2) ? ['#EF4444','#F59E0B','#3B82F6','#10B981'][i] : 'var(--border)' }} />
                    ))}
                  </div>
                )}
              </div>
              <div className="input-group">
                <label>Confirm Password</label>
                <input type="password" placeholder="Re-enter password" value={passwords.confirm}
                  onChange={e => setPasswords({ ...passwords, confirm: e.target.value })} required />
                {passwords.confirm && passwords.password !== passwords.confirm && (
                  <span style={{ fontSize: 12, color: 'var(--red)' }}>Passwords do not match</span>
                )}
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ padding: 13 }}>
                {loading ? <span className="spin">↻</span> : 'Reset Password'}
              </button>
            </form>
          </>
        )}

        {/* Step 4 - Done */}
        {step === 4 && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
            <h1 style={{ ...s.title, textAlign: 'center' }}>Password Reset!</h1>
            <p style={{ ...s.sub, textAlign: 'center', marginBottom: 28 }}>Your password has been reset successfully. You can now login with your new password.</p>
            <Link to="/login" className="btn btn-primary btn-full" style={{ padding: 13, textDecoration: 'none', display: 'block', textAlign: 'center' }}>
              Back to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

const s = {
  page: { minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 420, background: 'var(--bg2)', borderRadius: 24, padding: '36px', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)', animation: 'slideUp 0.3s ease' },
  back: { display: 'inline-block', fontSize: 13, color: 'var(--muted)', textDecoration: 'none', fontWeight: 600, marginBottom: 24 },
  iconWrap: { width: 64, height: 64, background: 'var(--accent-lt)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  steps: { display: 'flex', gap: 8, marginBottom: 28, alignItems: 'center', justifyContent: 'center' },
  stepItem: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 },
  stepDot: { width: 30, height: 30, borderRadius: '50%', background: 'var(--bg3)', border: '2px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--muted)' },
  stepActive: { background: 'var(--accent)', borderColor: 'var(--accent)', color: '#fff' },
  stepDone: { background: 'var(--green)', borderColor: 'var(--green)', color: '#fff' },
  title: { fontSize: 24, fontWeight: 800, color: 'var(--text)', marginBottom: 8 },
  sub: { fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, marginBottom: 24 },
}
