import { useAuth } from '../context/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => { logout(); navigate('/login') }
  const isActive = (path) => location.pathname === path

  return (
    <nav style={s.nav}>
      <div style={s.inner}>
        <div style={s.left}>
          <div style={s.logo} onClick={() => navigate('/dashboard')}>
            <div style={s.logoIcon}>S</div>
            <span style={s.logoText}>Sterling</span>
          </div>
          <div style={s.navLinks}>
            <button onClick={() => navigate('/dashboard')} style={{ ...s.navLink, ...(isActive('/dashboard') ? s.navLinkActive : {}) }}>
              Home
            </button>
            <button onClick={() => navigate('/profile')} style={{ ...s.navLink, ...(isActive('/profile') ? s.navLinkActive : {}) }}>
              Profile
            </button>
            {user?.role === 'ADMIN' && (
              <button onClick={() => navigate('/admin')} style={{ ...s.navLink, ...(isActive('/admin') ? s.navLinkActive : {}), color: 'var(--purple)' }}>
                🛡 Admin
              </button>
            )}
          </div>
        </div>

        <div style={s.right}>
          <div style={s.userPill}>
            <div style={s.avatar}>{user?.fullName?.[0]?.toUpperCase()}</div>
            <div style={s.userInfo}>
              <span style={s.userName}>{user?.fullName?.split(' ')[0]}</span>
              <span style={s.userRole}>{user?.role}</span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  )
}

const s = {
  nav: { background: 'var(--bg2)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 50, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' },
  inner: { maxWidth: 1100, margin: '0 auto', padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  left: { display: 'flex', alignItems: 'center', gap: 32 },
  logo: { display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' },
  logoIcon: { width: 34, height: 34, background: 'var(--accent)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 800, color: '#fff', fontFamily: 'Outfit' },
  logoText: { fontSize: 18, fontWeight: 800, fontFamily: 'Outfit', color: 'var(--text)' },
  navLinks: { display: 'flex', gap: 4 },
  navLink: { background: 'none', border: 'none', padding: '6px 14px', borderRadius: 8, fontSize: 14, fontWeight: 600, color: 'var(--muted)', cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'Plus Jakarta Sans' },
  navLinkActive: { background: 'var(--accent-lt)', color: 'var(--accent)' },
  right: { display: 'flex', alignItems: 'center', gap: 12 },
  userPill: { display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 40, padding: '6px 14px 6px 6px' },
  avatar: { width: 30, height: 30, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff' },
  userInfo: { display: 'flex', flexDirection: 'column' },
  userName: { fontSize: 13, fontWeight: 700, color: 'var(--text)', lineHeight: 1.2 },
  userRole: { fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', lineHeight: 1.2 },
}
