import { useState, useEffect, useRef } from 'react'
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  ArrowRight, LayoutDashboard, Bot, Brain, Zap, FileText,
  Mail, Calendar, BarChart3, CheckCircle2, Sparkles, Activity,
} from 'lucide-react'

/* ── Typing animation hook ──────────────────────────────────── */
const TYPING_WORDS = ['Automate Tasks', 'Analyze Documents', 'Summarize Emails', 'Manage Schedules', 'Boost Productivity']

function useTypingEffect() {
  const [wordIndex, setWordIndex] = useState(0)
  const [displayed, setDisplayed] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const word = TYPING_WORDS[wordIndex]
    let timeout

    if (!deleting && displayed.length < word.length) {
      timeout = setTimeout(() => setDisplayed(word.slice(0, displayed.length + 1)), 70)
    } else if (!deleting && displayed.length === word.length) {
      timeout = setTimeout(() => setDeleting(true), 1800)
    } else if (deleting && displayed.length > 0) {
      timeout = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 40)
    } else if (deleting && displayed.length === 0) {
      setDeleting(false)
      setWordIndex((i) => (i + 1) % TYPING_WORDS.length)
    }

    return () => clearTimeout(timeout)
  }, [displayed, deleting, wordIndex])

  return displayed
}

/* ── Floating AI cards data ─────────────────────────────────── */
const FLOAT_CARDS = [
  {
    id: 'agent',
    icon: Bot,
    label: 'Agent Active',
    value: '12 Running',
    color: '#3B82F6',
    bg: 'rgba(59,130,246,0.12)',
    border: 'rgba(59,130,246,0.25)',
    x: '-58%',
    y: '8%',
    delay: 0,
    duration: 5.5,
  },
  {
    id: 'tasks',
    icon: CheckCircle2,
    label: 'Tasks Done',
    value: '2,847 today',
    color: '#4ADE80',
    bg: 'rgba(74,222,128,0.1)',
    border: 'rgba(74,222,128,0.22)',
    x: '58%',
    y: '5%',
    delay: 1.2,
    duration: 6.2,
  },
  {
    id: 'brain',
    icon: Brain,
    label: 'AI Processing',
    value: '99.9% uptime',
    color: '#8B5CF6',
    bg: 'rgba(139,92,246,0.12)',
    border: 'rgba(139,92,246,0.25)',
    x: '-62%',
    y: '68%',
    delay: 0.7,
    duration: 7,
  },
  {
    id: 'analytics',
    icon: BarChart3,
    label: 'Productivity',
    value: '+340% boost',
    color: '#06B6D4',
    bg: 'rgba(6,182,212,0.1)',
    border: 'rgba(6,182,212,0.22)',
    x: '60%',
    y: '72%',
    delay: 1.8,
    duration: 5.8,
  },
]

/* ── Central illustration cards ────────────────────────────── */
const AGENT_ITEMS = [
  { icon: FileText, label: 'Doc Analysis',  color: '#3B82F6' },
  { icon: Mail,     label: 'Email Summary', color: '#8B5CF6' },
  { icon: Calendar, label: 'Scheduling',    color: '#06B6D4' },
  { icon: Zap,      label: 'Automation',    color: '#4ADE80' },
  { icon: Activity, label: 'Monitoring',    color: '#F59E0B' },
]

/* ── Stats ──────────────────────────────────────────────────── */
const STATS = [
  { value: '10k+', label: 'Active Users',     color: '#3B82F6' },
  { value: '2M+',  label: 'Tasks Automated',  color: '#8B5CF6' },
  { value: '99.9%',label: 'Uptime SLA',       color: '#06B6D4' },
  { value: '340%', label: 'Avg Productivity', color: '#4ADE80' },
]

/* ── FloatingCard ───────────────────────────────────────────── */
function FloatingCard({ icon: Icon, label, value, color, bg, border, x, y, delay, duration }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
      transition={{
        opacity: { delay: delay + 0.6, duration: 0.5 },
        scale:   { delay: delay + 0.6, duration: 0.5 },
        y: { delay: delay + 1, duration, repeat: Infinity, ease: 'easeInOut' },
      }}
      className="absolute hidden lg:flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl"
      style={{
        left: '50%', top: '50%',
        transform: `translate(${x}, calc(-50% + ${y}))`,
        maxWidth: 'calc(50% + 120px)',
        background: bg,
        border: `1px solid ${border}`,
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: `0 8px 32px rgba(0,0,0,0.3), 0 0 0 1px ${border} inset`,
        zIndex: 10,
        whiteSpace: 'nowrap',
      }}
    >
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: `${color}22`, boxShadow: `0 0 12px ${color}44` }}
      >
        <Icon size={14} style={{ color }} />
      </div>
      <div>
        <p className="text-[10px] font-medium" style={{ color: '#64748B' }}>{label}</p>
        <p className="text-xs font-bold" style={{ color }}>{value}</p>
      </div>
      {/* Pulse dot */}
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ background: color, boxShadow: `0 0 6px ${color}`, animation: 'pulse-glow 2s infinite' }}
      />
    </motion.div>
  )
}

