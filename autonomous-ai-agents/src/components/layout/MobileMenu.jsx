import { motion, AnimatePresence } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, LogIn, Zap } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Home',      to: '/'          },
  { label: 'Features',  to: '/#features' },
  { label: 'AI Agents', to: '/agents'    },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Analytics', to: '/analytics' },
  { label: 'About',     to: '/#about'    },
  { label: 'Contact',   to: '/#contact'  },
]

const menuVariants = {
  closed: {
    opacity: 0,
    height: 0,
    transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1], when: 'afterChildren' },
  },
  open: {
    opacity: 1,
    height: 'auto',
    transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1], when: 'beforeChildren', staggerChildren: 0.05 },
  },
}

const itemVariants = {
  closed: { opacity: 0, x: -16 },
  open:   { opacity: 1, x: 0, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } },
}

export default function MobileMenu({ isOpen, onClose }) {
  const { pathname } = useLocation()

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="mobile-menu"
          variants={menuVariants}
          initial="closed"
          animate="open"
          exit="closed"
          className="overflow-hidden"
          style={{
            background: 'rgba(3,7,18,0.97)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            borderTop: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          {/* Gradient top accent */}
          <div
            className="h-px w-full"
            style={{ background: 'linear-gradient(90deg, transparent, #3B82F6, #8B5CF6, #06B6D4, transparent)' }}
          />

          <div className="px-5 py-5 space-y-1">
            {NAV_LINKS.map(({ label, to }) => {
              const isActive = to === '/' ? pathname === '/' : pathname.startsWith(to) && !to.includes('#')
              return (
                <motion.div key={label} variants={itemVariants}>
                  <Link
                    to={to}
                    onClick={onClose}
                    className="flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200"
                    style={{
                      textDecoration: 'none',
                      background: isActive ? 'rgba(59,130,246,0.1)' : 'transparent',
                      border: `1px solid ${isActive ? 'rgba(59,130,246,0.25)' : 'transparent'}`,
                    }}
                    onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
                    onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent' }}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{
                          background: isActive ? '#3B82F6' : 'rgba(255,255,255,0.15)',
                          boxShadow: isActive ? '0 0 6px #3B82F6' : 'none',
                        }}
                      />
                      <span className="text-sm font-medium" style={{ color: isActive ? '#60A5FA' : '#94A3B8' }}>
                        {label}
                      </span>
                    </div>
                    <ArrowRight size={14} style={{ color: isActive ? '#3B82F6' : '#334155' }} />
                  </Link>
                </motion.div>
              )
            })}
          </div>

          <div
            className="mx-5 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)' }}
          />

          <motion.div variants={itemVariants} className="px-5 py-5 flex flex-col gap-3">
            <Link to="/profile" onClick={onClose} style={{ textDecoration: 'none' }}>
              <button className="btn btn-ghost w-full justify-center" style={{ padding: '10px', fontSize: '13.5px' }}>
                <LogIn size={15} /> Login
              </button>
            </Link>
            <Link to="/dashboard" onClick={onClose} style={{ textDecoration: 'none' }}>
              <button className="btn btn-gradient w-full justify-center" style={{ padding: '11px', fontSize: '13.5px', fontWeight: 600 }}>
                <Zap size={15} /> Get Started Free
              </button>
            </Link>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
