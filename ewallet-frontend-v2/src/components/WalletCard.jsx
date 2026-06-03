import { useState } from 'react'

export default function WalletCard({ wallet, loading, userId }) {
  const [showBalance, setShowBalance] = useState(true)

  if (loading) return (
    <div style={s.card}>
      <div style={{ height: 24, width: 140, borderRadius: 6, marginBottom: 12 }} className="shimmer" />
      <div style={{ height: 44, width: 200, borderRadius: 8, marginBottom: 20 }} className="shimmer" />
      <div style={{ height: 16, width: 180, borderRadius: 6 }} className="shimmer" />
    </div>
  )

  return (
    <div style={s.card}>
      {/* Card decoration */}
      <div style={s.circle1} />
      <div style={s.circle2} />

      <div style={s.top}>
        <div>
          <p style={s.label}>Available Balance</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h2 style={s.balance}>
              {showBalance
                ? `₹${Number(wallet?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
                : '₹ ••••••'}
            </h2>
            <button onClick={() => setShowBalance(!showBalance)} style={s.eyeBtn}>
              {showBalance ? '👁' : '🙈'}
            </button>
          </div>
        </div>
        <div style={s.statusBadge}>
          <div style={s.statusDot} />
          <span>{wallet?.status || 'ACTIVE'}</span>
        </div>
      </div>

      <div style={s.divider} />

      <div style={s.bottom}>
        <div style={s.infoItem}>
          <p style={s.infoLabel}>Wallet Number</p>
          <p style={s.infoValue}>{wallet?.walletNumber || '—'}</p>
        </div>
        <div style={s.infoItem}>
          <p style={s.infoLabel}>User ID</p>
          <p style={s.infoValue}>#{userId}</p>
        </div>
        <div style={s.infoItem}>
          <p style={s.infoLabel}>Status</p>
          <p style={{ ...s.infoValue, color: 'var(--green)', fontWeight: 700 }}>{wallet?.status || 'ACTIVE'}</p>
        </div>
      </div>
    </div>
  )
}

const s = {
  card: { background: 'linear-gradient(135deg, #1E40AF 0%, #2563EB 60%, #0EA5E9 100%)', borderRadius: 20, padding: '28px', position: 'relative', overflow: 'hidden', boxShadow: '0 8px 32px rgba(37,99,235,0.25)' },
  circle1: { position: 'absolute', top: -40, right: -40, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' },
  circle2: { position: 'absolute', bottom: -60, right: 60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' },
  top: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, position: 'relative' },
  label: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 8, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em' },
  balance: { fontSize: 40, fontWeight: 800, color: '#fff', fontFamily: 'Outfit', letterSpacing: '-1px' },
  eyeBtn: { background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: 16, backdropFilter: 'blur(10px)' },
  statusBadge: { background: 'rgba(255,255,255,0.15)', borderRadius: 20, padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: '#fff', backdropFilter: 'blur(10px)' },
  statusDot: { width: 7, height: 7, borderRadius: '50%', background: '#4ADE80', boxShadow: '0 0 6px #4ADE80' },
  divider: { height: 1, background: 'rgba(255,255,255,0.15)', marginBottom: 20, position: 'relative' },
  bottom: { display: 'flex', gap: 32, position: 'relative' },
  infoItem: {},
  infoLabel: { fontSize: 10, color: 'rgba(255,255,255,0.6)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.08em' },
  infoValue: { fontSize: 13, fontWeight: 600, color: '#fff', fontFamily: 'monospace', letterSpacing: '0.03em' },
}
