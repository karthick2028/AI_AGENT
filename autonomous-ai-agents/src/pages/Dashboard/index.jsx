import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  CheckSquare, Clock, Users, TrendingUp,
  AlertCircle, Bell, Calendar, Loader2,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import StatCard    from '../../components/common/StatCard'
import Card        from '../../components/ui/Card'
import PageHeader  from '../../components/common/PageHeader'
import api         from '../../services/api'

// ── helpers ───────────────────────────────────────────────────────────────────

const PRIORITY_COLOR = { high: '#F87171', medium: '#FACC15', low: '#4ADE80' }
const NOTIF_COLOR    = { overdue: '#F87171', due_soon: '#FACC15', meeting_soon: '#3B82F6', completed: '#4ADE80' }

const tooltipStyle = {
  background: 'rgba(3,7,18,0.95)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 10,
  backdropFilter: 'blur(12px)',
  fontSize: 12,
  color: '#F1F5F9',
}

function fmtDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function fmtTime(iso) {
  if (!iso) return ''
  const diff = Math.round((Date.now() - new Date(iso)) / 60000)
  if (diff < 1)  return 'just now'
  if (diff < 60) return `${diff}m ago`
  if (diff < 1440) return `${Math.round(diff / 60)}h ago`
  return fmtDate(iso)
}

// ── sub-components ────────────────────────────────────────────────────────────

function ScoreRing({ score, color, grade }) {
  const r   = 44
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={110} height={110} viewBox="0 0 110 110">
        <circle cx={55} cy={55} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={10} />
        <circle
          cx={55} cy={55} r={r} fill="none"
          stroke={color} strokeWidth={10}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 55 55)"
          style={{ transition: 'stroke-dasharray 0.8s ease' }}
        />
        <text x={55} y={50} textAnchor="middle" fill="#F1F5F9" fontSize={22} fontWeight={700}>{score}</text>
        <text x={55} y={66} textAnchor="middle" fill="#64748B" fontSize={10}>/100</text>
      </svg>
      <span className="text-xs font-semibold" style={{ color }}>{grade}</span>
    </div>
  )
}

function BreakdownBar({ label, points, weight }) {
  const pct = Math.abs(points) / Math.abs(weight) * 100
  const positive = points >= 0
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-20 shrink-0 capitalize" style={{ color: '#64748B' }}>{label}</span>
      <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            background: positive ? '#4ADE80' : '#F87171',
            transition: 'width 0.6s ease',
          }}
        />
      </div>
      <span className="w-10 text-right" style={{ color: positive ? '#4ADE80' : '#F87171' }}>
        {points > 0 ? '+' : ''}{points}
      </span>
    </div>
  )
}

