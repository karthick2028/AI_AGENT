import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Zap, ArrowUpRight, ExternalLink } from 'lucide-react'

const LINKS = {
  Product: [
    { label: 'Features',   to: '/#features' },
    { label: 'AI Agents',  to: '/agents'    },
    { label: 'Dashboard',  to: '/dashboard' },
    { label: 'Analytics',  to: '/analytics' },
    { label: 'Pricing',    to: '/#pricing'  },
  ],
  Company: [
    { label: 'About',      to: '/#about'   },
    { label: 'Blog',       to: '/#blog'    },
    { label: 'Careers',    to: '/#careers', badge: 'Hiring' },
    { label: 'Press',      to: '/#press'   },
    { label: 'Contact',    to: '/#contact' },
  ],
  Resources: [
    { label: 'Documentation', to: '/#docs'      },
    { label: 'API Reference',  to: '/#api'       },
    { label: 'Changelog',      to: '/#changelog' },
    { label: 'Status',         to: '/#status', badge: '99.9%' },
    { label: 'Community',      to: '/#community' },
  ],
}

// SVG icons for social platforms (lucide doesn't include brand icons)
const GH = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
const TW = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
const LI = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
const YT = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>

const SOCIALS = [
  { icon: GH, href: 'https://github.com',   label: 'GitHub',   color: '#F1F5F9' },
  { icon: TW, href: 'https://twitter.com',  label: 'Twitter',  color: '#1DA1F2' },
  { icon: LI, href: 'https://linkedin.com', label: 'LinkedIn', color: '#0A66C2' },
  { icon: YT, href: 'https://youtube.com',  label: 'YouTube',  color: '#FF0000' },
]

const BADGE_STYLE = {
  Hiring: { bg: 'rgba(74,222,128,0.12)',  color: '#4ADE80', border: 'rgba(74,222,128,0.25)'  },
  '99.9%':{ bg: 'rgba(59,130,246,0.12)', color: '#60A5FA', border: 'rgba(59,130,246,0.25)' },
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } }
const item = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] } },
}

export default function FooterSection() {
  return (
    <footer className="relative overflow-hidden" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
      {/* Top gradient line */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, #3B82F6 30%, #8B5CF6 60%, #06B6D4 80%, transparent)' }} />

      {/* Background blobs */}
      <div className="absolute pointer-events-none" style={{ top: 0, left: '20%', width: 400, height: 300, background: 'radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 65%)', filter: 'blur(60px)' }} />
      <div className="absolute pointer-events-none" style={{ top: 0, right: '20%', width: 400, height: 300, background: 'radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 65%)', filter: 'blur(60px)' }} />

      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-16 pb-8">

        {/* ── Main grid ── */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10 mb-14"
        >
          {/* Brand column */}
          <motion.div variants={item} className="col-span-2 lg:col-span-2">
            {/* Logo */}
            <Link to="/" className="inline-flex items-center gap-3 mb-5 group" style={{ textDecoration: 'none' }}>
              <motion.div
                whileHover={{ scale: 1.1, rotate: 8 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 60%, #06B6D4 100%)',
                  boxShadow: '0 0 16px rgba(59,130,246,0.4)',
                }}
              >
                <Zap size={17} className="text-white" fill="white" />
              </motion.div>
              <div className="flex flex-col leading-none">
                <span
                  className="text-sm font-black"
                  style={{
                    background: 'linear-gradient(135deg, #F1F5F9, #3B82F6, #8B5CF6)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    letterSpacing: '-0.02em',
                  }}
                >
                  Autonomous AI
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-widest mt-0.5" style={{ color: '#334155' }}>
                  &amp; Productivity
                </span>
              </div>
            </Link>

            <p className="text-xs leading-relaxed mb-6 max-w-xs" style={{ color: '#475569' }}>
              An AI-powered platform where multiple autonomous agents collaborate to automate tasks,
              manage schedules, and supercharge your productivity.
            </p>

            {/* Social icons */}
            <div className="flex items-center gap-2">
              {SOCIALS.map(({ icon: Icon, href, label, color }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  whileHover={{ scale: 1.12, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#475569',
                    transition: 'color 0.2s, border-color 0.2s, box-shadow 0.2s',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = color
                    e.currentTarget.style.borderColor = `${color}44`
                    e.currentTarget.style.boxShadow = `0 0 12px ${color}33`
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#475569'
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <Icon size={14} />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([group, links]) => (
            <motion.div key={group} variants={item}>
              <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: '#334155', letterSpacing: '0.1em' }}>
                {group}
              </p>
              <ul className="flex flex-col gap-2.5">
                {links.map(({ label, to, badge }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      className="group inline-flex items-center gap-2 text-xs font-medium"
                      style={{ color: '#475569', textDecoration: 'none', transition: 'color 0.2s' }}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#94A3B8' }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#475569' }}
                    >
                      <motion.span
                        whileHover={{ x: 2 }}
                        transition={{ duration: 0.15 }}
                      >
                        {label}
                      </motion.span>
                      {badge && (
                        <span
                          className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{
                            background: BADGE_STYLE[badge]?.bg,
                            color: BADGE_STYLE[badge]?.color,
                            border: `1px solid ${BADGE_STYLE[badge]?.border}`,
                          }}
                        >
                          {badge}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Newsletter strip ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl mb-10"
          style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.06)',
            backdropFilter: 'blur(20px)',
          }}
        >
          <div>
            <p className="text-sm font-bold" style={{ color: '#F1F5F9' }}>Stay in the loop</p>
            <p className="text-xs mt-0.5" style={{ color: '#475569' }}>Get product updates, AI insights, and tips — no spam.</p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="email"
              placeholder="your@email.com"
              className="ai-input"
              style={{ maxWidth: 220, fontSize: 12.5, padding: '8px 12px' }}
            />
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="btn btn-gradient shrink-0"
              style={{ padding: '8px 16px', fontSize: 12.5, fontWeight: 600, gap: 5 }}
            >
              Subscribe <ArrowUpRight size={12} />
            </motion.button>
          </div>
        </motion.div>

        {/* ── Bottom bar ── */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6"
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
        >
          <p className="text-[11px]" style={{ color: '#1E293B' }}>
            © {new Date().getFullYear()} Autonomous AI Agents. All rights reserved.
          </p>

          <div className="flex items-center gap-5">
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((label) => (
              <Link
                key={label}
                to="/#"
                className="text-[11px] font-medium"
                style={{ color: '#1E293B', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#475569' }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#1E293B' }}
              >
                {label}
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </footer>
  )
}