/* ── Central Orb Illustration ───────────────────────────────── */
function CentralOrb() {
  return (
    <div className="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto" style={{ isolation: 'isolate' }}>
      {/* Outer ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 rounded-full"
        style={{ border: '1px dashed rgba(59,130,246,0.2)' }}
      />
      {/* Middle ring */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-6 rounded-full"
        style={{ border: '1px dashed rgba(139,92,246,0.2)' }}
      />

      {/* Orbiting dots on outer ring */}
      {[0, 72, 144, 216, 288].map((deg, i) => (
        <motion.div
          key={i}
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0"
          style={{ transformOrigin: 'center' }}
        >
          <div
            className="absolute w-2 h-2 rounded-full"
            style={{
              background: ['#3B82F6','#8B5CF6','#06B6D4','#4ADE80','#F59E0B'][i],
              boxShadow: `0 0 8px ${['#3B82F6','#8B5CF6','#06B6D4','#4ADE80','#F59E0B'][i]}`,
              top: '50%',
              left: '50%',
              transform: `rotate(${deg}deg) translateX(128px) translate(-50%, -50%)`,
            }}
          />
        </motion.div>
      ))}

      {/* Core glow */}
      <div
        className="absolute inset-12 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(59,130,246,0.25) 0%, rgba(139,92,246,0.15) 50%, transparent 70%)',
          boxShadow: '0 0 60px rgba(59,130,246,0.3), 0 0 120px rgba(139,92,246,0.15)',
        }}
      />

      {/* Center icon */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2))',
            border: '1px solid rgba(59,130,246,0.3)',
            backdropFilter: 'blur(12px)',
            boxShadow: '0 0 40px rgba(59,130,246,0.25)',
          }}
        >
          <Brain size={36} style={{ color: '#60A5FA' }} />
        </motion.div>
      </div>

      {/* Agent item cards around orb */}
      {AGENT_ITEMS.map(({ icon: Icon, label, color }, i) => {
        const angle = (i / AGENT_ITEMS.length) * 2 * Math.PI - Math.PI / 2
        const r = 108
        const cx = Math.cos(angle) * r
        const cy = Math.sin(angle) * r
        return (
          <motion.div
            key={label}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8 + i * 0.12, type: 'spring', stiffness: 300, damping: 20 }}
            className="absolute flex flex-col items-center gap-1"
            style={{
              left: '50%',
              top: '50%',
              transform: `translate(calc(-50% + ${cx}px), calc(-50% + ${cy}px))`,
            }}
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: `${color}18`,
                border: `1px solid ${color}33`,
                backdropFilter: 'blur(8px)',
                boxShadow: `0 0 16px ${color}22`,
              }}
            >
              <Icon size={16} style={{ color }} />
            </div>
            <span className="text-[9px] font-semibold" style={{ color: '#475569', whiteSpace: 'nowrap' }}>{label}</span>
          </motion.div>
        )
      })}
    </div>
  )
}

