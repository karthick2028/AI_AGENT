import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Zap, Calendar, Mail, FileText, Database,
  Search, BarChart3, Users, Bell, Lightbulb, Sparkles,
} from 'lucide-react'

const FEATURES = [
  {
    icon: Zap,
    title: 'AI Task Automation',
    desc: 'Deploy intelligent agents that autonomously execute multi-step workflows, eliminating repetitive work and freeing your team for high-value decisions.',
    color: '#3B82F6',
    gradient: 'linear-gradient(135deg, #3B82F6, #60A5FA)',
    glow: 'rgba(59,130,246,0.35)',
    bg: 'rgba(59,130,246,0.07)',
    tag: 'Core',
  },
  {
    icon: Calendar,
    title: 'Smart Scheduling',
    desc: 'AI-powered calendar management that learns your preferences, resolves conflicts, and optimizes your day for peak productivity.',
    color: '#8B5CF6',
    gradient: 'linear-gradient(135deg, #8B5CF6, #A78BFA)',
    glow: 'rgba(139,92,246,0.35)',
    bg: 'rgba(139,92,246,0.07)',
    tag: 'Popular',
  },
  {
    icon: Mail,
    title: 'Email Assistant',
    desc: 'Automatically summarize, categorize, and draft replies to emails. Never miss an important message with intelligent priority filtering.',
    color: '#06B6D4',
    gradient: 'linear-gradient(135deg, #06B6D4, #22D3EE)',
    glow: 'rgba(6,182,212,0.35)',
    bg: 'rgba(6,182,212,0.07)',
    tag: 'New',
  },
  {
    icon: FileText,
    title: 'Document Analyzer',
    desc: 'Extract insights, summaries, and action items from PDFs, reports, and contracts in seconds using advanced NLP models.',
    color: '#4ADE80',
    gradient: 'linear-gradient(135deg, #4ADE80, #86EFAC)',
    glow: 'rgba(74,222,128,0.35)',
    bg: 'rgba(74,222,128,0.07)',
    tag: 'Core',
  },
  {
    icon: Database,
    title: 'Knowledge Base',
    desc: 'Build a living, searchable knowledge repository that agents continuously update with learnings from every task and interaction.',
    color: '#F59E0B',
    gradient: 'linear-gradient(135deg, #F59E0B, #FCD34D)',
    glow: 'rgba(245,158,11,0.35)',
    bg: 'rgba(245,158,11,0.07)',
    tag: 'Core',
  },
  {
    icon: Search,
    title: 'Research Assistant',
    desc: 'Conduct deep web research, synthesize findings from multiple sources, and deliver structured reports on any topic instantly.',
    color: '#EC4899',
    gradient: 'linear-gradient(135deg, #EC4899, #F9A8D4)',
    glow: 'rgba(236,72,153,0.35)',
    bg: 'rgba(236,72,153,0.07)',
    tag: 'Popular',
  },
  {
    icon: BarChart3,
    title: 'Productivity Analytics',
    desc: 'Real-time dashboards tracking agent performance, task completion rates, time saved, and ROI across your entire organization.',
    color: '#3B82F6',
    gradient: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
    glow: 'rgba(59,130,246,0.35)',
    bg: 'rgba(59,130,246,0.07)',
    tag: 'Core',
  },
  {
    icon: Users,
    title: 'Meeting Assistant',
    desc: 'Auto-transcribe meetings, generate summaries, extract action items, and send follow-ups — all without lifting a finger.',
    color: '#06B6D4',
    gradient: 'linear-gradient(135deg, #06B6D4, #8B5CF6)',
    glow: 'rgba(6,182,212,0.35)',
    bg: 'rgba(6,182,212,0.07)',
    tag: 'New',
  },
  {
    icon: Bell,
    title: 'Smart Notifications',
    desc: 'Context-aware alerts that surface only what matters, filtered by urgency and relevance so you stay focused without distraction.',
    color: '#4ADE80',
    gradient: 'linear-gradient(135deg, #4ADE80, #06B6D4)',
    glow: 'rgba(74,222,128,0.35)',
    bg: 'rgba(74,222,128,0.07)',
    tag: 'Core',
  },
  {
    icon: Lightbulb,
    title: 'AI Recommendations',
    desc: 'Proactive suggestions powered by behavioral analysis — optimize workflows, predict bottlenecks, and surface opportunities before they arise.',
    color: '#F59E0B',
    gradient: 'linear-gradient(135deg, #F59E0B, #EC4899)',
    glow: 'rgba(245,158,11,0.35)',
    bg: 'rgba(245,158,11,0.07)',
    tag: 'Popular',
  },
]

