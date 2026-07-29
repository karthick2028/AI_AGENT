import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CheckSquare, Calendar, Mail, Search, Users,
  FileText, Database, BarChart3, Lightbulb, Bell, Sparkles, Bot,
  Loader2, AlertCircle, TrendingUp, Target, Clock,
} from 'lucide-react'
import AgentCard from '../../components/agents/AgentCard'
import { fetchMyRecommendations } from '../../services/recommendationService'

const AGENTS = [
  {
    id: 1,
    icon: CheckSquare,
    name: 'Task Management Agent',
    status: 'active',
    description: 'Autonomously creates, prioritizes, and executes tasks across projects. Learns from your workflow patterns to optimize delivery timelines.',
    progress: 78,
    health: 'excellent',
    responseTime: '120ms',
    color: '#3B82F6',
    gradient: 'linear-gradient(90deg, #3B82F6, #60A5FA)',
    glow: 'rgba(59,130,246,0.3)',
    bg: 'rgba(59,130,246,0.08)',
  },
  {
    id: 2,
    icon: Calendar,
    name: 'Schedule Planning Agent',
    status: 'active',
    description: 'Intelligently manages your calendar, resolves scheduling conflicts, and optimizes meeting slots based on your energy and focus patterns.',
    progress: 91,
    health: 'excellent',
    responseTime: '95ms',
    color: '#8B5CF6',
    gradient: 'linear-gradient(90deg, #8B5CF6, #A78BFA)',
    glow: 'rgba(139,92,246,0.3)',
    bg: 'rgba(139,92,246,0.08)',
  },
  {
    id: 3,
    icon: Mail,
    name: 'Email Assistant Agent',
    status: 'active',
    description: 'Reads, categorizes, and summarizes your inbox. Drafts context-aware replies and flags high-priority messages for immediate attention.',
    progress: 65,
    health: 'good',
    responseTime: '210ms',
    color: '#06B6D4',
    gradient: 'linear-gradient(90deg, #06B6D4, #22D3EE)',
    glow: 'rgba(6,182,212,0.3)',
    bg: 'rgba(6,182,212,0.08)',
  },
  {
    id: 4,
    icon: Search,
    name: 'Research Agent',
    status: 'active',
    description: 'Conducts deep web research, synthesizes findings from multiple sources, and delivers structured, cited reports on any topic in seconds.',
    progress: 54,
    health: 'good',
    responseTime: '340ms',
    color: '#EC4899',
    gradient: 'linear-gradient(90deg, #EC4899, #F9A8D4)',
    glow: 'rgba(236,72,153,0.3)',
    bg: 'rgba(236,72,153,0.08)',
  },
  {
    id: 5,
    icon: Users,
    name: 'Meeting Assistant Agent',
    status: 'idle',
    description: 'Joins meetings silently, transcribes conversations in real-time, extracts action items, and sends follow-up summaries automatically.',
    progress: 40,
    health: 'good',
    responseTime: '180ms',
    color: '#4ADE80',
    gradient: 'linear-gradient(90deg, #4ADE80, #86EFAC)',
    glow: 'rgba(74,222,128,0.3)',
    bg: 'rgba(74,222,128,0.08)',
  },
  {
    id: 6,
    icon: FileText,
    name: 'Document Analyzer Agent',
    status: 'active',
    description: 'Parses PDFs, contracts, and reports to extract key insights, clauses, and action items. Supports 40+ document formats with 99% accuracy.',
    progress: 83,
    health: 'excellent',
    responseTime: '260ms',
    color: '#F59E0B',
    gradient: 'linear-gradient(90deg, #F59E0B, #FCD34D)',
    glow: 'rgba(245,158,11,0.3)',
    bg: 'rgba(245,158,11,0.08)',
  },
  {
    id: 7,
    icon: Database,
    name: 'Knowledge Base Agent',
    status: 'active',
    description: 'Continuously indexes and organizes information from all agent interactions, building a searchable, evolving knowledge graph for your team.',
    progress: 72,
    health: 'excellent',
    responseTime: '145ms',
    color: '#3B82F6',
    gradient: 'linear-gradient(90deg, #3B82F6, #8B5CF6)',
    glow: 'rgba(59,130,246,0.3)',
    bg: 'rgba(59,130,246,0.08)',
  },
  {
    id: 8,
    icon: BarChart3,
    name: 'Progress Monitoring Agent',
    status: 'training',
    description: 'Tracks KPIs, project milestones, and team velocity in real-time. Proactively alerts on blockers and predicts delivery risks before they escalate.',
    progress: 37,
    health: 'fair',
    responseTime: '190ms',
    color: '#06B6D4',
    gradient: 'linear-gradient(90deg, #06B6D4, #8B5CF6)',
    glow: 'rgba(6,182,212,0.3)',
    bg: 'rgba(6,182,212,0.08)',
  },
  {
    id: 9,
    icon: Lightbulb,
    name: 'Recommendation Agent',
    status: 'active',
    description: 'Analyzes behavioral patterns across your workspace to surface proactive suggestions, workflow optimizations, and growth opportunities.',
    progress: 88,
    health: 'excellent',
    responseTime: '110ms',
    color: '#F59E0B',
    gradient: 'linear-gradient(90deg, #F59E0B, #EC4899)',
    glow: 'rgba(245,158,11,0.3)',
    bg: 'rgba(245,158,11,0.08)',
  },
  {
    id: 10,
    icon: Bell,
    name: 'Reminder Agent',
    status: 'idle',
    description: 'Delivers context-aware, perfectly-timed reminders across all channels. Learns your habits to nudge you at the exact right moment.',
    progress: 60,
    health: 'good',
    responseTime: '75ms',
    color: '#8B5CF6',
    gradient: 'linear-gradient(90deg, #8B5CF6, #06B6D4)',
    glow: 'rgba(139,92,246,0.3)',
    bg: 'rgba(139,92,246,0.08)',
  },
]

