import { useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, Clock, Zap } from 'lucide-react'

const STATUS_CONFIG = {
  active:    { label: 'Active',    color: '#4ADE80', bg: 'rgba(74,222,128,0.12)',  border: 'rgba(74,222,128,0.25)',  pulse: true  },
  idle:      { label: 'Idle',      color: '#FACC15', bg: 'rgba(250,204,21,0.12)',  border: 'rgba(250,204,21,0.25)',  pulse: false },
  paused:    { label: 'Paused',    color: '#F87171', bg: 'rgba(248,113,113,0.12)', border: 'rgba(248,113,113,0.25)', pulse: false },
  training:  { label: 'Training',  color: '#60A5FA', bg: 'rgba(96,165,250,0.12)',  border: 'rgba(96,165,250,0.25)',  pulse: true  },
}

const HEALTH_CONFIG = {
  excellent: { label: 'Excellent', color: '#4ADE80', bars: 4 },
  good:      { label: 'Good',      color: '#60A5FA', bars: 3 },
  fair:      { label: 'Fair',      color: '#FACC15', bars: 2 },
  poor:      { label: 'Poor',      color: '#F87171', bars: 1 },
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.idle
  return (
    <div
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
      style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}
    >
      <span className="relative flex w-1.5 h-1.5">
        {cfg.pulse && (
          <motion.span
            className="absolute inline-flex w-full h-full rounded-full"
            style={{ background: cfg.color, opacity: 0.6 }}
            animate={{ scale: [1, 2.2, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
        <span className="relative w-1.5 h-1.5 rounded-full" style={{ background: cfg.color }} />
      </span>
      <span className="text-[10px] font-bold" style={{ color: cfg.color, letterSpacing: '0.04em' }}>
        {cfg.label}
      </span>
    </div>
  )
}

function HealthIndicator({ health }) {
  const cfg = HEALTH_CONFIG[health] ?? HEALTH_CONFIG.good
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-end gap-0.5">
        {[1, 2, 3, 4].map((bar) => (
          <motion.div
            key={bar}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: bar * 0.06, duration: 0.3, ease: 'easeOut' }}
            className="w-1 rounded-sm"
            style={{
              height: bar * 4 + 2,
              background: bar <= cfg.bars ? cfg.color : 'rgba(255,255,255,0.1)',
              transformOrigin: 'bottom',
              boxShadow: bar <= cfg.bars ? `0 0 4px ${cfg.color}88` : 'none',
            }}
          />
        ))}
      </div>
      <span className="text-[10px] font-medium" style={{ color: cfg.color }}>{cfg.label}</span>
    </div>
  )
}

function ProgressBar({ progress, color }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-medium" style={{ color: '#475569' }}>Task Progress</span>
        <span className="text-[10px] font-bold" style={{ color }}>{progress}%</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
          style={{
            background: `linear-gradient(90deg, ${color}, ${color}99)`,
            boxShadow: `0 0 8px ${color}66`,
          }}
        />
      </div>
    </div>
  )
}

