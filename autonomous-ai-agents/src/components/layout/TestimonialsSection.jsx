import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import { Star, Quote, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'

const TESTIMONIALS = [
  {
    id: 1,
    name: 'Sarah Mitchell',
    role: 'Head of Operations',
    company: 'TechFlow Inc.',
    avatar: 'SM',
    avatarColor: '#3B82F6',
    avatarBg: 'rgba(59,130,246,0.15)',
    stars: 5,
    review:
      'This platform completely transformed how our team operates. The AI agents handle scheduling, emails, and research autonomously — we saved over 30 hours a week in the first month alone.',
    metric: '30hrs/week saved',
    metricColor: '#3B82F6',
  },
  {
    id: 2,
    name: 'James Okafor',
    role: 'CTO',
    company: 'NovaSystems',
    avatar: 'JO',
    avatarColor: '#8B5CF6',
    avatarBg: 'rgba(139,92,246,0.15)',
    stars: 5,
    review:
      'The Document Analyzer and Knowledge Base agents are game-changers. Our engineers spend zero time on manual documentation now. The AI orchestration is genuinely impressive — it feels like having 10 extra team members.',
    metric: '10x faster docs',
    metricColor: '#8B5CF6',
  },
  {
    id: 3,
    name: 'Priya Sharma',
    role: 'Product Manager',
    company: 'Launchpad AI',
    avatar: 'PS',
    avatarColor: '#06B6D4',
    avatarBg: 'rgba(6,182,212,0.15)',
    stars: 5,
    review:
      'I was skeptical at first, but the Recommendation Agent alone paid for the entire subscription. It surfaces insights I would have missed and proactively flags risks before they become problems.',
    metric: '340% productivity',
    metricColor: '#06B6D4',
  },
  {
    id: 4,
    name: 'Lucas Fernandez',
    role: 'Founder & CEO',
    company: 'Orbit Ventures',
    avatar: 'LF',
    avatarColor: '#4ADE80',
    avatarBg: 'rgba(74,222,128,0.15)',
    stars: 5,
    review:
      'Running a startup means wearing every hat. These AI agents let me delegate entire workflows — research, scheduling, email — and focus on what actually moves the needle. Absolutely indispensable.',
    metric: '5 agents deployed',
    metricColor: '#4ADE80',
  },
  {
    id: 5,
    name: 'Aiko Tanaka',
    role: 'VP of Engineering',
    company: 'Synapse Labs',
    avatar: 'AT',
    avatarColor: '#F59E0B',
    avatarBg: 'rgba(245,158,11,0.15)',
    stars: 5,
    review:
      'The Meeting Assistant agent is phenomenal. It transcribes, summarizes, and sends action items before I even leave the call. Our team alignment has never been better and follow-through is up 60%.',
    metric: '60% better follow-through',
    metricColor: '#F59E0B',
  },
  {
    id: 6,
    name: 'Elena Rossi',
    role: 'Chief of Staff',
    company: 'Meridian Group',
    avatar: 'ER',
    avatarColor: '#EC4899',
    avatarBg: 'rgba(236,72,153,0.15)',
    stars: 5,
    review:
      'Managing a C-suite calendar used to be a full-time job. The Schedule Planning Agent handles conflicts, rescheduling, and prep briefs automatically. I now focus on strategy instead of logistics.',
    metric: '20hrs/week reclaimed',
    metricColor: '#EC4899',
  },
]

function StarRating({ count }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.06, type: 'spring', stiffness: 400, damping: 20 }}
        >
          <Star
            size={13}
            fill={i < count ? '#F59E0B' : 'transparent'}
            style={{ color: i < count ? '#F59E0B' : '#334155' }}
          />
        </motion.div>
      ))}
    </div>
  )
}

function TestimonialCard({ t, isActive, direction }) {
  const variants = {
    enter: (d) => ({ opacity: 0, x: d > 0 ? 60 : -60, scale: 0.96 }),
    center: { opacity: 1, x: 0, scale: 1 },
    exit:  (d) => ({ opacity: 0, x: d > 0 ? -60 : 60, scale: 0.96 }),
  }

  return (
    <motion.div
      key={t.id}
      custom={direction}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex flex-col p-7 rounded-[24px] overflow-hidden"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        boxShadow: `0 0 60px ${t.avatarColor}18, inset 0 1px 0 rgba(255,255,255,0.07)`,
        minHeight: 280,
      }}
    >
      {/* Top gradient line */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${t.avatarColor}, transparent)` }}
      />

      {/* Corner glow */}
      <div
        className="absolute top-0 right-0 w-40 h-40 pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${t.avatarColor}18 0%, transparent 70%)`,
          filter: 'blur(20px)',
          transform: 'translate(30%, -30%)',
        }}
      />

      {/* Quote icon */}
      <div
        className="absolute top-5 right-6 opacity-10"
        style={{ color: t.avatarColor }}
      >
        <Quote size={48} />
      </div>

      {/* Stars */}
      <div className="mb-4">
        <StarRating count={t.stars} />
      </div>

      {/* Review text */}
      <p
        className="text-sm leading-relaxed flex-1 mb-6 relative z-10"
        style={{ color: '#94A3B8', fontStyle: 'italic' }}
      >
        "{t.review}"
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <motion.div
            whileHover={{ scale: 1.08 }}
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-sm font-black shrink-0"
            style={{
              background: t.avatarBg,
              border: `1px solid ${t.avatarColor}33`,
              color: t.avatarColor,
              boxShadow: `0 0 16px ${t.avatarColor}22`,
            }}
          >
            {t.avatar}
          </motion.div>
          <div>
            <p className="text-sm font-bold" style={{ color: '#F1F5F9', letterSpacing: '-0.01em' }}>
              {t.name}
            </p>
            <p className="text-xs" style={{ color: '#475569' }}>
              {t.role} · {t.company}
            </p>
          </div>
        </div>

        {/* Metric badge */}
        <div
          className="px-3 py-1.5 rounded-full text-[10px] font-bold"
          style={{
            background: `${t.metricColor}12`,
            border: `1px solid ${t.metricColor}25`,
            color: t.metricColor,
            whiteSpace: 'nowrap',
          }}
        >
          {t.metric}
        </div>
      </div>
    </motion.div>
  )
}

