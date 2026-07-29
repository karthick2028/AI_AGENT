import { Bell, Search, Sparkles } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Topbar({ title }) {
  const { user } = useAuth()

  return (
    <header
      className="h-14 flex items-center justify-between px-6 shrink-0 relative"
      style={{
        background: 'rgba(3,7,18,0.7)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* Bottom gradient line */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.2), rgba(139,92,246,0.2), transparent)' }}
      />

      {/* Title */}
      <div className="flex items-center gap-2.5">
        <Sparkles size={15} style={{ color: '#3B82F6' }} />
        <h1 className="text-sm font-semibold" style={{ color: '#F1F5F9' }}>{title}</h1>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden sm:block">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569' }} />
          <input
            type="text"
            placeholder="Search..."
            className="ai-input pl-8 pr-3 py-1.5 text-xs w-44"
          />
        </div>

        {/* Notifications */}
        <button
          className="btn btn-ghost btn-icon relative"
          style={{ padding: '7px' }}
        >
          <Bell size={16} />
          <span
            className="absolute top-1 right-1 w-2 h-2 rounded-full animate-pulse-glow"
            style={{ background: '#3B82F6' }}
          />
        </button>

        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold cursor-pointer transition-all duration-200 hover:scale-105"
          style={{
            background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
            boxShadow: '0 0 12px rgba(59,130,246,0.3)',
          }}
        >
          {user?.name?.[0] ?? 'A'}
        </div>
      </div>
    </header>
  )
}
