import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Zap } from 'lucide-react'

export default function NavLogo() {
  return (
    <Link to="/" className="flex items-center gap-3 shrink-0 group" style={{ textDecoration: 'none' }}>
      <motion.div
        whileHover={{ scale: 1.1, rotate: 8 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        className="relative w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
        style={{
          background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 60%, #06B6D4 100%)',
          boxShadow: '0 0 16px rgba(59,130,246,0.45)',
        }}
      >
        <div
          className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 60%)' }}
        />
        <Zap size={17} className="text-white relative z-10" fill="white" />
      </motion.div>

      <div className="hidden sm:flex flex-col leading-none">
        <span
          className="text-sm font-black tracking-tight"
          style={{
            background: 'linear-gradient(135deg, #F1F5F9 0%, #3B82F6 50%, #8B5CF6 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            letterSpacing: '-0.02em',
          }}
        >
          Autonomous AI Agents
        </span>
        <span
          className="text-[10px] font-semibold tracking-widest uppercase mt-0.5"
          style={{ color: '#475569', letterSpacing: '0.12em' }}
        >
          &amp; Productivity
        </span>
      </div>
    </Link>
  )
}
