import { motion } from 'framer-motion'
import { Mail, Shield, Bot, CheckSquare, Zap, MapPin, Calendar } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import PageHeader from '../../components/common/PageHeader'

const stats = [
  { icon: Bot,         label: 'Agents',    value: '12',   color: '#3B82F6' },
  { icon: CheckSquare, label: 'Tasks',     value: '284',  color: '#8B5CF6' },
  { icon: Zap,         label: 'Automations',value: '1.4k', color: '#06B6D4' },
]

const skills = [
  { label: 'AI Orchestration', pct: 92, color: '#3B82F6' },
  { label: 'Data Analysis',    pct: 78, color: '#8B5CF6' },
  { label: 'Automation',       pct: 85, color: '#06B6D4' },
]

export default function Profile() {
  const { user } = useAuth()

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader title="Profile" subtitle="Your account information" />

      <div className="max-w-2xl space-y-4">
        {/* Hero card */}
        <Card variant="elevated" className="relative overflow-hidden">
          {/* Background gradient */}
          <div
            className="absolute top-0 left-0 right-0 h-24 pointer-events-none"
            style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.12), rgba(139,92,246,0.12))' }}
          />
          <div
            className="absolute top-0 right-0 w-48 h-48 rounded-full pointer-events-none opacity-20"
            style={{ background: 'radial-gradient(circle, #8B5CF6, transparent)', filter: 'blur(32px)', transform: 'translate(30%, -30%)' }}
          />

          <div className="relative flex items-center gap-5 pt-2">
            {/* Avatar */}
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-3xl font-black shrink-0 animate-float"
              style={{
                background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
                boxShadow: '0 0 32px rgba(59,130,246,0.4)',
              }}
            >
              {user?.name?.[0] ?? 'A'}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold" style={{ color: '#F1F5F9' }}>{user?.name}</h2>
              <div className="flex items-center gap-1.5 mt-1 text-xs" style={{ color: '#64748B' }}>
                <Mail size={12} /> {user?.email}
              </div>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs" style={{ color: '#64748B' }}>
                  <MapPin size={11} /> San Francisco, CA
                </div>
                <div className="flex items-center gap-1.5 text-xs" style={{ color: '#64748B' }}>
                  <Calendar size={11} /> Joined Jan 2024
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <Shield size={13} style={{ color: '#3B82F6' }} />
                <Badge label={user?.role ?? 'Admin'} variant="blue" />
              </div>
            </div>
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {stats.map(({ icon: Icon, label, value, color }) => (
            <Card key={label} variant="elevated" className="text-center py-4">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-3"
                style={{ background: `${color}18`, boxShadow: `0 0 16px ${color}30` }}
              >
                <Icon size={17} style={{ color }} />
              </div>
              <p className="text-xl font-black" style={{ color: '#F1F5F9', letterSpacing: '-0.03em' }}>{value}</p>
              <p className="text-[10px] mt-0.5" style={{ color: '#475569' }}>{label}</p>
            </Card>
          ))}
        </div>

        {/* Skills */}
        <Card variant="elevated">
          <h3 className="text-sm font-semibold mb-4" style={{ color: '#F1F5F9' }}>Expertise</h3>
          <div className="space-y-4">
            {skills.map(({ label, pct, color }) => (
              <div key={label}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs" style={{ color: '#94A3B8' }}>{label}</span>
                  <span className="text-xs font-semibold" style={{ color }}>{pct}%</span>
                </div>
                <div className="progress-bar">
                  <motion.div
                    className="progress-fill"
                    style={{ background: `linear-gradient(90deg, ${color}, ${color}99)` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.9, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Account details */}
        <Card variant="elevated">
          <h3 className="text-sm font-semibold mb-4" style={{ color: '#F1F5F9' }}>Account Details</h3>
          <div className="space-y-0">
            {[
              { label: 'Full Name',     value: user?.name },
              { label: 'Email',         value: user?.email },
              { label: 'Role',          value: user?.role },
              { label: 'Plan',          value: 'Enterprise' },
              { label: 'Member Since',  value: 'January 2024' },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="flex justify-between py-3"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
              >
                <span className="text-xs" style={{ color: '#475569' }}>{label}</span>
                <span className="text-xs font-medium" style={{ color: '#CBD5E1' }}>{value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </motion.div>
  )
}
