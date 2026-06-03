export default function ReceiptModal({ receipt, onClose }) {
  if (!receipt) return null

  const icons = {
    'ADD_MONEY': '💰', 'TRANSFER': '↗', 'MERCHANT_PAYMENT': '🏪',
    'RECHARGE': '📱', 'SEND': '↗'
  }

  const handlePrint = () => window.print()

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 400 }}>
        <button className="modal-close" onClick={onClose}>✕</button>

        {/* Success Icon */}
        <div style={{ textAlign: 'center', padding: '8px 0 24px' }}>
          <div style={{ width: 64, height: 64, background: 'var(--green-lt)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 16px' }}>
            ✓
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>Payment Successful!</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>Transaction completed</p>
        </div>

        {/* Amount */}
        <div style={{ background: 'var(--bg3)', borderRadius: 14, padding: '20px', textAlign: 'center', marginBottom: 20 }}>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 6 }}>Amount</p>
          <p style={{ fontSize: 40, fontWeight: 800, fontFamily: 'Outfit', color: 'var(--green)' }}>
            ₹{Number(receipt.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
        </div>

        {/* Receipt Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0, marginBottom: 20 }}>
          {[
            { label: 'Transaction ID', value: receipt.referenceId || receipt.transactionId || `TXN${Date.now()}` },
            { label: 'Type', value: receipt.type || 'TRANSFER' },
            { label: 'To', value: receipt.to || '—' },
            { label: 'Date & Time', value: new Date().toLocaleString('en-IN') },
            { label: 'Status', value: '✅ SUCCESS', color: 'var(--green)' },
            { label: 'Note', value: receipt.note || '—' },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--bg3)' }}>
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>{item.label}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: item.color || 'var(--text)', fontFamily: item.label === 'Transaction ID' ? 'monospace' : 'inherit', textAlign: 'right', maxWidth: '55%' }}>{item.value}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={handlePrint}>🖨 Print</button>
          <button className="btn btn-primary" style={{ flex: 2 }} onClick={onClose}>Done ✓</button>
        </div>
      </div>
    </div>
  )
}