export default function AgentCard({ agent, index }) {
  const [hovered, setHovered] = useState(false)
  const { icon: Icon, name, status, description, progress, health, responseTime, color, gradient, glow, bg } = agent

  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.07, duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative group cursor-default"
      style={{ borderRadius: 20 }}
    >
      {/* Outer glow */}
      <motion.div
        className="absolute inset-0 rounded-[20px] pointer-events-none"
        animate={{
          boxShadow: hovered
            ? `0 0 40px ${glow}, 0 0 80px ${glow.replace('0.3', '0.08')}`
            : '0 0 0px transparent',
        }}
        transition={{ duration: 0.35 }}
      />

      {/* Card */}
      <motion.div
        className="relative flex flex-col p-5 rounded-[20px] overflow-hidden h-full"
        animate={{
          y: hovered ? -5 : 0,
          borderColor: hovered ? `${color}44` : 'rgba(255,255,255,0.07)',
          background: hovered
            ? `linear-gradient(145deg, ${bg.replace('0.08', '0.14')}, rgba(255,255,255,0.02))`
            : 'rgba(255,255,255,0.03)',
        }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        style={{
          border: '1px solid rgba(255,255,255,0.07)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 4px 24px rgba(0,0,0,0.2)',
        }}
      >
        {/* Top gradient line */}
        <motion.div
          className="absolute top-0 left-0 right-0 h-px pointer-events-none"
          animate={{ opacity: hovered ? 1 : 0.4 }}
          transition={{ duration: 0.3 }}
          style={{ background: gradient }}
        />

        {/* Corner glow blob */}
        <div
          className="absolute top-0 right-0 w-32 h-32 pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${glow} 0%, transparent 70%)`,
            filter: 'blur(20px)',
            transform: 'translate(30%, -30%)',
            opacity: hovered ? 1 : 0.5,
            transition: 'opacity 0.3s ease',
          }}
        />

        {/* ── Header ── */}
        <div className="flex items-start justify-between mb-4 relative z-10">
          <div className="flex items-center gap-3">
            {/* Icon with pulse ring */}
            <div className="relative shrink-0">
              {status === 'active' && (
                <motion.div
                  className="absolute inset-0 rounded-2xl"
                  animate={{ scale: [1, 1.35, 1], opacity: [0.4, 0, 0.4] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ background: glow }}
                />
              )}
              <motion.div
                animate={{
                  boxShadow: hovered ? `0 0 20px ${glow}` : `0 0 8px ${glow.replace('0.3', '0.15')}`,
                  scale: hovered ? 1.08 : 1,
                }}
                transition={{ duration: 0.3 }}
                className="w-11 h-11 rounded-2xl flex items-center justify-center"
                style={{ background: bg, border: `1px solid ${color}22` }}
              >
                <Icon size={20} style={{ color }} />
              </motion.div>
            </div>

            <div>
              <h3
                className="text-sm font-bold leading-snug"
                style={{ color: hovered ? '#F1F5F9' : '#CBD5E1', transition: 'color 0.2s', letterSpacing: '-0.01em' }}
              >
                {name}
              </h3>
              <div className="flex items-center gap-1 mt-0.5">
                <Zap size={9} style={{ color: color }} />
                <span className="text-[10px] font-medium" style={{ color: '#475569' }}>Autonomous Agent</span>
              </div>
            </div>
          </div>

          <StatusBadge status={status} />
        </div>

        {/* ── Description ── */}
        <p className="text-xs leading-relaxed mb-4 relative z-10" style={{ color: '#475569' }}>
          {description}
        </p>

        {/* ── Progress bar ── */}
        <div className="mb-4 relative z-10">
          <ProgressBar progress={progress} color={color} />
        </div>

        {/* ── Footer metrics ── */}
        <div
          className="flex items-center justify-between pt-3 relative z-10"
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
        >
          <HealthIndicator health={health} />

          <div className="flex items-center gap-1.5">
            <Clock size={10} style={{ color: '#334155' }} />
            <span className="text-[10px] font-semibold" style={{ color: '#475569' }}>{responseTime}</span>
            <Activity size={10} style={{ color: color, opacity: 0.7 }} />
          </div>
        </div>

        {/* ── Hover reveal: action strip ── */}
        <motion.div
          animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 6 }}
          transition={{ duration: 0.25 }}
          className="flex items-center justify-between mt-3 pt-3 relative z-10"
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
        >
          <span className="text-[10px] font-semibold" style={{ color }}>View Details →</span>
          <div className="flex items-center gap-1">
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                className="w-1 rounded-full"
                style={{ background: color, opacity: 0.6 }}
                animate={{ height: hovered ? [4, 10, 4] : 4 }}
                transition={{ duration: 0.8, delay: i * 0.15, repeat: hovered ? Infinity : 0, ease: 'easeInOut' }}
              />
            ))}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
