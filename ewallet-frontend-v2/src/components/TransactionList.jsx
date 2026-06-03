import { useState } from 'react'

const FILTERS = ['All', 'Sent', 'Received', 'Recharge', 'Merchant']

export default function TransactionList({ transactions, loading, userId }) {
  const [filter, setFilter] = useState('All')

  const filtered = transactions.filter(tx => {
    if (filter === 'All') return true
    if (filter === 'Sent') return tx.senderUserId === userId && tx.type === 'TRANSFER'
    if (filter === 'Received') return tx.receiverUserId === userId && tx.type === 'TRANSFER'
    if (filter === 'Recharge') return tx.description?.includes('Mobile Recharge')
    if (filter === 'Merchant') return tx.type === 'MERCHANT_PAYMENT'
    return true
  })

  if (loading) return (
    <div>
      {[1,2,3].map(i => (
        <div key={i} style={{ display: 'flex', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, flexShrink: 0 }} className="shimmer" />
          <div style={{ flex: 1 }}>
            <div style={{ height: 14, width: 160, borderRadius: 4, marginBottom: 8 }} className="shimmer" />
            <div style={{ height: 12, width: 100, borderRadius: 4 }} className="shimmer" />
          </div>
          <div style={{ height: 18, width: 80, borderRadius: 4 }} className="shimmer" />
        </div>
      ))}
    </div>
  )

  return (
    <div>
      {/* Filter Pills */}
      {transactions.length > 0 && (
        <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: `1px solid ${filter === f ? 'var(--accent)' : 'var(--border)'}`, background: filter === f ? 'var(--accent-lt)' : 'var(--bg3)', color: filter === f ? 'var(--accent)' : 'var(--muted)', fontFamily: 'Plus Jakarta Sans' }}>
              {f}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px 20px', color: 'var(--muted)' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)', marginBottom: 4 }}>No transactions found</p>
          <p style={{ fontSize: 12 }}>Try a different filter</p>
        </div>
      ) : (
        filtered.map(tx => <TxRow key={tx.id} tx={tx} userId={userId} />)
      )}
    </div>
  )
}

function TxRow({ tx, userId }) {
  const isSender = tx.senderUserId === userId
  const isRecharge = tx.description?.includes('Mobile Recharge')
  const isMerchant = tx.type === 'MERCHANT_PAYMENT'

  const icon = isRecharge ? '📱' : isMerchant ? '🏪' : isSender ? '↑' : '↓'
  const iconBg = isRecharge ? '#FFF7ED' : isMerchant ? '#FFFBEB' : isSender ? '#FEF2F2' : '#ECFDF5'
  const iconColor = isRecharge ? '#EA580C' : isMerchant ? '#D97706' : isSender ? '#DC2626' : '#059669'
  const amountColor = isSender || isMerchant || isRecharge ? 'var(--red)' : 'var(--green)'
  const amountPrefix = isSender || isMerchant || isRecharge ? '−' : '+'

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ width: 42, height: 42, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: iconBg, color: iconColor, fontSize: 16, fontWeight: 700, flexShrink: 0 }}>
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {tx.description || tx.type?.replace(/_/g, ' ')}
        </p>
        <p style={{ fontSize: 12, color: 'var(--muted)' }}>
          {tx.type === 'TRANSFER' ? (isSender ? `To User #${tx.receiverUserId}` : `From User #${tx.senderUserId}`) : `Merchant #${tx.receiverUserId}`}
          <span style={{ margin: '0 5px', opacity: 0.5 }}>·</span>
          {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'}
        </p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
        <p style={{ fontSize: 15, fontWeight: 700, fontFamily: 'Outfit', color: amountColor }}>
          {amountPrefix}₹{Number(tx.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </p>
        <span className={`badge ${tx.status === 'SUCCESS' ? 'badge-success' : tx.status === 'FAILED' ? 'badge-failed' : 'badge-pending'}`}>{tx.status}</span>
      </div>
    </div>
  )
}
