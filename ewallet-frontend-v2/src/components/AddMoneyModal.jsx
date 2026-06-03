import { useState } from 'react'
import { razorpayCreateOrder, razorpayVerify } from '../api/api'

const QUICK = [500, 1000, 2000, 5000]

export default function AddMoneyModal({ userId, userEmail, userName, onClose, onSuccess }) {
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadScript = () => new Promise(res => {
    if (document.getElementById('rzp-script')) { res(true); return }
    const s = document.createElement('script')
    s.id = 'rzp-script'; s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload = () => res(true); s.onerror = () => res(false)
    document.body.appendChild(s)
  })

  const handlePay = async (e) => {
    e.preventDefault()
    if (!amount || Number(amount) < 1) return setError('Enter a valid amount')
    setLoading(true); setError('')
    try {
      const loaded = await loadScript()
      if (!loaded) throw new Error('Failed to load Razorpay')
      const { data } = await razorpayCreateOrder({ userId, amount: Number(amount) })
      const rzp = new window.Razorpay({
        key: data.keyId, amount: Number(amount) * 100, currency: 'INR',
        name: 'Sterling E-Wallet', description: 'Add Money to Wallet',
        order_id: data.orderId,
        prefill: { name: userName, email: userEmail },
        theme: { color: '#2563EB' },
        modal: { ondismiss: () => setLoading(false) },
        handler: async (response) => {
          try {
            await razorpayVerify({ userId, amount: Number(amount), razorpayOrderId: response.razorpay_order_id, razorpayPaymentId: response.razorpay_payment_id, razorpaySignature: response.razorpay_signature })
            onSuccess(`₹${Number(amount).toLocaleString('en-IN')} added successfully!`)
          } catch { setError('Payment verification failed'); setLoading(false) }
        }
      })
      rzp.on('payment.failed', r => { setError(`Payment failed: ${r.error.description}`); setLoading(false) })
      rzp.open(); setLoading(false)
    } catch (err) { setError(err.message || 'Something went wrong'); setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>✕</button>
        <p className="modal-title">Add Money</p>
        <p className="modal-sub">Instantly add money via UPI, Card or Net Banking</p>
        <form onSubmit={handlePay} className="form-stack">
          <div className="input-group">
            <label>Quick select</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
              {QUICK.map(a => (
                <button key={a} type="button" className={`btn btn-sm ${Number(amount) === a ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setAmount(String(a))}>₹{a.toLocaleString()}</button>
              ))}
            </div>
          </div>
          <div className="input-group">
            <label>Or enter amount (₹)</label>
            <input type="number" min="1" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)}
              style={{ fontSize: 26, fontFamily: 'Outfit', fontWeight: 800, padding: '14px' }} />
          </div>
          <div style={{ background: 'var(--accent-lt)', border: '1px solid #BFDBFE', borderRadius: 10, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--accent)' }}>
            <span>🔒</span><span>Secured by <strong>Razorpay</strong></span>
            <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--muted)' }}>UPI · Card · NetBanking</span>
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
              {loading ? <span className="spin">↻</span> : `Pay ₹${amount || 0} →`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