const TAG_STYLES = {
  Core:    { bg: 'rgba(59,130,246,0.12)',  color: '#60A5FA',  border: 'rgba(59,130,246,0.25)'  },
  Popular: { bg: 'rgba(139,92,246,0.12)', color: '#A78BFA', border: 'rgba(139,92,246,0.25)' },
  New:     { bg: 'rgba(74,222,128,0.12)', color: '#4ADE80', border: 'rgba(74,222,128,0.25)' },
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}

const cardVariant = {
  hidden: { opacity: 0, y: 32, scale: 0.97 },
  show:   { opacity: 1, y: 0,  scale: 1, transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] } },
}

/* ── Animated border card ───────────────────────────────────── */
function FeatureCard({ icon: Icon, title, desc, color, gradient, glow, bg, tag }) {
  const [hovered, setHovered] = useState(false)
  const tagStyle = TAG_STYLES[tag]

  return (
    <motion.div
      variants={cardVariant}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative group cursor-default"
      style={{ borderRadius: 20 }}
    >
      {/* Animated gradient border */}
      <motion.div
        className="absolute inset-0 rounded-[20px] pointer-events-none"
        animate={{
          opacity: hovered ? 1 : 0,
          background: hovered
            ? `conic-gradient(from 0deg, ${color}00, ${color}, ${color}00, ${color}00)`
            : 'none',
        }}
        transition={{ duration: 0.4 }}
        style={{ padding: 1, borderRadius: 20 }}
      />

      {/* Outer glow on hover */}
      <motion.div
        className="absolute inset-0 rounded-[20px] pointer-events-none"
        animate={{
          boxShadow: hovered
            ? `0 0 40px ${glow}, 0 0 80px ${glow.replace('0.35', '0.12')}`
            : '0 0 0px transparent',
        }}
        transition={{ duration: 0.35 }}
      />

      {/* Card body */}
      <motion.div
        className="relative h-full flex flex-col p-6 rounded-[20px] overflow-hidden"
        animate={{
          background: hovered
            ? `linear-gradient(145deg, ${bg.replace('0.07', '0.12')}, rgba(255,255,255,0.03))`
            : 'rgba(255,255,255,0.03)',
          borderColor: hovered ? `${color}44` : 'rgba(255,255,255,0.07)',
          y: hovered ? -4 : 0,
        }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        style={{
          border: '1px solid rgba(255,255,255,0.07)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
        }}
      >
        {/* Top shimmer line */}
        <motion.div
          className="absolute top-0 left-0 right-0 h-px"
          animate={{
            background: hovered
              ? gradient
              : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)',
            opacity: hovered ? 1 : 0.5,
          }}
          transition={{ duration: 0.3 }}
        />

        {/* Header row */}
        <div className="flex items-start justify-between mb-5">
          {/* Icon */}
          <motion.div
            animate={{
              scale: hovered ? 1.1 : 1,
              boxShadow: hovered ? `0 0 24px ${glow}` : `0 0 0px transparent`,
            }}
            transition={{ duration: 0.3 }}
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
            style={{ background: bg, border: `1px solid ${color}22` }}
          >
            <motion.div
              animate={{ rotate: hovered ? [0, -8, 8, 0] : 0 }}
              transition={{ duration: 0.5 }}
            >
              <Icon size={22} style={{ color }} />
            </motion.div>
          </motion.div>

          {/* Tag badge */}
          <span
            className="text-[10px] font-bold px-2.5 py-1 rounded-full"
            style={{
              background: tagStyle.bg,
              color: tagStyle.color,
              border: `1px solid ${tagStyle.border}`,
              letterSpacing: '0.04em',
            }}
          >
            {tag}
          </span>
        </div>

        {/* Title */}
        <motion.h3
          animate={{ color: hovered ? '#F1F5F9' : '#CBD5E1' }}
          transition={{ duration: 0.2 }}
          className="text-sm font-bold mb-2.5 leading-snug"
          style={{ letterSpacing: '-0.01em' }}
        >
          {title}
        </motion.h3>

        {/* Description */}
        <p className="text-xs leading-relaxed flex-1" style={{ color: '#475569' }}>
          {desc}
        </p>

        {/* Bottom learn more */}
        <motion.div
          animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 6 }}
          transition={{ duration: 0.25 }}
          className="flex items-center gap-1.5 mt-4 pt-4"
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
        >
          <span className="text-xs font-semibold" style={{ color }}>
            Learn more
          </span>
          <motion.span
            animate={{ x: hovered ? 3 : 0 }}
            transition={{ duration: 0.2 }}
            style={{ color, fontSize: 14, lineHeight: 1 }}
          >
            →
          </motion.span>
        </motion.div>

        {/* Corner glow dot */}
        <motion.div
          className="absolute bottom-4 right-4 w-1.5 h-1.5 rounded-full"
          animate={{
            background: hovered ? color : 'rgba(255,255,255,0.1)',
            boxShadow: hovered ? `0 0 8px ${color}` : 'none',
          }}
          transition={{ duration: 0.3 }}
        />
      </motion.div>
    </motion.div>
  )
}

