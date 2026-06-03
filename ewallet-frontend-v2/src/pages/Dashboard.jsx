import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getWallet, getHistory } from '../api/api'
import Navbar from '../components/Navbar'
import WalletCard from '../components/WalletCard'
import TransactionList from '../components/TransactionList'
import Toast from '../components/Toast'
import ReceiptModal from '../components/ReceiptModal'
import AddMoneyModal from '../components/AddMoneyModal'
import SendMoneyModal from '../components/SendMoneyModal'
import MobileRechargeModal from '../components/MobileRechargeModal'
import PayMerchantModal from '../components/PayMerchantModal'

const ACTIONS = [
  { id: 'add',      icon: '＋', label: 'Add Money',       sub: 'Via Razorpay',    color: '#2563EB', bg: '#EFF6FF' },
  { id: 'send',     icon: '↑',  label: 'Send Money',      sub: 'By phone number', color: '#059669', bg: '#ECFDF5' },
  { id: 'pay',      icon: '🏪', label: 'Pay Merchant',    sub: 'Quick payment',   color: '#D97706', bg: '#FFFBEB' },
  { id: 'recharge', icon: '📱', label: 'Mobile Recharge', sub: 'Prepaid top-up',  color: '#EA580C', bg: '#FFF7ED' },
  { id: 'history',  icon: '📋', label: 'All History',     sub: 'View all txns',   color: '#0891B2', bg: '#ECFEFF' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [wallet, setWallet] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState(null)
  const [receipt, setReceipt] = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 4000)
  }

  const fetchData = useCallback(async () => {
    try {
      const [w, t] = await Promise.all([getWallet(user.userId), getHistory(user.userId)])
      setWallet(w.data); setTransactions(t.data)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [user.userId])

  useEffect(() => { fetchData() }, [fetchData])

  const handleSuccess = (msg, receiptData = null) => {
    setModal(null)
    showToast(msg)
    fetchData()
    if (receiptData) setReceipt(receiptData)
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const totalSent = transactions.filter(t => t.senderUserId === user.userId && t.status === 'SUCCESS').reduce((s,t) => s + Number(t.amount), 0)
  const totalReceived = transactions.filter(t => t.receiverUserId === user.userId && t.status === 'SUCCESS').reduce((s,t) => s + Number(t.amount), 0)

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Navbar />
      <main style={s.main}>

        <div style={s.greeting}>
          <div>
            <h1 style={s.greetTitle}>{greeting}, {user.fullName?.split(' ')[0]}! 👋</h1>
            <p style={s.greetSub}>Here's your financial overview for today</p>
          </div>
          {user.role === 'ADMIN' && (
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/admin')}>🛡 Admin Panel</button>
          )}
        </div>

        <WalletCard wallet={wallet} loading={loading} userId={user.userId} />

        {/* Quick Actions */}
        <div>
          <h2 style={s.sectionTitle}>Quick Actions</h2>
          <div style={s.actionsGrid}>
            {ACTIONS.map(a => (
              <button key={a.id} onClick={() => setModal(a.id)} style={s.actionBtn}>
                <div style={{ ...s.actionIcon, background: a.bg, color: a.color }}>{a.icon}</div>
                <div style={{ textAlign: 'center' }}>
                  <p style={s.actionLabel}>{a.label}</p>
                  <p style={s.actionSub}>{a.sub}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div style={s.statsRow}>
          {[
            { label: 'Total Sent', value: `₹${totalSent.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, color: 'var(--red)', icon: '↑' },
            { label: 'Total Received', value: `₹${totalReceived.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, color: 'var(--green)', icon: '↓' },
            { label: 'Transactions', value: transactions.length, color: 'var(--accent)', icon: '📊' },
          ].map(stat => (
            <div key={stat.label} style={s.statCard}>
              <div style={{ ...s.statIcon, color: stat.color }}>{stat.icon}</div>
              <div>
                <p style={s.statLabel}>{stat.label}</p>
                <p style={{ ...s.statValue, color: stat.color }}>{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Transactions */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={s.sectionTitle}>Recent Transactions</h2>
            {transactions.length > 5 && (
              <button className="btn btn-ghost btn-sm" onClick={() => setModal('history')}>View all</button>
            )}
          </div>
          <div style={s.txCard}>
            <TransactionList transactions={transactions.slice(0, 5)} loading={loading} userId={user.userId} />
          </div>
        </div>

      </main>

      {modal === 'add'      && <AddMoneyModal userId={user.userId} userEmail={user.email} userName={user.fullName} onClose={() => setModal(null)} onSuccess={handleSuccess} />}
      {modal === 'send'     && <SendMoneyModal userId={user.userId} onClose={() => setModal(null)} onSuccess={handleSuccess} />}
      {modal === 'pay'      && <PayMerchantModal userId={user.userId} onClose={() => setModal(null)} onSuccess={handleSuccess} />}
      {modal === 'recharge' && <MobileRechargeModal userId={user.userId} onClose={() => setModal(null)} onSuccess={handleSuccess} />}
      {modal === 'history'  && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal" style={{ maxWidth: 620, maxHeight: '85vh', overflowY: 'auto' }}>
            <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            <p className="modal-title">All Transactions</p>
            <p className="modal-sub">{transactions.length} total transactions</p>
            <TransactionList transactions={transactions} loading={loading} userId={user.userId} />
          </div>
        </div>
      )}

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
      {toast && <Toast msg={toast.msg} type={toast.type} />}
    </div>
  )
}

const s = {
  main: { maxWidth: 760, margin: '0 auto', padding: '28px 20px 60px', display: 'flex', flexDirection: 'column', gap: 24 },
  greeting: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' },
  greetTitle: { fontSize: 26, fontWeight: 800, marginBottom: 4, color: 'var(--text)' },
  greetSub: { fontSize: 14, color: 'var(--muted)' },
  sectionTitle: { fontSize: 17, fontWeight: 700, color: 'var(--text)', marginBottom: 0 },
  actionsGrid: { display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 10, marginTop: 12 },
  actionBtn: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '16px 8px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, cursor: 'pointer', transition: 'all 0.15s', boxShadow: 'var(--shadow)' },
  actionIcon: { width: 44, height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700 },
  actionLabel: { fontSize: 12, fontWeight: 600, color: 'var(--text2)', marginBottom: 2 },
  actionSub: { fontSize: 10, color: 'var(--muted)' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 },
  statCard: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: '16px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: 'var(--shadow)' },
  statIcon: { fontSize: 20, width: 40, height: 40, background: 'var(--bg3)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  statLabel: { fontSize: 12, color: 'var(--muted)', marginBottom: 4, fontWeight: 500 },
  statValue: { fontSize: 17, fontWeight: 800, fontFamily: 'Outfit' },
  txCard: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: '4px 20px', boxShadow: 'var(--shadow)' },
}
