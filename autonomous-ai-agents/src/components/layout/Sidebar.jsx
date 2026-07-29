import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Bot, BarChart3, CheckSquare,
  Calendar, User, Settings, Zap, ChevronLeft, FileText, MessageSquare, Brain, LogOut,
} from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { to: '/',          icon: Zap,             label: 'Home'      },
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/agents',    icon: Bot,             label: 'Agents'    },
  { to: '/analytics', icon: BarChart3,       label: 'Analytics' },
  { to: '/tasks',     icon: CheckSquare,     label: 'Tasks'     },
  { to: '/documents', icon: FileText,         label: 'Documents' },
  { to: '/chat',            icon: MessageSquare, label: 'Chat'            },
  { to: '/knowledge-agent', icon: Brain,         label: 'Knowledge Agent' },
  { to: '/calendar',  icon: Calendar,        label: 'Calendar'  },
  { to: '/profile',   icon: User,            label: 'Profile'   },
  { to: '/settings',  icon: Settings,        label: 'Settings'  },
]

export default function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useAppStore()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <motion.aside
      animate={{ width: sidebarOpen ? 232 : 60 }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex flex-col h-screen shrink-0 overflow-hidden"
      style={{
        background: 'rgba(3,7,18,0.85)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderRight: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* Top gradient accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.5), rgba(139,92,246,0.5), transparent)' }}
      />

      {/* Logo */}
      <div className="flex items-center gap-3 px-3.5 py-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 animate-pulse-glow"
          style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)' }}
        >
          <Zap size={15} className="text-white" />
        </div>
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
            >
              <p className="text-sm font-700 text-white leading-none whitespace-nowrap" style={{ fontWeight: 700 }}>
                AI Agents
              </p>
              <p className="text-[10px] whitespace-nowrap mt-0.5" style={{ color: '#475569' }}>
                Productivity Suite
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto overflow-x-hidden">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <Icon size={17} className="shrink-0" />
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="whitespace-nowrap"
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      {/* Bottom user hint */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-3 py-4"
            style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="glass rounded-xl px-3 py-2.5 flex items-center gap-2.5">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)' }}
              >
                {user?.fullName?.[0]?.toUpperCase() ?? 'A'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-white truncate">{user?.fullName ?? 'User'}</p>
                <p className="text-[10px] truncate" style={{ color: '#475569' }}>{user?.email ?? ''}</p>
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-ghost btn-icon shrink-0"
                style={{ padding: 5 }}
                title="Logout"
              >
                <LogOut size={14} style={{ color: '#F87171' }} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute top-[22px] -right-3 w-6 h-6 rounded-full flex items-center justify-center text-white z-20 transition-all duration-200 hover:scale-110"
        style={{
          background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
          boxShadow: '0 0 12px rgba(59,130,246,0.4)',
        }}
      >
        <motion.div animate={{ rotate: sidebarOpen ? 0 : 180 }} transition={{ duration: 0.3 }}>
          <ChevronLeft size={11} />
        </motion.div>
      </button>
    </motion.aside>
  )
}