/* ── Section header ─────────────────────────────────────────── */
function SectionHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      className="text-center mb-14"
    >
      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="inline-flex items-center gap-2 mb-5 px-4 py-1.5 rounded-full text-xs font-semibold"
        style={{
          background: 'rgba(139,92,246,0.1)',
          border: '1px solid rgba(139,92,246,0.25)',
          color: '#A78BFA',
        }}
      >
        <Sparkles size={11} />
        Powered by 10+ AI Capabilities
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
        Everything your team needs
        <br />
        <span
          style={{
            background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #06B6D4 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          to move at AI speed
        </span>
      </h2>

      <p className="text-sm max-w-xl mx-auto leading-relaxed" style={{ color: '#475569' }}>
        A unified platform where autonomous agents handle the heavy lifting — so your team
        focuses on strategy, creativity, and growth.
      </p>

      {/* Decorative line */}
      <div className="flex items-center justify-center gap-3 mt-6">
        <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.4))' }} />
        <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#3B82F6', boxShadow: '0 0 8px #3B82F6' }} />
        <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, rgba(139,92,246,0.4), transparent)' }} />
      </div>
    </motion.div>
  )
}

/* ── FeaturesSection ────────────────────────────────────────── */
export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="relative py-24 px-6 overflow-hidden"
    >
      {/* FIX: background blobs used left/right: '-5%' which extended outside
          the section's overflow-hidden boundary on narrow viewports.
          Changed to 0 — visual effect is identical, no overflow. */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: '10%', left: 0,
          width: 500, height: 500,
          background: 'radial-gradient(circle, rgba(59,130,246,0.07) 0%, transparent 65%)',
          filter: 'blur(60px)',
        }}
        aria-hidden
      />
      <div
        className="absolute pointer-events-none"
        style={{
          bottom: '10%', right: 0,
          width: 500, height: 500,
          background: 'radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 65%)',
          filter: 'blur(60px)',
        }}
        aria-hidden
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        <SectionHeader />

        {/* Grid */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-40px' }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          {FEATURES.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </motion.div>

        {/* Bottom CTA strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-4 text-center"
        >
          <p className="text-sm" style={{ color: '#475569' }}>
            All features included in every plan. No hidden limits.
          </p>
          <div className="flex items-center gap-4">
            {['10 AI Agents', '2M+ Tasks/mo', '99.9% SLA'].map((item) => (
              <div key={item} className="flex items-center gap-1.5">
                <div className="w-1 h-1 rounded-full" style={{ background: '#3B82F6' }} />
                <span className="text-xs font-semibold" style={{ color: '#64748B' }}>{item}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
