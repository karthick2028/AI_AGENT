import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Minus, HelpCircle, Zap } from 'lucide-react'

const FAQS = [
  {
    id: 1,
    category: 'Getting Started',
    question: 'What exactly are autonomous AI agents?',
    answer:
      'Autonomous AI agents are intelligent software programs that can perceive their environment, make decisions, and take actions to achieve specific goals — without constant human supervision. Each agent in our platform specializes in a domain (email, scheduling, research, etc.) and collaborates with other agents to complete complex multi-step workflows on your behalf.',
    color: '#3B82F6',
  },
  {
    id: 2,
    category: 'Getting Started',
    question: 'How quickly can I get started?',
    answer:
      'You can have your first agent running in under 5 minutes. Sign up, connect your tools (Google Workspace, Outlook, Slack, etc.), and activate the agents you need. Our onboarding wizard guides you through each step, and most users see measurable productivity gains within the first 24 hours.',
    color: '#8B5CF6',
  },
  {
    id: 3,
    category: 'Features',
    question: 'Which AI models power the agents?',
    answer:
      'Our platform is model-agnostic. By default, agents use GPT-4o and Claude 3.5 Sonnet for reasoning tasks, with specialized models for document parsing, speech transcription, and embeddings. Enterprise plans allow you to connect your own fine-tuned models or private deployments via API.',
    color: '#06B6D4',
  },
  {
    id: 4,
    category: 'Features',
    question: 'Can agents work together on the same task?',
    answer:
      'Absolutely — multi-agent collaboration is the core of our platform. When you submit a goal, the Task Management Agent breaks it into subtasks and delegates each to the most capable specialist agent. They share context through the Knowledge Base Agent, hand off results, and the Progress Agent monitors the entire pipeline in real-time.',
    color: '#4ADE80',
  },
  {
    id: 5,
    category: 'Security',
    question: 'How is my data protected?',
    answer:
      'All data is encrypted in transit (TLS 1.3) and at rest (AES-256). We are SOC 2 Type II certified and GDPR compliant. Agents operate in isolated sandboxes and never share data between organizations. You can also enable a zero-data-retention mode where no conversation or task data is stored after execution.',
    color: '#F59E0B',
  },
  {
    id: 6,
    category: 'Security',
    question: 'Do agents have access to my entire inbox and calendar?',
    answer:
      'Agents only access what you explicitly grant. During setup, you choose the exact permissions for each agent — read-only vs. read-write, specific folders, specific calendars. You can revoke access at any time from the Settings panel, and all permission changes are logged in the audit trail.',
    color: '#EC4899',
  },
  {
    id: 7,
    category: 'Pricing',
    question: 'Is there a free trial?',
    answer:
      'Yes — every new account includes a 14-day free trial with full access to all 10 agents, unlimited tasks, and all integrations. No credit card required to start. After the trial, you can choose a plan that fits your team size, or continue on our generous free tier with 3 agents and 500 tasks per month.',
    color: '#3B82F6',
  },
  {
    id: 8,
    category: 'Pricing',
    question: 'Can I cancel or change my plan at any time?',
    answer:
      'Yes, completely. You can upgrade, downgrade, or cancel your subscription at any time from your account settings — no lock-in contracts, no cancellation fees. If you cancel, you retain access until the end of your current billing period, and we export all your data in standard formats.',
    color: '#8B5CF6',
  },
  {
    id: 9,
    category: 'Integrations',
    question: 'What tools and apps do the agents integrate with?',
    answer:
      'We support 100+ integrations including Google Workspace, Microsoft 365, Slack, Notion, Jira, Salesforce, HubSpot, Zoom, GitHub, and more. Agents can also interact with any tool that has a REST API via our custom integration builder. Native integrations are added weekly based on user requests.',
    color: '#06B6D4',
  },
  {
    id: 10,
    category: 'Support',
    question: 'What kind of support is available?',
    answer:
      'All plans include access to our documentation, community forum, and AI-powered support chat. Pro plans add email support with a 4-hour SLA. Enterprise plans include a dedicated customer success manager, priority phone support, custom onboarding, and SLA guarantees up to 99.99% uptime.',
    color: '#4ADE80',
  },
]

const CATEGORIES = ['All', ...Array.from(new Set(FAQS.map((f) => f.category)))]

