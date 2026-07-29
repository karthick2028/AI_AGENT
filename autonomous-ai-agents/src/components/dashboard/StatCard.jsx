export default function StatCard({ icon: Icon, label, value, change, color = 'indigo' }) {
  const colors = {
    indigo: 'text-indigo-400 bg-indigo-500/10',
    cyan: 'text-cyan-400 bg-cyan-500/10',
    green: 'text-green-400 bg-green-500/10',
    purple: 'text-purple-400 bg-purple-500/10',
  }
  return (
    <div
      className="rounded-xl p-5 flex items-center gap-4"
      style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
    >
      <div className={`p-3 rounded-lg ${colors[color]}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{label}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
        {change && <p className="text-xs text-green-400 mt-0.5">{change}</p>}
      </div>
    </div>
  )
}
