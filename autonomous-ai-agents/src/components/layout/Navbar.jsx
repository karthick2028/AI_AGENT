import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import NavLogo from './NavLogo'
import NavItem from './NavItem'
import NavButtons from './NavButtons'
import MobileMenu from './MobileMenu'

const NAV_LINKS = [
  { label: 'Home',      to: '/'          },
  { label: 'Features',  to: '/#features' },
  { label: 'AI Agents', to: '/agents'    },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Analytics', to: '/analytics' },
  { label: 'About',     to: '/#about'    },
  { label: 'Contact',   to: '/#contact'  },
]

function HamburgerButton({ isOpen, onClick }) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.92 }}
      className="relative flex flex-col items-center justify-center w-9 h-9 rounded-xl shrink-0"
      style={{
        background: isOpen ? 'rgba(59,130,246,0.12)' : 'rgba(255,255,255,0.05)',
        border: `1px solid ${isOpen ? 'rgba(59,130,246,0.3)' : 'rgba(255,255,255,0.08)'}`,
        transition: 'all 0.25s ease',
        cursor: 'pointer',
      }}
      aria-label="Toggle menu"
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block rounded-full"
          style={{ background: isOpen ? '#60A5FA' : '#94A3B8', height: '1.5px' }}
          animate={
            isOpen
              ? i === 0 ? { rotate: 45,  y: 5.5,  width: 18 }
              : i === 1 ? { opacity: 0,  width: 18 }
              :           { rotate: -45, y: -5.5, width: 18 }
              : { rotate: 0, y: 0, opacity: 1, width: i === 1 ? 12 : 18 }
          }
          transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
        />
      ))}
    </motion.button>
  )
}

function ScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const calc = () => {
      const el  = document.documentElement
      const pct = (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100
      setProgress(isNaN(pct) ? 0 : pct)
    }
    window.addEventListener('scroll', calc, { passive: true })
    return () => window.removeEventListener('scroll', calc)
  }, [])

  return (
    <div className="absolute bottom-0 left-0 right-0 h-px overflow-hidden">
      <motion.div
        className="h-full"
        style={{
          width: `${progress}%`,
          background: 'linear-gradient(90deg, #3B82F6, #8B5CF6, #06B6D4)',
          boxShadow: '0 0 8px rgba(59,130,246,0.6)',
        }}
        transition={{ duration: 0.1 }}
      />
    </div>
  )
}

export default function Navbar() {
  const [scrolled,   setScrolled]   = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const closeMenu = () => setMobileOpen(false)

  return (
    <motion.header
      className="sticky top-0 z-50 w-full"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0,   opacity: 1 }}
      transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
    >
      <div
        className="relative transition-all duration-500"
        style={{
          background: scrolled ? 'rgba(3,7,18,0.88)' : 'rgba(3,7,18,0.35)',
          backdropFilter:       'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          borderBottom: scrolled
            ? '1px solid rgba(255,255,255,0.09)'
            : '1px solid rgba(255,255,255,0.04)',
          boxShadow: scrolled
            ? '0 4px 32px rgba(0,0,0,0.45), 0 1px 0 rgba(255,255,255,0.04) inset'
            : 'none',
        }}
      >
        {/* Gradient top line */}
        <div
          className="absolute top-0 left-0 right-0 h-px pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, #3B82F6 30%, #8B5CF6 60%, #06B6D4 80%, transparent 100%)',
            opacity: scrolled ? 0.9 : 0.5,
            transition: 'opacity 0.4s ease',
          }}
        />

        <div
          className="mx-auto flex items-center justify-between"
          style={{ maxWidth: 1200, padding: '0 24px', height: 64 }}
        >
          <NavLogo />

          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <NavItem key={link.to + link.label} {...link} />
            ))}
          </nav>

          <div className="hidden lg:flex">
            <NavButtons onNavigate={closeMenu} />
          </div>

          <div className="flex lg:hidden">
            <HamburgerButton isOpen={mobileOpen} onClick={() => setMobileOpen((v) => !v)} />
          </div>
        </div>

        <ScrollProgress />
      </div>

      <MobileMenu isOpen={mobileOpen} onClose={closeMenu} />
    </motion.header>
  )
}
