import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function NavItem({ label, to, onClick }) {
  const { pathname } = useLocation()
  const isActive = to === '/' ? pathname === '/' : pathname.startsWith(to) && !to.includes('#')
  const [hovered, setHovered] = useState(false)

  return (
    <Link
      to={to}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex flex-col items-center py-1 px-0.5"
      style={{ textDecoration: 'none' }}
    >
      <motion.span
        animate={{
          color: isActive ? '#60A5FA' : hovered ? '#F1F5F9' : '#94A3B8',
          textShadow: isActive || hovered ? '0 0 16px rgba(59,130,246,0.5)' : '0 0 0px transparent',
        }}
        transition={{ duration: 0.2 }}
        className="text-sm font-medium whitespace-nowrap"
        style={{ letterSpacing: '-0.01em' }}
      >
        {label}
      </motion.span>

      {/* Animated underline */}
      <motion.span
        className="absolute -bottom-0.5 left-0 right-0 h-px rounded-full"
        initial={false}
        animate={{
          scaleX: isActive ? 1 : hovered ? 0.7 : 0,
          opacity: isActive ? 1 : hovered ? 0.7 : 0,
        }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        style={{
          background: 'linear-gradient(90deg, #3B82F6, #8B5CF6, #06B6D4)',
          boxShadow: '0 0 8px rgba(59,130,246,0.6)',
          transformOrigin: 'center',
        }}
      />

      {/* Active dot */}
      {isActive && (
        <motion.span
          layoutId="nav-active-dot"
          className="absolute -bottom-2.5 w-1 h-1 rounded-full"
          style={{ background: '#3B82F6', boxShadow: '0 0 6px #3B82F6' }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        />
      )}
    </Link>
  )
}