/* ── HeroSection ────────────────────────────────────────────── */
export default function HeroSection() {
  const typed = useTypingEffect()
  const containerRef = useRef(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const orbX = useTransform(mouseX, [-1, 1], [-30, 30])
  const orbY = useTransform(mouseY, [-1, 1], [-20, 20])
  const orbX2 = useTransform(mouseX, [-1, 1], [20, -20])
  const orbY2 = useTransform(mouseY, [-1, 1], [15, -15])

  const handleMouseMove = (e) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    mouseX.set(((e.clientX - rect.left) / rect.width) * 2 - 1)
    mouseY.set(((e.clientY - rect.top) / rect.height) * 2 - 1)
  }

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      /* FIX: overflow-hidden clips the absolute parallax orb divs (600px/500px)
         and the FloatingCards whose translateX values exceed the viewport width */
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden w-full max-w-full px-6"
      style={{ paddingTop: 80, paddingBottom: 80 }}
    >
      {/* ── Animated gradient orbs (parallax) ── */}
      <motion.div
        style={{ x: orbX, y: orbY }}
        className="absolute pointer-events-none"
        transition={{ type: 'spring', stiffness: 60, damping: 20 }}
        aria-hidden
      >
        <div
          className="w-[600px] h-[600px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 65%)',
            filter: 'blur(40px)',
            transform: 'translate(-30%, -40%)',
          }}
        />
      </motion.div>

      <motion.div
        style={{ x: orbX2, y: orbY2 }}
        className="absolute pointer-events-none"
        transition={{ type: 'spring', stiffness: 50, damping: 20 }}
        aria-hidden
      >
        <div
          className="w-[500px] h-[500px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 65%)',
            filter: 'blur(40px)',
            transform: 'translate(20%, 10%)',
          }}
        />
      </motion.div>

      <div
        className="absolute pointer-events-none"
        style={{
          bottom: '-10%', left: '50%', transform: 'translateX(-50%)',
          width: 400, height: 400,
          background: 'radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 65%)',
          filter: 'blur(40px)',
        }}
        aria-hidden
      />

      {/* ── Grid pattern overlay ── */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
        aria-hidden
      />

      {/* ── Content ── */}
      <div className="relative z-10 w-full max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">

          {/* Left — Text */}
          <div className="text-center lg:text-left">

            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full text-xs font-semibold"
              style={{
                background: 'rgba(59,130,246,0.1)',
                border: '1px solid rgba(59,130,246,0.25)',
                color: '#60A5FA',
              }}
            >
              <motion.span
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              >
                <Sparkles size={12} />
              </motion.span>
              Powered by Autonomous AI · v2.0
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              className="font-black leading-[1.06] tracking-tight mb-4"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 3.6rem)', letterSpacing: '-0.04em' }}
            >
              <span
                style={{
                  background: 'linear-gradient(135deg, #F1F5F9 0%, #3B82F6 40%, #8B5CF6 70%, #06B6D4 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Autonomous AI Agents
              </span>
              <br />
              <span style={{ color: '#F1F5F9' }}>&amp; Productivity</span>
            </motion.h1>

            {/* Typing line */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="flex items-center gap-2 mb-5 lg:justify-start justify-center"
            >
              <Zap size={14} style={{ color: '#F59E0B', flexShrink: 0 }} />
              <span className="text-sm font-semibold" style={{ color: '#94A3B8' }}>
                AI that can{' '}
                <span
                  style={{
                    background: 'linear-gradient(90deg, #3B82F6, #8B5CF6)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {typed}
                </span>
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity }}
                  style={{ color: '#3B82F6', marginLeft: 1 }}
                >
                  |
                </motion.span>
              </span>
            </motion.div>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.6 }}
              className="text-sm leading-relaxed mb-8 max-w-lg lg:mx-0 mx-auto"
              style={{ color: '#64748B' }}
            >
              An AI-powered platform where multiple autonomous agents collaborate to automate tasks,
              manage schedules, analyze documents, summarize emails, and improve productivity.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.5 }}
              className="flex items-center gap-3 flex-wrap lg:justify-start justify-center mb-10"
            >
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Link to="/dashboard" style={{ textDecoration: 'none' }}>
                  <button
                    className="btn btn-gradient"
                    style={{ padding: '11px 24px', fontSize: '14px', fontWeight: 700, gap: 8 }}
                  >
                    Get Started
                    <motion.span
                      animate={{ x: [0, 4, 0] }}
                      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <ArrowRight size={15} />
                    </motion.span>
                  </button>
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Link to="/dashboard" style={{ textDecoration: 'none' }}>
                  <button
                    className="btn btn-ghost"
                    style={{ padding: '11px 24px', fontSize: '14px', fontWeight: 600, gap: 8 }}
                  >
                    <LayoutDashboard size={15} />
                    Explore Dashboard
                  </button>
                </Link>
              </motion.div>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="flex items-center gap-4 flex-wrap lg:justify-start justify-center"
            >
              {['No credit card', 'Free 14-day trial', 'Cancel anytime'].map((text) => (
                <div key={text} className="flex items-center gap-1.5">
                  <CheckCircle2 size={12} style={{ color: '#4ADE80' }} />
                  <span className="text-xs" style={{ color: '#475569' }}>{text}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right — Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
            className="relative flex items-center justify-center overflow-hidden"
            style={{ minHeight: 340 }}
          >
            {/* Floating cards */}
            {FLOAT_CARDS.map((card) => (
              <FloatingCard key={card.id} {...card} />
            ))}

            {/* Central orb */}
            <CentralOrb />
          </motion.div>
        </div>

        {/* ── Stats row ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.6 }}
          className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4"
        >
          {STATS.map(({ value, label, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.08, duration: 0.5 }}
              className="glass-elevated text-center py-5 px-4 rounded-2xl group hover-lift"
            >
              <p
                className="text-2xl font-black mb-1"
                style={{
                  background: `linear-gradient(135deg, ${color}, ${color}99)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  letterSpacing: '-0.03em',
                }}
              >
                {value}
              </p>
              <p className="text-xs font-medium" style={{ color: '#475569' }}>{label}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
