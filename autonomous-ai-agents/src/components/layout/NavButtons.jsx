import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { LogIn, ArrowRight } from 'lucide-react'

export default function NavButtons({ onNavigate }) {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
        <Link to="/profile" onClick={onNavigate} style={{ textDecoration: 'none' }}>
          <button className="btn btn-ghost" style={{ padding: '7px 16px', fontSize: '13px', gap: '6px' }}>
            <LogIn size={14} />
            Login
          </button>
        </Link>
      </motion.div>

      <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
        <Link to="/dashboard" onClick={onNavigate} style={{ textDecoration: 'none' }}>
          <button className="btn btn-gradient" style={{ padding: '7px 18px', fontSize: '13px', fontWeight: 600, gap: '6px' }}>
            Get Started
            <motion.span
              animate={{ x: [0, 3, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowRight size={14} />
            </motion.span>
          </button>
        </Link>
      </motion.div>
    </div>
  )
}