export default function TestimonialsSection() {
  const [current, setCurrent] = useState(0)
  const [direction, setDirection] = useState(1)
  const [paused, setPaused] = useState(false)
  const ref = useRef(null)
  const inView = useInView(ref, { once: false })

  const go = (idx) => {
    setDirection(idx > current ? 1 : -1)
    setCurrent((idx + TESTIMONIALS.length) % TESTIMONIALS.length)
  }

  // Auto-advance
  useEffect(() => {
    if (paused || !inView) return
    const t = setInterval(() => {
      setDirection(1)
      setCurrent((c) => (c + 1) % TESTIMONIALS.length)
    }, 4500)
    return () => clearInterval(t)
  }, [paused, inView])

  const t = TESTIMONIALS[current]

  return (
    <section ref={ref} className="relative py-24 px-6 overflow-hidden">
      {/* FIX: background blobs used left/right: '-8%' which extended outside
          the section's overflow-hidden boundary. Changed to 0. */}
      <div className="absolute pointer-events-none" style={{ top: '20%', left: 0, width: 500, height: 500, background: 'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 65%)', filter: 'blur(60px)' }} />
      <div className="absolute pointer-events-none" style={{ bottom: '10%', right: 0, width: 500, height: 500, background: 'radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 65%)', filter: 'blur(60px)' }} />

      <div className="relative z-10 max-w-4xl mx-auto">

        {/* Header */}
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
            style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', color: '#FCD34D' }}
          >
            <Star size={11} fill="#FCD34D" style={{ color: '#FCD34D' }} />
            Trusted by 10,000+ teams worldwide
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
            What our users say
            <br />
            <span style={{
              background: 'linear-gradient(135deg, #F59E0B 0%, #EC4899 60%, #8B5CF6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              about the platform
            </span>
          </h2>

          <p className="text-sm max-w-md mx-auto" style={{ color: '#475569' }}>
            Real results from real teams using autonomous AI agents every day.
          </p>
        </motion.div>

        {/* Carousel */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="relative overflow-hidden" style={{ minHeight: 300 }}>
            <AnimatePresence custom={direction} mode="wait">
              <TestimonialCard key={t.id} t={t} direction={direction} />
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between mt-8">
            {/* Dot indicators */}
            <div className="flex items-center gap-2">
              {TESTIMONIALS.map((_, i) => (
                <motion.button
                  key={i}
                  onClick={() => go(i)}
                  animate={{
                    width: i === current ? 24 : 6,
                    background: i === current ? t.avatarColor : 'rgba(255,255,255,0.12)',
                  }}
                  transition={{ duration: 0.3 }}
                  className="h-1.5 rounded-full cursor-pointer border-none outline-none"
                  style={{ boxShadow: i === current ? `0 0 8px ${t.avatarColor}` : 'none' }}
                />
              ))}
            </div>

            {/* Arrow buttons */}
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => go(current - 1)}
                className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: '#64748B',
                }}
              >
                <ChevronLeft size={16} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => go(current + 1)}
                className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: '#64748B',
                }}
              >
                <ChevronRight size={16} />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Social proof strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-6 mt-12 pt-10"
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
        >
          {[
            { value: '10k+', label: 'Happy Users' },
            { value: '4.9★', label: 'Avg Rating' },
            { value: '99%',  label: 'Satisfaction' },
            { value: '2M+',  label: 'Tasks Automated' },
          ].map(({ value, label }) => (
            <div key={label} className="text-center">
              <p className="text-lg font-black" style={{
                background: 'linear-gradient(135deg, #F1F5F9, #94A3B8)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                letterSpacing: '-0.03em',
              }}>{value}</p>
              <p className="text-[10px] font-medium mt-0.5" style={{ color: '#334155' }}>{label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