const FILTERS = ['All', 'Active', 'Idle', 'Training']

const STATS = [
  { label: 'Total Agents',    value: '10',   color: '#3B82F6' },
  { label: 'Active Now',      value: '7',    color: '#4ADE80' },
  { label: 'Tasks Today',     value: '2,847',color: '#8B5CF6' },
  { label: 'Avg Response',    value: '173ms',color: '#06B6D4' },
]

// ── Recommendation panel ─────────────────────────────────────────────────────

const PRIORITY_STYLE = {
  high:   { color: '#F87171', bg: 'rgba(248,113,113,0.1)',  border: 'rgba(248,113,113,0.25)'  },
  medium: { color: '#FACC15', bg: 'rgba(250,204,21,0.1)',   border: 'rgba(250,204,21,0.25)'   },
  low:    { color: '#4ADE80', bg: 'rgba(74,222,128,0.1)',   border: 'rgba(74,222,128,0.25)'   },
}

const REC_META = [
  { key: 'daily_suggestion',     icon: TrendingUp, label: 'Daily Suggestion',      accent: '#F59E0B' },
  { key: 'focus_recommendation', icon: Target,     label: 'Focus Recommendation',  accent: '#3B82F6' },
  { key: 'time_management',      icon: Clock,      label: 'Time Management Advice', accent: '#8B5CF6' },
]

