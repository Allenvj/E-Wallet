import { useState } from 'react'
import { transferByPhone } from '../api/api'

export default function SendMoneyModal({ userId, onClose, onSuccess }) {
  const [phone, setPhone] = useState('')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState(1) // 1=enter details, 2=confirm

  const handleNext = (e) => {
    e.preventDefault()
    if (!/^[0-9]{10}$/.test(phone)) { setError('Enter a valid 10-digit phone number'); return }
    if (!amount || Number(amount) < 1) { setError('Enter a valid amount'); return }
    if (Number(amount) > 100000) { setError('Maximum transfer limit is ₹1,00,000'); return }
    setError('')
    setStep(2)
  }

  const handleSubmit = async () => {
    setLoading(true); setError('')
    try {
      const res = await transferByPhone({
        senderUserId: userId,
        receiverPhone: phone,
        amount: Number(amount),
        description: note || 'Money Transfer',
      })
      if (res.data.error) {
        setError(res.data.error)
        setStep(1)
      } else {
        onSuccess(`₹${Number(amount).toLocaleString('en-IN')} sent to ${res.data.receiverName || phone}!`)
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Transfer failed. Please try again.'
      setError(msg)
      setStep(1)
    } finally {
      setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>✕</button>
        <p className="modal-title">Send Money</p>
        <p className="modal-sub">Transfer instantly using mobile number</p>

        {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

        {step === 1 && (
          <form onSubmit={handleNext} className="form-stack">
            <div className="input-group">
              <label>Recipient Mobile Number</label>
              <div className="input-icon">
                <span className="icon">📱</span>
                <input type="tel" placeholder="Enter 10-digit number" maxLength={10}
                  value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                  required style={{ fontFamily: 'monospace', letterSpacing: '0.08em', fontSize: 18 }} autoFocus />
              </div>
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                Demo numbers: 9876543211 (Preetinder) · 9876543212 (Allen)
              </span>
            </div>

            <div className="input-group">
              <label>Amount (₹)</label>
              <input type="number" placeholder="0.00" min="1" max="100000"
                value={amount} onChange={e => setAmount(e.target.value)} required
                style={{ fontSize: 28, fontFamily: 'Outfit', fontWeight: 800, padding: '14px' }} />
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>Max transfer: ₹1,00,000</span>
            </div>

            <div className="input-group">
              <label>Add a note (optional)</label>
              <div className="input-icon">
                <span className="icon">📝</span>
                <input placeholder="Rent, Lunch, Petrol..." value={note} onChange={e => setNote(e.target.value)} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-green" style={{ flex: 2 }}>Continue →</button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="form-stack">
            {/* Confirmation screen */}
            <div style={{ background: 'var(--bg3)', borderRadius: 14, padding: '20px', textAlign: 'center' }}>
              <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>You are sending</p>
              <p style={{ fontSize: 40, fontWeight: 800, fontFamily: 'Outfit', color: 'var(--green)', marginBottom: 8 }}>
                ₹{Number(amount).toLocaleString('en-IN')}
              </p>
              <p style={{ fontSize: 14, color: 'var(--text2)' }}>To <strong>{phone}</strong></p>
              {note && <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>Note: {note}</p>}
            </div>

            <div style={{ background: 'var(--accent-lt)', border: '1px solid #BFDBFE', borderRadius: 10, padding: '12px 16px', fontSize: 13, color: 'var(--accent)' }}>
              ⚡ Instant transfer · No charges
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setStep(1)}>← Back</button>
              <button type="button" className="btn btn-green" style={{ flex: 2 }} onClick={handleSubmit} disabled={loading}>
                {loading ? <span className="spin">↻</span> : 'Confirm & Send ✓'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
