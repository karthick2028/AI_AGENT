import { motion } from 'framer-motion'
import Card from '../ui/Card'

const colorMap = {
  blue:   { icon: 'rgba(59,130,246,0.15)',  text: '#60A5FA', glow: 'rgba(59,130,246,0.3)'  },
  purple: { icon: 'rgba(139,92,246,0.15)', text: '#A78BFA', glow: 'rgba(139,92,246,0.3)' },
  cyan:   { icon: 'rgba(6,182,212,0.15)',  text: '#22D3EE', glow: 'rgba(6,182,212,0.3)'  },
  green:  { icon: 'rgba(34,197,94,0.15)',  text: '#4ADE80', glow: 'rgba(34,197,94,0.3)'  },
  indigo: { icon: 'rgba(59,130,246,0.15)',  text: '#60A5FA', glow: 'rgba(59,130,246,0.3)'  },
}

export default function StatCard({ icon: Icon, label, value, change, color = 'blue' }) {
  const c = colorMap[color] ?? colorMap.blue

  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      <Card variant="elevated" className="flex items-start gap-4">
        {/* Icon */}
        <div
          className="p-2.5 rounded-xl shrink-0"
          style={{
            background: c.icon,
            boxShadow: `0 0 16px ${c.glow}`,
          }}
        >
          <Icon size={19} style={{ color: c.text }} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium mb-1" style={{ color: '#64748B' }}>{label}</p>
          <p className="stat-value">{value}</p>
          {change && (
            <p className="text-xs mt-1.5 flex items-center gap-1" style={{ color: '#4ADE80' }}>
              <span>↑</span> {change}
            </p>
          )}
        </div>

        {/* Corner glow */}
        <div
          className="absolute top-0 right-0 w-16 h-16 rounded-full opacity-20 pointer-events-none"
          style={{ background: `radial-gradient(circle, ${c.text}, transparent)`, filter: 'blur(16px)' }}
        />
      </Card>
    </motion.div>
  )
}
