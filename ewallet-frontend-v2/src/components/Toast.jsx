export default function Toast({ msg, type = 'success' }) {
  const icon = type === 'success' ? '✓' : '✕'
  return (
    <div className={`toast ${type}`}>
      <span style={{ fontSize: 16, fontWeight: 700 }}>{icon}</span>
      <span>{msg}</span>
    </div>
  )
}
