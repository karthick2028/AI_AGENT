import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import {
  User, CheckSquare, Search, Calendar, Users,
  FileText, Database, Mail, BarChart3, Lightbulb,
  Bell, Trophy, Zap, ArrowDown,
} from 'lucide-react'

/* ── Node definitions ───────────────────────────────────────── */
const NODES = [
  { id: 0,  icon: User,        label: 'User',                  sublabel: 'Initiates Goal',         color: '#F1F5F9', glow: 'rgba(241,245,249,0.3)',  bg: 'rgba(241,245,249,0.08)', type: 'user'   },
  { id: 1,  icon: CheckSquare, label: 'Task Agent',            sublabel: 'Breaks down tasks',       color: '#3B82F6', glow: 'rgba(59,130,246,0.35)',   bg: 'rgba(59,130,246,0.1)',  type: 'agent'  },
  { id: 2,  icon: Search,      label: 'Research Agent',        sublabel: 'Gathers intelligence',    color: '#EC4899', glow: 'rgba(236,72,153,0.35)',   bg: 'rgba(236,72,153,0.1)',  type: 'agent'  },
  { id: 3,  icon: Calendar,    label: 'Schedule Agent',        sublabel: 'Plans timelines',         color: '#8B5CF6', glow: 'rgba(139,92,246,0.35)',   bg: 'rgba(139,92,246,0.1)',  type: 'agent'  },
  { id: 4,  icon: Users,       label: 'Meeting Agent',         sublabel: 'Coordinates sessions',    color: '#4ADE80', glow: 'rgba(74,222,128,0.35)',   bg: 'rgba(74,222,128,0.1)',  type: 'agent'  },
  { id: 5,  icon: FileText,    label: 'Document Analyzer',     sublabel: 'Extracts insights',       color: '#F59E0B', glow: 'rgba(245,158,11,0.35)',   bg: 'rgba(245,158,11,0.1)',  type: 'agent'  },
  { id: 6,  icon: Database,    label: 'Knowledge Base',        sublabel: 'Stores & indexes data',   color: '#06B6D4', glow: 'rgba(6,182,212,0.35)',    bg: 'rgba(6,182,212,0.1)',   type: 'agent'  },
  { id: 7,  icon: Mail,        label: 'Email Agent',           sublabel: 'Sends communications',    color: '#3B82F6', glow: 'rgba(59,130,246,0.35)',   bg: 'rgba(59,130,246,0.1)',  type: 'agent'  },
  { id: 8,  icon: BarChart3,   label: 'Progress Agent',        sublabel: 'Monitors milestones',     color: '#8B5CF6', glow: 'rgba(139,92,246,0.35)',   bg: 'rgba(139,92,246,0.1)',  type: 'agent'  },
  { id: 9,  icon: Lightbulb,   label: 'Recommendation Agent',  sublabel: 'Optimizes workflow',      color: '#F59E0B', glow: 'rgba(245,158,11,0.35)',   bg: 'rgba(245,158,11,0.1)',  type: 'agent'  },
  { id: 10, icon: Bell,        label: 'Reminder Agent',        sublabel: 'Triggers notifications',  color: '#EC4899', glow: 'rgba(236,72,153,0.35)',   bg: 'rgba(236,72,153,0.1)',  type: 'agent'  },
  { id: 11, icon: Trophy,      label: 'Completed Goal',        sublabel: 'Objective achieved',      color: '#4ADE80', glow: 'rgba(74,222,128,0.4)',    bg: 'rgba(74,222,128,0.12)', type: 'goal'   },
]

const TOTAL = NODES.length
const INTERVAL_MS = 900   // ms between each node activation
const PACKET_DURATION = 0.7 // seconds for packet to travel