// ── page ──────────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    api.get('/api/v1/dashboard')
      .then(setData)
      .catch((e) => setError(e?.detail || e?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={28} className="animate-spin" style={{ color: '#3B82F6' }} />
    </div>
  )

  if (error) return (
    <div className="flex items-center gap-2 p-4 rounded-xl" style={{ background: 'rgba(248,113,113,0.1)', color: '#F87171' }}>
      <AlertCircle size={16} /> {error}
    </div>
  )

  const { productivity, summary, completed_tasks, pending_tasks, upcoming_meetings, notifications } = data

  const stats = [
    {
      icon: TrendingUp, label: 'Productivity Score',
      value: `${productivity.score}%`, color: 'cyan',
      change: productivity.grade,
    },
    {
      icon: CheckSquare, label: 'Completed Tasks',
      value: summary.completed, color: 'green',
      change: `${summary.total} total`,
    },
    {
      icon: Clock, label: 'Pending Tasks',
      value: summary.pending + summary.in_progress, color: 'blue',
      change: summary.overdue > 0 ? `${summary.overdue} overdue` : 'None overdue',
    },
    {
      icon: Users, label: 'Upcoming Meetings',
      value: upcoming_meetings.length, color: 'purple',
      change: 'Next 7 days',
    },
  ]

  // Build a simple 7-day sparkline from completed_tasks
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i))
    const label = d.toLocaleDateString(undefined, { weekday: 'short' })
    const count = completed_tasks.filter(t => {
      const td = new Date(t.completedAt); return td.toDateString() === d.toDateString()
    }).length
    return { day: label, completed: count }
  })

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader title="Dashboard" subtitle={`Welcome back, ${data.user} — ${data.date}`} />

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Row 2: productivity detail + sparkline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">

        {/* Productivity score card */}
        <Card variant="elevated">
          <h3 className="text-sm font-semibold mb-4" style={{ color: '#F1F5F9' }}>Productivity Score</h3>
          <div className="flex items-center gap-6">
            <ScoreRing score={productivity.score} color={productivity.color} grade={productivity.grade} />
            <div className="flex-1 space-y-2.5">
              {Object.entries(productivity.breakdown).map(([key, val]) => (
                <BreakdownBar key={key} label={key} points={val.points} weight={val.weight} />
              ))}
            </div>
          </div>
        </Card>

        {/* Completed tasks sparkline */}
        <Card variant="elevated" className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>Completions — Last 7 Days</h3>
              <p className="text-xs mt-0.5" style={{ color: '#475569' }}>{summary.completed} tasks completed total</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={last7}>
              <defs>
                <linearGradient id="gComp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#4ADE80" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#4ADE80" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke="#334155" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis stroke="#334155" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="completed" stroke="#4ADE80" fill="url(#gComp)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Row 3: pending tasks + meetings + notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Pending tasks */}
        <Card variant="elevated">
          <h3 className="text-sm font-semibold mb-3" style={{ color: '#F1F5F9' }}>
            Pending Tasks
            <span className="ml-2 text-xs font-normal" style={{ color: '#475569' }}>({pending_tasks.length})</span>
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {pending_tasks.length === 0 && (
              <p className="text-xs" style={{ color: '#475569' }}>All caught up 🎉</p>
            )}
            {pending_tasks.slice(0, 10).map((t) => (
              <div key={t.id} className="flex items-start gap-2 py-1.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span
                  className="mt-0.5 w-2 h-2 rounded-full shrink-0"
                  style={{ background: PRIORITY_COLOR[t.priority] ?? '#64748B' }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate" style={{ color: '#F1F5F9' }}>{t.title}</p>
                  <p className="text-xs" style={{ color: '#475569' }}>{t.category} · due {fmtDate(t.dueDate)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming meetings */}
        <Card variant="elevated">
          <h3 className="text-sm font-semibold mb-3" style={{ color: '#F1F5F9' }}>
            <Calendar size={13} className="inline mr-1.5" style={{ color: '#A78BFA' }} />
            Upcoming Meetings
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {upcoming_meetings.length === 0 && (
              <p className="text-xs" style={{ color: '#475569' }}>No meetings scheduled</p>
            )}
            {upcoming_meetings.map((m) => (
              <div key={m.id} className="flex items-center gap-3 py-1.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div className="w-8 h-8 rounded-lg flex flex-col items-center justify-center shrink-0"
                  style={{ background: 'rgba(139,92,246,0.15)' }}>
                  <span className="text-xs font-bold leading-none" style={{ color: '#A78BFA' }}>
                    {new Date(m.dueDate).getDate()}
                  </span>
                  <span className="text-[9px] leading-none" style={{ color: '#7C3AED' }}>
                    {new Date(m.dueDate).toLocaleDateString(undefined, { month: 'short' })}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate" style={{ color: '#F1F5F9' }}>{m.title}</p>
                  <p className="text-xs" style={{ color: '#475569' }}>{m.start}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Notifications */}
        <Card variant="elevated">
          <h3 className="text-sm font-semibold mb-3" style={{ color: '#F1F5F9' }}>
            <Bell size={13} className="inline mr-1.5" style={{ color: '#FACC15' }} />
            Notifications
            {notifications.length > 0 && (
              <span className="ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                style={{ background: 'rgba(250,204,21,0.15)', color: '#FACC15' }}>
                {notifications.length}
              </span>
            )}
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {notifications.length === 0 && (
              <p className="text-xs" style={{ color: '#475569' }}>No new notifications</p>
            )}
            {notifications.map((n) => (
              <div key={n.id} className="flex items-start gap-2 py-1.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span className="mt-0.5 w-2 h-2 rounded-full shrink-0"
                  style={{ background: NOTIF_COLOR[n.type] ?? '#64748B' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium" style={{ color: '#F1F5F9' }}>{n.title}</p>
                  <p className="text-xs truncate" style={{ color: '#475569' }}>{n.message}</p>
                </div>
                <span className="text-[10px] shrink-0" style={{ color: '#334155' }}>{fmtTime(n.time)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </motion.div>
  )
}
