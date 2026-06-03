import { useState } from 'react'
import { mobileRecharge } from '../api/api'

const OPERATORS = ['Jio', 'Airtel', 'Vi (Vodafone-Idea)', 'BSNL']
const PLANS = {
  'Jio':    [{ amount: 149, data: '1GB/day', validity: '28 days' }, { amount: 239, data: '1.5GB/day', validity: '28 days' }, { amount: 299, data: '2GB/day', validity: '28 days' }, { amount: 666, data: '2GB/day', validity: '84 days' }],
  'Airtel': [{ amount: 155, data: '1GB/day', validity: '28 days' }, { amount: 265, data: '1.5GB/day', validity: '28 days' }, { amount: 319, data: '2GB/day', validity: '28 days' }, { amount: 719, data: '2GB/day', validity: '84 days' }],
  'Vi (Vodafone-Idea)': [{ amount: 155, data: '1GB/day', validity: '28 days' }, { amount: 269, data: '1.5GB/day', validity: '28 days' }, { amount: 299, data: '2GB/day', validity: '28 days' }],
  'BSNL':   [{ amount: 107, data: '1GB/day', validity: '28 days' }, { amount: 187, data: '2GB/day', validity: '28 days' }, { amount: 397, data: '3GB/day', validity: '28 days' }],
}

export default function MobileRechargeModal({ userId, onClose, onSuccess }) {
  const [mobile, setMobile] = useState('')
  const [operator, setOperator] = useState('')
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!/^[0-9]{10}$/.test(mobile)) return setError('Enter valid 10-digit number')
    if (!operator) return setError('Select operator')
    if (!plan) return setError('Select a plan')
    setLoading(true); setError('')
    try {
      await mobileRecharge({ userId, mobile, operator, amount: plan.amount, plan: `${plan.data} · ${plan.validity}` })
      onSuccess(`₹${plan.amount} recharge for ${mobile} (${operator}) done!`)
    } catch (err) { setError(err.response?.data?.message || 'Recharge failed. Check your balance.') }
    finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 480 }}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <p className="modal-title">Mobile Recharge</p>
        <p className="modal-sub">Prepaid recharge for any network</p>
        <form onSubmit={handleSubmit} className="form-stack">
          <div className="input-group">
            <label>Mobile Number</label>
            <div className="input-icon">
              <span className="icon">📱</span>
              <input type="tel" placeholder="10-digit number" maxLength={10} value={mobile} onChange={e => setMobile(e.target.value)} required style={{ fontFamily: 'monospace', letterSpacing: '0.08em', fontSize: 18 }} />
            </div>
          </div>
          <div className="input-group">
            <label>Select Operator</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 8 }}>
              {OPERATORS.map(op => (
                <button key={op} type="button" className={`btn btn-sm ${operator === op ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => { setOperator(op); setPlan(null) }}>
                  {op}
                </button>
              ))}
            </div>
          </div>
          {operator && (
            <div className="input-group">
              <label>Select Plan</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {PLANS[operator].map((p, i) => (
                  <button key={i} type="button" onClick={() => setPlan(p)}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: plan === p ? 'var(--accent-lt)' : 'var(--bg3)', border: `1.5px solid ${plan === p ? 'var(--accent)' : 'var(--border)'}`, borderRadius: 10, padding: '12px 16px', cursor: 'pointer', width: '100%', transition: 'all 0.15s' }}>
                    <div style={{ textAlign: 'left' }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>{p.data} · Unlimited calls + SMS</p>
                      <p style={{ fontSize: 11, color: 'var(--muted)' }}>Validity: {p.validity}</p>
                    </div>
                    <span style={{ fontSize: 20, fontWeight: 800, fontFamily: 'Outfit', color: plan === p ? 'var(--accent)' : 'var(--text)' }}>₹{p.amount}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {error && <div className="alert alert-error">{error}</div>}
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2, background: '#EA580C', boxShadow: '0 2px 8px rgba(234,88,12,0.3)' }} disabled={loading || !plan}>
              {loading ? <span className="spin">↻</span> : `Recharge ₹${plan?.amount || ''}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
