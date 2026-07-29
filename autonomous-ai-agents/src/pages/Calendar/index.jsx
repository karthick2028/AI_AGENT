import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'
import Card from '../../components/ui/Card'
import PageHeader from '../../components/common/PageHeader'

const DAYS   = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

const events = {
  5:  [{ title: 'Agent Review',     color: '#3B82F6' }],
  12: [{ title: 'Analytics Report', color: '#06B6D4' }],
  18: [{ title: 'Team Sync',        color: '#8B5CF6' }],
  24: [{ title: 'Deploy Agents',    color: '#4ADE80' }],
  28: [{ title: 'Sprint Planning',  color: '#F59E0B' }],
}

const upcoming = [
  { title: 'Agent Review',     date: 'Today, 2:00 PM',    color: '#3B82F6' },
  { title: 'Analytics Report', date: 'Tomorrow, 10:00 AM', color: '#06B6D4' },
  { title: 'Team Sync',        date: 'Wed, 3:00 PM',       color: '#8B5CF6' },
]

export default function Calendar() {
  const today = new Date()
  const [current, setCurrent] = useState({ month: today.getMonth(), year: today.getFullYear() })

  const firstDay    = new Date(current.year, current.month, 1).getDay()
  const daysInMonth = new Date(current.year, current.month + 1, 0).getDate()
  const cells       = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]

  const isToday = (d) => d === today.getDate() && current.month === today.getMonth() && current.year === today.getFullYear()

  const prev = () => setCurrent((c) => {
    const m = c.month === 0 ? 11 : c.month - 1
    return { month: m, year: m === 11 ? c.year - 1 : c.year }
  })
  const next = () => setCurrent((c) => {
    const m = c.month === 11 ? 0 : c.month + 1
    return { month: m, year: m === 0 ? c.year + 1 : c.year }
  })

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader title="Calendar" subtitle="Schedule and upcoming agent tasks" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Calendar grid */}
        <Card variant="elevated" className="lg:col-span-2">
          {/* Month nav */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <CalendarDays size={16} style={{ color: '#3B82F6' }} />
              <h3 className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>
                {MONTHS[current.month]} {current.year}
              </h3>
            </div>
            <div className="flex gap-1">
              <button
                onClick={prev}
                className="btn btn-ghost btn-icon"
                style={{ padding: '6px' }}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                onClick={next}
                className="btn btn-ghost btn-icon"
                style={{ padding: '6px' }}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 mb-2">
            {DAYS.map((d) => (
              <div key={d} className="text-center text-[10px] font-semibold py-1.5 uppercase tracking-wider" style={{ color: '#334155' }}>
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, i) => (
              <div
                key={i}
                className="min-h-[68px] p-1.5 rounded-xl transition-all duration-200 cursor-pointer"
                style={{
                  background: isToday(day)
                    ? 'rgba(59,130,246,0.1)'
                    : day ? 'transparent' : 'transparent',
                  border: isToday(day)
                    ? '1px solid rgba(59,130,246,0.35)'
                    : '1px solid transparent',
                }}
                onMouseEnter={e => { if (day && !isToday(day)) e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
                onMouseLeave={e => { if (day && !isToday(day)) e.currentTarget.style.background = 'transparent' }}
              >
                {day && (
                  <>
                    <span
                      className="text-xs font-semibold block mb-1"
                      style={{ color: isToday(day) ? '#60A5FA' : '#64748B' }}
                    >
                      {day}
                    </span>
                    <div className="space-y-0.5">
                      {(events[day] || []).map((e, j) => (
                        <div
                          key={j}
                          className="text-[9px] font-medium px-1 py-0.5 rounded truncate"
                          style={{ background: `${e.color}20`, color: e.color }}
                        >
                          {e.title}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming events */}
        <Card variant="elevated">
          <h3 className="text-sm font-semibold mb-4" style={{ color: '#F1F5F9' }}>Upcoming Events</h3>
          <div className="space-y-3">
            {upcoming.map(({ title, date, color }) => (
              <div
                key={title}
                className="flex items-start gap-3 p-3 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div
                  className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                  style={{ background: color, boxShadow: `0 0 6px ${color}` }}
                />
                <div>
                  <p className="text-xs font-medium" style={{ color: '#E2E8F0' }}>{title}</p>
                  <p className="text-[10px] mt-0.5" style={{ color: '#475569' }}>{date}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Color legend */}
          <div className="mt-6 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-[10px] font-semibold uppercase tracking-wider mb-3" style={{ color: '#334155' }}>Legend</p>
            {[
              { label: 'Agent Events',  color: '#3B82F6' },
              { label: 'Reports',       color: '#06B6D4' },
              { label: 'Team Meetings', color: '#8B5CF6' },
              { label: 'Deployments',   color: '#4ADE80' },
            ].map(({ label, color }) => (
              <div key={label} className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                <span className="text-xs" style={{ color: '#64748B' }}>{label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </motion.div>
  )
}
