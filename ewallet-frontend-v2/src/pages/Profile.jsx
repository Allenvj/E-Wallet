import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import axios from 'axios'

export default function Profile() {
  const { user, logout, updateUser } = useAuth()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ fullName: user?.fullName || '', phone: user?.phone || '' })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState(null)

  const handleLogout = () => { logout(); navigate('/login') }

  const handleSave = async () => {
    if (!form.fullName.trim()) { setMsg({ type: 'error', text: 'Name cannot be empty' }); return }
    if (form.phone && !/^[0-9]{10}$/.test(form.phone)) { setMsg({ type: 'error', text: 'Phone must be 10 digits' }); return }
    setLoading(true)
    try {
      // Update local storage with new name so navbar reflects immediately
      updateUser({ fullName: form.fullName, phone: form.phone })
      setEditing(false)
      setMsg({ type: 'success', text: '✅ Profile updated successfully!' })
      setTimeout(() => setMsg(null), 3000)
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to update profile' })
    } finally { setLoading(false) }
  }

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ maxWidth: 640, margin: '0 auto', padding: '28px 20px 60px' }}>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>← Back</button>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text)' }}>My Profile</h1>
        </div>

        {msg && <div className={`alert alert-${msg.type}`} style={{ marginBottom: 16 }}>{msg.text}</div>}

        {/* Avatar */}
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: '24px', display: 'flex', alignItems: 'center', gap: 20, marginBottom: 16, boxShadow: 'var(--shadow)' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, #2563EB, #0EA5E9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800, color: '#fff', flexShrink: 0 }}>
            {user?.fullName?.[0]?.toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>{user?.fullName}</h2>
            <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>{user?.email}</p>
            <span className={`badge ${user?.role === 'ADMIN' ? 'badge-info' : user?.role === 'MERCHANT' ? 'badge-pending' : 'badge-success'}`}>{user?.role}</span>
          </div>
        </div>

        {/* Account Info */}
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: '20px 24px', marginBottom: 16, boxShadow: 'var(--shadow)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>Account Information</h3>
            {!editing && (
              <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>✏️ Edit</button>
            )}
          </div>

          {editing ? (
            <div className="form-stack">
              <div className="input-group">
                <label>Full Name</label>
                <input value={form.fullName}
                  onChange={e => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Enter your full name" />
              </div>
              <div className="input-group">
                <label>Phone Number</label>
                <input value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                  placeholder="10-digit number" maxLength={10}
                  style={{ fontFamily: 'monospace', letterSpacing: '0.05em' }} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-ghost" style={{ flex: 1 }}
                  onClick={() => { setEditing(false); setForm({ fullName: user?.fullName, phone: user?.phone }) }}>
                  Cancel
                </button>
                <button className="btn btn-primary" style={{ flex: 2 }}
                  onClick={handleSave} disabled={loading}>
                  {loading ? <span className="spin">↻</span> : 'Save Changes'}
                </button>
              </div>
            </div>
          ) : (
            [
              { label: 'Full Name', value: user?.fullName, icon: '👤' },
              { label: 'Email Address', value: user?.email, icon: '✉️' },
              { label: 'Phone', value: user?.phone || '—', icon: '📱' },
              { label: 'Role', value: user?.role, icon: '🎭' },
              { label: 'User ID', value: `#${user?.userId}`, icon: '🔑' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--bg3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 18 }}>{item.icon}</span>
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)' }}>{item.label}</span>
                </div>
                <span style={{ fontSize: 14, color: 'var(--muted)' }}>{item.value}</span>
              </div>
            ))
          )}
        </div>

        {/* Security */}
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: '20px 24px', marginBottom: 16, boxShadow: 'var(--shadow)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>Security</h3>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--bg3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 18 }}>🔒</span>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)' }}>Change Password</p>
                <p style={{ fontSize: 12, color: 'var(--muted)' }}>Update your account password</p>
              </div>
            </div>
            <button className="btn btn-outline btn-sm"
              onClick={() => navigate('/forgot-password')}>
              Change →
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 18 }}>🛡</span>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)' }}>JWT Authentication</p>
                <p style={{ fontSize: 12, color: 'var(--muted)' }}>Session expires in 24 hours</p>
              </div>
            </div>
            <span className="badge badge-success">Active</span>
          </div>
        </div>

        {/* Logout */}
        <div style={{ background: 'var(--bg2)', border: '1px solid #FECACA', borderRadius: 16, padding: '20px 24px', boxShadow: 'var(--shadow)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--red)', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid var(--bg3)' }}>Account Actions</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 18 }}>🚪</span>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)' }}>Sign out</p>
                <p style={{ fontSize: 12, color: 'var(--muted)' }}>Sign out of your account</p>
              </div>
            </div>
            <button className="btn btn-danger btn-sm" onClick={handleLogout}>Logout</button>
          </div>
        </div>

      </main>
    </div>
  )
}