function FAQItem({ faq, isOpen, onToggle, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="relative overflow-hidden rounded-2xl"
      style={{
        background: isOpen
          ? `linear-gradient(145deg, ${faq.color}0d, rgba(255,255,255,0.02))`
          : 'rgba(255,255,255,0.02)',
        border: `1px solid ${isOpen ? faq.color + '33' : 'rgba(255,255,255,0.06)'}`,
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        transition: 'background 0.3s ease, border-color 0.3s ease',
        boxShadow: isOpen ? `0 0 30px ${faq.color}12` : 'none',
      }}
    >
      {/* Top shimmer when open */}
      <motion.div
        className="absolute top-0 left-0 right-0 h-px pointer-events-none"
        animate={{ opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{ background: `linear-gradient(90deg, transparent, ${faq.color}, transparent)` }}
      />

      {/* Question row */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
        style={{ cursor: 'pointer', background: 'transparent', border: 'none', outline: 'none' }}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {/* Color dot */}
          <motion.div
            animate={{
              background: isOpen ? faq.color : 'rgba(255,255,255,0.1)',
              boxShadow: isOpen ? `0 0 8px ${faq.color}` : 'none',
            }}
            transition={{ duration: 0.3 }}
            className="w-1.5 h-1.5 rounded-full shrink-0"
          />
          <span
            className="text-sm font-semibold leading-snug"
            style={{
              color: isOpen ? '#F1F5F9' : '#94A3B8',
              transition: 'color 0.2s',
              letterSpacing: '-0.01em',
            }}
          >
            {faq.question}
          </span>
        </div>

        {/* Toggle icon */}
        <motion.div
          animate={{
            background: isOpen ? `${faq.color}18` : 'rgba(255,255,255,0.04)',
            borderColor: isOpen ? `${faq.color}33` : 'rgba(255,255,255,0.08)',
            rotate: isOpen ? 180 : 0,
          }}
          transition={{ duration: 0.3 }}
          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
          style={{ border: '1px solid rgba(255,255,255,0.08)' }}
        >
          {isOpen
            ? <Minus size={13} style={{ color: faq.color }} />
            : <Plus size={13} style={{ color: '#475569' }} />
          }
        </motion.div>
      </button>

      {/* Answer */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div
              className="px-5 pb-5"
              style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
            >
              <motion.p
                initial={{ y: -8 }}
                animate={{ y: 0 }}
                exit={{ y: -8 }}
                transition={{ duration: 0.3 }}
                className="text-xs leading-relaxed pt-4"
                style={{ color: '#64748B' }}
              >
                {faq.answer}
              </motion.p>

              {/* Category tag */}
              <div className="mt-3">
                <span
                  className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                  style={{
                    background: `${faq.color}12`,
                    color: faq.color,
                    border: `1px solid ${faq.color}25`,
                  }}
                >
                  {faq.category}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function FAQSection() {
  const [openId, setOpenId] = useState(1)
  const [activeCategory, setActiveCategory] = useState('All')

  const filtered = activeCategory === 'All'
    ? FAQS
    : FAQS.filter((f) => f.category === activeCategory)

  const toggle = (id) => setOpenId((prev) => (prev === id ? null : id))

  return (
    <section id="faq" className="relative py-24 px-6 overflow-hidden">
      {/* Background blobs */}
      <div className="absolute pointer-events-none" style={{ top: '10%', right: '-5%', width: 500, height: 500, background: 'radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 65%)', filter: 'blur(60px)' }} />
      <div className="absolute pointer-events-none" style={{ bottom: '10%', left: '-5%', width: 500, height: 500, background: 'radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 65%)', filter: 'blur(60px)' }} />

      <div className="relative z-10 max-w-3xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="inline-flex items-center gap-2 mb-5 px-4 py-1.5 rounded-full text-xs font-semibold"
            style={{ background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.25)', color: '#22D3EE' }}
          >
            <HelpCircle size={11} />
            Got questions? We have answers.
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
            Frequently asked
            <br />
            <span style={{
              background: 'linear-gradient(135deg, #06B6D4 0%, #3B82F6 50%, #8B5CF6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              questions
            </span>
          </h2>

          <p className="text-sm max-w-md mx-auto" style={{ color: '#475569' }}>
            Everything you need to know about autonomous AI agents and our platform.
          </p>

          {/* Decorative line */}
          <div className="flex items-center justify-center gap-3 mt-5">
            <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, transparent, rgba(6,182,212,0.4))' }} />
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#06B6D4', boxShadow: '0 0 8px #06B6D4' }} />
            <div className="h-px w-16" style={{ background: 'linear-gradient(90deg, rgba(139,92,246,0.4), transparent)' }} />
          </div>
        </motion.div>

        {/* Category filter */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="flex flex-wrap items-center gap-2 mb-8 justify-center"
        >
          {CATEGORIES.map((cat) => (
            <motion.button
              key={cat}
              onClick={() => { setActiveCategory(cat); setOpenId(null) }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="relative px-4 py-1.5 rounded-full text-xs font-semibold"
              style={{
                background: activeCategory === cat ? 'rgba(6,182,212,0.15)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${activeCategory === cat ? 'rgba(6,182,212,0.35)' : 'rgba(255,255,255,0.08)'}`,
                color: activeCategory === cat ? '#22D3EE' : '#475569',
                cursor: 'pointer',
              }}
            >
              {cat}
            </motion.button>
          ))}
        </motion.div>

        {/* FAQ list */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="space-y-3"
          >
            {filtered.map((faq, i) => (
              <FAQItem
                key={faq.id}
                faq={faq}
                isOpen={openId === faq.id}
                onToggle={() => toggle(faq.id)}
                index={i}
              />
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mt-12 flex flex-col items-center gap-3 text-center p-6 rounded-2xl"
          style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.06)',
            backdropFilter: 'blur(20px)',
          }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}
          >
            <Zap size={18} style={{ color: '#3B82F6' }} />
          </div>
          <p className="text-sm font-semibold" style={{ color: '#94A3B8' }}>
            Still have questions?
          </p>
          <p className="text-xs" style={{ color: '#334155' }}>
            Our team typically responds within 2 hours.
          </p>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="btn btn-outline mt-1"
            style={{ padding: '8px 20px', fontSize: '12.5px', gap: 6 }}
          >
            Contact Support
          </motion.button>
        </motion.div>
      </div>
    </section>
  )
}