function RecommendationCard({ meta, rec, index }) {
  const { icon: Icon, label, accent } = meta
  const p = PRIORITY_STYLE[rec.priority] ?? PRIORITY_STYLE.low

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
      className="flex flex-col gap-3 p-5 rounded-2xl"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.07)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${accent}18`, border: `1px solid ${accent}30` }}>
            <Icon size={15} style={{ color: accent }} />
          </div>
          <span className="text-[11px] font-semibold" style={{ color: '#64748B', letterSpacing: '0.04em' }}>
            {label.toUpperCase()}
          </span>
        </div>
        <span
          className="px-2 py-0.5 rounded-full text-[10px] font-bold capitalize"
          style={{ background: p.bg, border: `1px solid ${p.border}`, color: p.color }}
        >
          {rec.priority}
        </span>
      </div>

      {/* Title */}
      <p className="text-sm font-bold leading-snug" style={{ color: '#F1F5F9' }}>{rec.title}</p>

      {/* Message */}
      <p className="text-xs leading-relaxed" style={{ color: '#64748B' }}>{rec.message}</p>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mt-auto pt-1">
        {rec.tags.map((tag) => (
          <span
            key={tag}
            className="px-2 py-0.5 rounded-full text-[10px] font-medium"
            style={{ background: `${accent}12`, color: accent }}
          >
            #{tag}
          </span>
        ))}
      </div>
    </motion.div>
  )
}

function RecommendationPanel() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    fetchMyRecommendations()
      .then(setData)
      .catch((e) => setError(e?.detail || 'Could not load recommendations'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
      className="mt-10"
    >
      {/* Section header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-2xl flex items-center justify-center"
          style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.25)' }}>
          <Lightbulb size={17} style={{ color: '#F59E0B' }} />
        </div>
        <div>
          <h2 className="text-sm font-bold" style={{ color: '#F1F5F9' }}>Recommendation Agent</h2>
          <p className="text-xs" style={{ color: '#475569' }}>Live analysis of your productivity, tasks &amp; meeting load</p>
        </div>
        {data && (
          <div className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)' }}>
            <motion.div className="w-1.5 h-1.5 rounded-full" style={{ background: '#4ADE80' }}
              animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
            <span className="text-[10px] font-bold" style={{ color: '#4ADE80' }}>Score {data.score}</span>
          </div>
        )}
      </div>

      {/* States */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={24} className="animate-spin" style={{ color: '#F59E0B' }} />
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl"
          style={{ background: 'rgba(248,113,113,0.08)', color: '#F87171', border: '1px solid rgba(248,113,113,0.2)' }}>
          <AlertCircle size={15} /> {error}
        </div>
      )}

      {/* Cards */}
      {data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {REC_META.map((meta, i) => (
            <RecommendationCard key={meta.key} meta={meta} rec={data[meta.key]} index={i} />
          ))}
        </div>
      )}
    </motion.div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function Agents() {
  const [filter, setFilter] = useState('All')

  const filtered = filter === 'All'
    ? AGENTS
    : AGENTS.filter((a) => a.status === filter.toLowerCase())

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="relative min-h-screen px-6 py-10 overflow-hidden"
    >
      {/* Background blobs */}
      <div className="absolute pointer-events-none" style={{ top: '5%', left: '-8%', width: 500, height: 500, background: 'radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 65%)', filter: 'blur(60px)' }} />
      <div className="absolute pointer-events-none" style={{ bottom: '10%', right: '-8%', width: 500, height: 500, background: 'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 65%)', filter: 'blur(60px)' }} />

      <div className="relative z-10 max-w-7xl mx-auto">

        {/* ── Section Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="inline-flex items-center gap-2 mb-5 px-4 py-1.5 rounded-full text-xs font-semibold"
            style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.25)', color: '#60A5FA' }}
          >
            <motion.span
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              <Sparkles size={11} />
            </motion.span>
            10 Autonomous Agents · Live
          </motion.div>

          <h1
            className="font-black mb-4 leading-tight"
            style={{
              fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
              letterSpacing: '-0.04em',
              background: 'linear-gradient(135deg, #F1F5F9 0%, #94A3B8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Your AI Agent
            <br />
            <span style={{
              background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #06B6D4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              Command Center
            </span>
          </h1>

          <p className="text-sm max-w-lg mx-auto leading-relaxed" style={{ color: '#475569' }}>
            Monitor, manage, and interact with all your autonomous AI agents from a single unified dashboard.
          </p>

          {/* Decorative line */}
          <div className="flex items-center justify-center gap-3 mt-5">
            <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.4))' }} />
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#3B82F6', boxShadow: '0 0 8px #3B82F6' }} />
            <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, rgba(139,92,246,0.4), transparent)' }} />
          </div>
        </motion.div>

        {/* ── Stats row ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8"
        >
          {STATS.map(({ label, value, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.07, duration: 0.4 }}
              className="text-center py-4 px-3 rounded-2xl"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <p className="text-xl font-black mb-0.5" style={{
                background: `linear-gradient(135deg, ${color}, ${color}88)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                letterSpacing: '-0.03em',
              }}>{value}</p>
              <p className="text-[10px] font-medium" style={{ color: '#475569' }}>{label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Filter tabs ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="flex items-center gap-2 mb-8 flex-wrap"
        >
          {FILTERS.map((f) => (
            <motion.button
              key={f}
              onClick={() => setFilter(f)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="relative px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200"
              style={{
                background: filter === f ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${filter === f ? 'rgba(59,130,246,0.35)' : 'rgba(255,255,255,0.08)'}`,
                color: filter === f ? '#60A5FA' : '#475569',
                cursor: 'pointer',
              }}
            >
              {filter === f && (
                <motion.div
                  layoutId="filter-pill"
                  className="absolute inset-0 rounded-full"
                  style={{ background: 'rgba(59,130,246,0.1)' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{f}</span>
              <span
                className="relative z-10 ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold"
                style={{
                  background: filter === f ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.06)',
                  color: filter === f ? '#60A5FA' : '#334155',
                }}
              >
                {f === 'All' ? AGENTS.length : AGENTS.filter(a => a.status === f.toLowerCase()).length}
              </span>
            </motion.button>
          ))}

          {/* Live indicator */}
          <div className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)' }}>
            <motion.div
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: '#4ADE80' }}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span className="text-[10px] font-bold" style={{ color: '#4ADE80' }}>Live</span>
          </div>
        </motion.div>

        {/* ── Agent grid ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={filter}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          >
            {filtered.map((agent, i) => (
              <AgentCard key={agent.id} agent={agent} index={i} />
            ))}
          </motion.div>
        </AnimatePresence>

        {/* ── Empty state ── */}
        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 gap-3"
          >
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <Bot size={24} style={{ color: '#334155' }} />
            </div>
            <p className="text-sm font-medium" style={{ color: '#334155' }}>No agents with this status</p>
          </motion.div>
        )}

        {/* ── Recommendation Agent panel ── */}
        <RecommendationPanel />

      </div>
    </motion.div>
  )
}