/* ── Glowing connection line (SVG) ─────────────────────────── */
function ConnectionLine({ active, color, progress }) {
  return (
    <div className="relative flex flex-col items-center" style={{ height: 48 }}>
      <svg width="2" height="48" className="overflow-visible">
        {/* Base dim line */}
        <line x1="1" y1="0" x2="1" y2="48" stroke="rgba(255,255,255,0.07)" strokeWidth="2" />

        {/* Animated glow line */}
        <motion.line
          x1="1" y1="0" x2="1" y2="48"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={active ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          style={{ filter: `drop-shadow(0 0 4px ${color})` }}
        />
      </svg>

      {/* Travelling data packet */}
      <AnimatePresence>
        {active && (
          <motion.div
            key="packet"
            className="absolute w-2 h-2 rounded-full"
            style={{
              background: color,
              boxShadow: `0 0 10px ${color}, 0 0 20px ${color}66`,
              left: '50%',
              transform: 'translateX(-50%)',
              top: 0,
            }}
            initial={{ y: 0, opacity: 1, scale: 0.6 }}
            animate={{ y: 44, opacity: [1, 1, 0], scale: [0.6, 1.2, 0.6] }}
            exit={{ opacity: 0 }}
            transition={{ duration: PACKET_DURATION, ease: 'easeInOut' }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── Single workflow node ───────────────────────────────────── */
function WorkflowNode({ node, state, onClick }) {
  const { icon: Icon, label, sublabel, color, glow, bg, type } = node
  const isActive  = state === 'active'
  const isDone    = state === 'done'
  const isPending = state === 'pending'

  const isSpecial = type === 'user' || type === 'goal'

  return (
    <motion.div
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.85, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex flex-col items-center cursor-pointer select-none"
      style={{ width: 160 }}
    >
      {/* Outer pulse ring (active only) */}
      {isActive && (
        <motion.div
          className="absolute rounded-2xl pointer-events-none"
          style={{
            inset: -4,
            border: `1px solid ${color}`,
            borderRadius: 20,
            boxShadow: `0 0 20px ${glow}`,
          }}
          animate={{ opacity: [0.6, 1, 0.6], scale: [1, 1.04, 1] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Card */}
      <motion.div
        animate={{
          background: isActive
            ? `linear-gradient(145deg, ${bg.replace('0.1', '0.18')}, rgba(255,255,255,0.04))`
            : isDone
            ? `linear-gradient(145deg, ${bg}, rgba(255,255,255,0.02))`
            : 'rgba(255,255,255,0.02)',
          borderColor: isActive
            ? `${color}55`
            : isDone
            ? `${color}33`
            : 'rgba(255,255,255,0.06)',
          boxShadow: isActive
            ? `0 0 32px ${glow}, 0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)`
            : isDone
            ? `0 0 12px ${glow.replace('0.35', '0.15')}, inset 0 1px 0 rgba(255,255,255,0.05)`
            : 'inset 0 1px 0 rgba(255,255,255,0.04)',
          y: isActive ? -3 : 0,
        }}
        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
        className="w-full flex flex-col items-center gap-2 px-4 py-4 rounded-[18px]"
        style={{
          border: '1px solid rgba(255,255,255,0.06)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        {/* Top shimmer line */}
        <motion.div
          className="absolute top-0 left-4 right-4 h-px rounded-full pointer-events-none"
          animate={{ opacity: isActive ? 1 : isDone ? 0.5 : 0.15 }}
          style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
        />

        {/* Icon */}
        <motion.div
          animate={{
            scale: isActive ? 1.12 : 1,
            boxShadow: isActive ? `0 0 20px ${glow}` : 'none',
          }}
          transition={{ duration: 0.3 }}
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: bg, border: `1px solid ${color}22` }}
        >
          {isActive ? (
            <motion.div
              animate={{ rotate: isSpecial ? 0 : [0, -8, 8, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 1.5 }}
            >
              <Icon size={18} style={{ color }} />
            </motion.div>
          ) : (
            <Icon size={18} style={{ color: isDone ? color : '#334155' }} />
          )}
        </motion.div>

        {/* Label */}
        <div className="text-center">
          <p
            className="text-xs font-bold leading-tight"
            style={{
              color: isActive ? color : isDone ? '#94A3B8' : '#334155',
              transition: 'color 0.3s',
              letterSpacing: '-0.01em',
            }}
          >
            {label}
          </p>
          <p className="text-[9px] mt-0.5 font-medium" style={{ color: isActive ? '#64748B' : '#1E293B' }}>
            {sublabel}
          </p>
        </div>

        {/* Status dot */}
        <div className="flex items-center gap-1">
          <motion.div
            className="w-1.5 h-1.5 rounded-full"
            animate={{
              background: isActive ? color : isDone ? color : 'rgba(255,255,255,0.1)',
              boxShadow: isActive ? `0 0 6px ${color}` : 'none',
            }}
            transition={{ duration: 0.3 }}
          />
          <span className="text-[9px] font-semibold" style={{ color: isActive ? color : isDone ? '#475569' : '#1E293B' }}>
            {isActive ? 'Processing' : isDone ? 'Done' : 'Waiting'}
          </span>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ── WorkflowSection ────────────────────────────────────────── */
export default function WorkflowSection() {
  const [activeIndex, setActiveIndex] = useState(-1)
  const [running, setRunning] = useState(false)
  const [completed, setCompleted] = useState(false)
  const sectionRef = useRef(null)
  const inView = useInView(sectionRef, { once: true, margin: '-100px' })

  // Auto-start when section enters view
  useEffect(() => {
    if (inView && !running && !completed) {
      setTimeout(() => startFlow(), 600)
    }
  }, [inView])

  const startFlow = () => {
    setActiveIndex(-1)
    setCompleted(false)
    setRunning(true)

    NODES.forEach((_, i) => {
      setTimeout(() => {
        setActiveIndex(i)
        if (i === NODES.length - 1) {
          setTimeout(() => {
            setRunning(false)
            setCompleted(true)
          }, INTERVAL_MS)
        }
      }, i * INTERVAL_MS)
    })
  }

  const reset = () => {
    setActiveIndex(-1)
    setRunning(false)
    setCompleted(false)
    setTimeout(startFlow, 300)
  }

  const getState = (i) => {
    if (i === activeIndex) return 'active'
    if (i < activeIndex)   return 'done'
    return 'pending'
  }

  // Split into two columns for layout
  const leftCol  = NODES.slice(0, 6)
  const rightCol = NODES.slice(6)

  return (
    <section ref={sectionRef} className="relative py-24 px-6 overflow-hidden">
      {/* FIX: background blobs used left/right: '-5%' which extended outside
          the section's overflow-hidden boundary. Changed to 0. */}
      <div className="absolute pointer-events-none" style={{ top: '15%', left: 0, width: 500, height: 500, background: 'radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 65%)', filter: 'blur(60px)' }} />
      <div className="absolute pointer-events-none" style={{ bottom: '10%', right: 0, width: 500, height: 500, background: 'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 65%)', filter: 'blur(60px)' }} />

      <div className="relative z-10 max-w-6xl mx-auto">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="inline-flex items-center gap-2 mb-5 px-4 py-1.5 rounded-full text-xs font-semibold"
            style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.25)', color: '#60A5FA' }}
          >
            <Zap size={11} />
            Live Agent Orchestration
          </motion.div>

          <h2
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
            How agents collaborate
            <br />
            <span style={{
              background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #06B6D4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              to complete your goals
            </span>
          </h2>

          <p className="text-sm max-w-lg mx-auto leading-relaxed" style={{ color: '#475569' }}>
            Watch data flow in real-time as each autonomous agent hands off context to the next,
            forming an intelligent pipeline from intent to outcome.
          </p>
        </motion.div>

        {/* ── Two-column workflow ── */}
        <div className="flex flex-col lg:flex-row items-start justify-center gap-8 lg:gap-16">

          {/* Left column */}
          <div className="flex flex-col items-center">
            {leftCol.map((node, i) => (
              <div key={node.id} className="flex flex-col items-center">
                <WorkflowNode node={node} state={getState(node.id)} onClick={reset} />
                {i < leftCol.length - 1 && (
                  <ConnectionLine
                    active={getState(node.id) === 'done' || getState(node.id) === 'active'}
                    color={NODES[node.id + 1].color}
                    progress={activeIndex}
                  />
                )}
              </div>
            ))}

            {/* Bridge arrow to right column */}
            <motion.div
              className="flex items-center gap-2 mt-3 px-4 py-2 rounded-full"
              style={{ background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.2)' }}
              animate={{ opacity: activeIndex >= 5 ? 1 : 0.3 }}
              transition={{ duration: 0.4 }}
            >
              <ArrowDown size={12} style={{ color: '#06B6D4' }} />
              <span className="text-[10px] font-bold" style={{ color: '#06B6D4' }}>Continues →</span>
            </motion.div>
          </div>

          {/* Center divider */}
          <div className="hidden lg:flex flex-col items-center justify-center self-stretch gap-3 py-8">
            <div className="w-px flex-1" style={{ background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.06), transparent)' }} />
            <motion.div
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}
              animate={{ rotate: running ? 360 : 0 }}
              transition={{ duration: 3, repeat: running ? Infinity : 0, ease: 'linear' }}
            >
              <Zap size={14} style={{ color: '#3B82F6' }} />
            </motion.div>
            <div className="w-px flex-1" style={{ background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.06), transparent)' }} />
          </div>

          {/* Right column */}
          <div className="flex flex-col items-center">
            {rightCol.map((node, i) => (
              <div key={node.id} className="flex flex-col items-center">
                <WorkflowNode node={node} state={getState(node.id)} onClick={reset} />
                {i < rightCol.length - 1 && (
                  <ConnectionLine
                    active={getState(node.id) === 'done' || getState(node.id) === 'active'}
                    color={NODES[node.id + 1].color}
                    progress={activeIndex}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── Completion banner ── */}
        <AnimatePresence>
          {completed && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
              className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 px-8 py-5 rounded-2xl mx-auto"
              style={{
                maxWidth: 560,
                background: 'linear-gradient(135deg, rgba(74,222,128,0.1), rgba(6,182,212,0.08))',
                border: '1px solid rgba(74,222,128,0.25)',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 0 40px rgba(74,222,128,0.12)',
              }}
            >
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.6 }}
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(74,222,128,0.15)', border: '1px solid rgba(74,222,128,0.3)' }}
                >
                  <Trophy size={18} style={{ color: '#4ADE80' }} />
                </motion.div>
                <div>
                  <p className="text-sm font-bold" style={{ color: '#4ADE80' }}>Goal Completed!</p>
                  <p className="text-xs" style={{ color: '#475569' }}>All 10 agents executed successfully</p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={reset}
                className="btn btn-ghost shrink-0"
                style={{ padding: '7px 18px', fontSize: '12px', gap: 6 }}
              >
                <Zap size={12} />
                Run Again
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Replay button (while running or idle) ── */}
        {!completed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex justify-center mt-10"
          >
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={reset}
              disabled={running}
              className="btn btn-ghost"
              style={{ padding: '9px 22px', fontSize: '13px', gap: 7, opacity: running ? 0.5 : 1 }}
            >
              <motion.span
                animate={{ rotate: running ? 360 : 0 }}
                transition={{ duration: 1.2, repeat: running ? Infinity : 0, ease: 'linear' }}
              >
                <Zap size={13} />
              </motion.span>
              {running ? 'Agents Running…' : 'Replay Workflow'}
            </motion.button>
          </motion.div>
        )}
      </div>
    </section>
  )
}
