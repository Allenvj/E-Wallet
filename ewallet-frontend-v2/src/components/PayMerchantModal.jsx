import { useState } from 'react'
import { merchantPayment } from '../api/api'

export default function PayMerchantModal({ userId, onClose, onSuccess }) {
  const [form, setForm] = useState({ merchantId: '', merchantName: '', amount: '', description: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const set = f => e => setForm({ ...form, [f]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.amount || Number(form.amount) < 1) return setError('Enter valid amount')
    setLoading(true); setError('')
    try {
      await merchantPayment({ userId, merchantId: Number(form.merchantId), amount: Number(form.amount), merchantName: form.merchantName, description: form.description })
      onSuccess(`₹${Number(form.amount).toLocaleString()} paid to ${form.merchantName}!`)
    } catch (err) { setError(err.response?.data?.message || 'Payment failed. Check balance.') }
    finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>✕</button>
        <p className="modal-title">Pay Merchant</p>
        <p className="modal-sub">Make a payment to any merchant</p>
        <form onSubmit={handleSubmit} className="form-stack">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label>Merchant ID</label>
              <input type="number" placeholder="e.g. 4" value={form.merchantId} onChange={set('merchantId')} required />
            </div>
            <div className="input-group">
              <label>Merchant Name</label>
              <input placeholder="e.g. Starbucks" value={form.merchantName} onChange={set('merchantName')} required />
            </div>
          </div>
          <div className="input-group">
            <label>Amount (₹)</label>
            <input type="number" placeholder="0.00" min="1" value={form.amount} onChange={set('amount')} required
              style={{ fontSize: 24, fontFamily: 'Outfit', fontWeight: 800, padding: '14px' }} />
          </div>
          <div className="input-group">
            <label>Description (optional)</label>
            <input placeholder="What's this for?" value={form.description} onChange={set('description')} />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2, background: '#D97706', boxShadow: '0 2px 8px rgba(217,119,6,0.3)' }} disabled={loading}>
              {loading ? <span className="spin">↻</span> : 'Pay Now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
