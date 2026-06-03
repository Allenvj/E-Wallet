import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { adminGetAllUsers, adminGetUserStats, adminGetAllWallets, adminGetWalletStats, adminGetAllTransactions, adminGetTransactionStats, adminDisableUser, adminEnableUser } from '../api/api'
import Navbar from '../components/Navbar'
import Toast from '../components/Toast'

export default function AdminDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('overview')
  const [data, setData] = useState({ users: [], wallets: [], transactions: [], userStats: null, walletStats: null, txStats: null })
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [search, setSearch] = useState('')
  const [txFilter, setTxFilter] = useState('ALL')

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000) }

  const fetchData = async () => {
    if (user?.role !== 'ADMIN') { navigate('/dashboard'); return }
    setLoading(true)
    try {
      const [u, us, w, ws, t, ts] = await Promise.all([
        adminGetAllUsers(), adminGetUserStats(),
        adminGetAllWallets(), adminGetWalletStats(),
        adminGetAllTransactions(), adminGetTransactionStats()
      ])
      setData({ users: u.data, wallets: w.data, transactions: t.data, userStats: us.data, walletStats: ws.data, txStats: ts.data })
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [])

  const handleToggleUser = async (u) => {
    try {
      const isCurrentlyEnabled = u.enabled !== false
      if (isCurrentlyEnabled) {
        await adminDisableUser(u.id)
        showToast(`${u.fullName} has been disabled`)
        // Update local state immediately without waiting for API
        setData(d => ({
          ...d,
          users: d.users.map(usr => usr.id === u.id ? { ...usr, enabled: false } : usr)
        }))
      } else {
        await adminEnableUser(u.id)
        showToast(`${u.fullName} has been enabled`)
        // Update local state immediately without waiting for API
        setData(d => ({
          ...d,
          users: d.users.map(usr => usr.id === u.id ? { ...usr, enabled: true } : usr)
        }))
      }
    } catch (err) {
      console.error('Toggle error:', err)
      showToast('Action failed. Please try again.', 'error')
    }
  }

  const filteredUsers = data.users.filter(u =>
    u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  const filteredTx = data.transactions.filter(tx =>
    txFilter === 'ALL' ? true : tx.status === txFilter
  )

  const STATS = data.userStats ? [
    { label: 'Total Users', value: data.userStats.totalUsers, icon: '👥', color: 'var(--accent)', border: '#2563EB' },
    { label: 'Active Users', value: data.userStats.activeUsers ?? data.userStats.totalUsers, icon: '✅', color: 'var(--green)', border: '#059669' },
    { label: 'Merchants', value: data.userStats.merchants, icon: '🏪', color: '#D97706', border: '#D97706' },
    { label: 'Admins', value: data.userStats.admins ?? 1, icon: '🛡', color: 'var(--purple)', border: '#7C3AED' },
    { label: 'Total Wallets', value: data.walletStats?.totalWallets, icon: '💳', color: 'var(--accent)', border: '#2563EB' },
    { label: 'Active Wallets', value: data.walletStats?.activeWallets, icon: '✅', color: 'var(--green)', border: '#059669' },
    { label: 'Money in System', value: `₹${Number(data.walletStats?.totalBalance || 0).toLocaleString('en-IN')}`, icon: '💰', color: 'var(--purple)', border: '#7C3AED' },
    { label: 'Total Transactions', value: data.txStats?.totalTransactions, icon: '📊', color: 'var(--accent)', border: '#2563EB' },
    { label: 'Successful', value: data.txStats?.successful, icon: '✅', color: 'var(--green)', border: '#059669' },
    { label: 'Failed', value: data.txStats?.failed, icon: '❌', color: 'var(--red)', border: '#DC2626' },
    { label: 'Total Volume', value: `₹${Number(data.txStats?.totalVolume || 0).toLocaleString('en-IN')}`, icon: '📈', color: '#0891B2', border: '#0891B2' },
    { label: 'Success Rate', value: data.txStats?.totalTransactions ? `${Math.round((data.txStats.successful / data.txStats.totalTransactions) * 100)}%` : '—', icon: '🎯', color: 'var(--green)', border: '#059669' },
  ] : []

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 20px 60px' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>Admin Dashboard</h1>
            <p style={{ fontSize: 14, color: 'var(--muted)' }}>Complete system monitoring & management</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-ghost btn-sm" onClick={fetchData}>↻ Refresh</button>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>← User View</button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)' }}>
          {['overview', 'users', 'wallets', 'transactions'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ padding: '10px 20px', background: 'none', border: 'none', color: tab === t ? 'var(--accent)' : 'var(--muted)', cursor: 'pointer', fontSize: 14, fontWeight: 600, borderBottom: `2px solid ${tab === t ? 'var(--accent)' : 'transparent'}`, marginBottom: -1, fontFamily: 'Plus Jakarta Sans', transition: 'all 0.15s' }}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>Loading system data...</div>
        ) : (
          <>
            {/* Overview */}
            {tab === 'overview' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: 14 }}>
                {STATS.map(stat => (
                  <div key={stat.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: '18px', boxShadow: 'var(--shadow)', borderTop: `3px solid ${stat.border}` }}>
                    <div style={{ width: 40, height: 40, background: 'var(--bg3)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, marginBottom: 12 }}>{stat.icon}</div>
                    <p style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{stat.label}</p>
                    <p style={{ fontSize: 22, fontWeight: 800, color: stat.color, fontFamily: 'Outfit' }}>{stat.value ?? '—'}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Users */}
            {tab === 'users' && (
              <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)', gap: 12 }}>
                  <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>All Users ({data.users.length})</h2>
                  <input placeholder="🔍 Search by name or email..." value={search} onChange={e => setSearch(e.target.value)}
                    style={{ padding: '8px 14px', fontSize: 13, border: '1px solid var(--border)', borderRadius: 8, outline: 'none', width: 260 }} />
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>{['ID','Name','Email','Phone','Role','Status','Action'].map(h => (
                        <th key={h} style={{ padding: '10px 16px', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'left', background: 'var(--bg3)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                      ))}</tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u, i) => (
                        <tr key={u.id} style={{ background: i % 2 === 0 ? 'var(--bg2)' : 'var(--bg)' }}>
                          <td style={s.td}>#{u.id}</td>
                          <td style={{ ...s.td, fontWeight: 600 }}>{u.fullName}</td>
                          <td style={s.td}>{u.email}</td>
                          <td style={{ ...s.td, fontFamily: 'monospace' }}>{u.phone || '—'}</td>
                          <td style={s.td}>
                            <span className={`badge ${u.role === 'ADMIN' ? 'badge-info' : u.role === 'MERCHANT' ? 'badge-pending' : 'badge-success'}`}>{u.role}</span>
                          </td>
                          <td style={s.td}>
                            <span className={`badge ${u.enabled === false ? 'badge-failed' : 'badge-success'}`}>
                              {u.enabled === false ? '🔴 Disabled' : '🟢 Active'}
                            </span>
                          </td>
                          <td style={s.td}>
                            {u.role !== 'ADMIN' && (
                              <button
                                className={`btn btn-sm ${u.enabled === false ? 'btn-green' : 'btn-danger'}`}
                                style={{ minWidth: 90 }}
                                onClick={() => handleToggleUser(u)}>
                                {u.enabled === false ? '✅ Enable' : '🚫 Disable'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Wallets */}
            {tab === 'wallets' && (
              <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                  <h2 style={{ fontSize: 16, fontWeight: 700 }}>All Wallets ({data.wallets.length})</h2>
                  <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--green)' }}>Total: ₹{Number(data.walletStats?.totalBalance || 0).toLocaleString('en-IN')}</span>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>{['User ID','Wallet Number','Balance','Status'].map(h => (
                      <th key={h} style={{ padding: '10px 16px', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'left', background: 'var(--bg3)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody>
                    {data.wallets.map((w, i) => (
                      <tr key={w.id} style={{ background: i % 2 === 0 ? 'var(--bg2)' : 'var(--bg)' }}>
                        <td style={s.td}>#{w.userId}</td>
                        <td style={{ ...s.td, fontFamily: 'monospace', fontSize: 12 }}>{w.walletNumber}</td>
                        <td style={{ ...s.td, fontWeight: 700, color: 'var(--green)' }}>₹{Number(w.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                        <td style={s.td}><span className={`badge ${w.status === 'ACTIVE' ? 'badge-success' : 'badge-failed'}`}>{w.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Transactions */}
            {tab === 'transactions' && (
              <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)', flexWrap: 'wrap', gap: 12 }}>
                  <h2 style={{ fontSize: 16, fontWeight: 700 }}>All Transactions ({filteredTx.length})</h2>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {['ALL', 'SUCCESS', 'FAILED', 'PENDING'].map(f => (
                      <button key={f} onClick={() => setTxFilter(f)}
                        style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: `1px solid ${txFilter === f ? 'var(--accent)' : 'var(--border)'}`, background: txFilter === f ? 'var(--accent-lt)' : 'var(--bg3)', color: txFilter === f ? 'var(--accent)' : 'var(--muted)', fontFamily: 'Plus Jakarta Sans' }}>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>{['Ref ID','From','To','Amount','Type','Status','Date'].map(h => (
                        <th key={h} style={{ padding: '10px 16px', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'left', background: 'var(--bg3)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                      ))}</tr>
                    </thead>
                    <tbody>
                      {filteredTx.map((t, i) => (
                        <tr key={t.id} style={{ background: i % 2 === 0 ? 'var(--bg2)' : 'var(--bg)' }}>
                          <td style={{ ...s.td, fontFamily: 'monospace', fontSize: 11 }}>{t.referenceId || `#${t.id}`}</td>
                          <td style={s.td}>#{t.senderUserId}</td>
                          <td style={s.td}>#{t.receiverUserId}</td>
                          <td style={{ ...s.td, fontWeight: 700 }}>₹{Number(t.amount).toLocaleString('en-IN')}</td>
                          <td style={s.td}><span style={{ fontSize: 11, color: 'var(--muted)' }}>{t.type}</span></td>
                          <td style={s.td}><span className={`badge ${t.status === 'SUCCESS' ? 'badge-success' : t.status === 'FAILED' ? 'badge-failed' : 'badge-pending'}`}>{t.status}</span></td>
                          <td style={s.td}>{t.createdAt ? new Date(t.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
      {toast && <Toast msg={toast.msg} type={toast.type} />}
    </div>
  )
}

const s = {
  td: { padding: '12px 16px', fontSize: 13, color: 'var(--text)', borderBottom: '1px solid var(--bg3)' }
}
