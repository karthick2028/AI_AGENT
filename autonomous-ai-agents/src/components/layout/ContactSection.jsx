import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, User, MessageSquare, Tag, Send, CheckCircle2, AlertCircle, MapPin, Clock, Zap } from 'lucide-react'

const INFO_CARDS = [
  {
    icon: Mail,
    label: 'Email Us',
    value: 'hello@autonomousai.dev',
    sub: 'We reply within 2 hours',
    color: '#3B82F6',
    bg: 'rgba(59,130,246,0.08)',
  },
  {
    icon: Clock,
    label: 'Support Hours',
    value: '24 / 7 Available',
    sub: 'AI agents never sleep',
    color: '#8B5CF6',
    bg: 'rgba(139,92,246,0.08)',
  },
  {
    icon: MapPin,
    label: 'Headquarters',
    value: 'San Francisco, CA',
    sub: 'Global remote team',
    color: '#06B6D4',
    bg: 'rgba(6,182,212,0.08)',
  },
]

const SUBJECTS = [
  'General Inquiry',
  'Sales & Pricing',
  'Technical Support',
  'Partnership',
  'Feature Request',
  'Other',
]

const INITIAL = { name: '', email: '', subject: '', message: '' }
const ERRORS_INIT = { name: '', email: '', subject: '', message: '' }

function validate(fields) {
  const e = { ...ERRORS_INIT }
  if (!fields.name.trim())                          e.name    = 'Name is required'
  if (!fields.email.trim())                         e.email   = 'Email is required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) e.email = 'Enter a valid email'
  if (!fields.subject)                              e.subject = 'Please select a subject'
  if (!fields.message.trim())                       e.message = 'Message is required'
  else if (fields.message.trim().length < 20)       e.message = 'Message must be at least 20 characters'
  return e
}

function InputField({ label, icon: Icon, error, children, required }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold flex items-center gap-1" style={{ color: '#64748B' }}>
        {label}
        {required && <span style={{ color: '#F87171' }}>*</span>}
      </label>
      <div className="relative">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: error ? '#F87171' : '#334155' }}>
          <Icon size={14} />
        </div>
        {children}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-1 text-[11px] font-medium"
            style={{ color: '#F87171' }}
          >
            <AlertCircle size={10} /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function ContactSection() {
  const [fields, setFields]   = useState(INITIAL)
  const [errors, setErrors]   = useState(ERRORS_INIT)
  const [touched, setTouched] = useState({})
  const [status, setStatus]   = useState('idle') // idle | sending | sent

  const set = (k, v) => {
    setFields((f) => ({ ...f, [k]: v }))
    if (touched[k]) setErrors((e) => ({ ...e, [k]: validate({ ...fields, [k]: v })[k] }))
  }

  const blur = (k) => {
    setTouched((t) => ({ ...t, [k]: true }))
    setErrors((e) => ({ ...e, [k]: validate(fields)[k] }))
  }

  const submit = (ev) => {
    ev.preventDefault()
    const allTouched = { name: true, email: true, subject: true, message: true }
    setTouched(allTouched)
    const errs = validate(fields)
    setErrors(errs)
    if (Object.values(errs).some(Boolean)) return

    setStatus('sending')
    setTimeout(() => {
      setStatus('sent')
      setFields(INITIAL)
      setTouched({})
      setErrors(ERRORS_INIT)
    }, 1800)
  }

  const inputBase = (hasError) => ({
    background: 'rgba(255,255,255,0.04)',
    border: `1px solid ${hasError ? 'rgba(248,113,113,0.5)' : 'rgba(255,255,255,0.08)'}`,
    borderRadius: 12,
    color: '#F1F5F9',
    fontFamily: 'inherit',
    fontSize: 13.5,
    paddingLeft: 40,
    paddingRight: 14,
    paddingTop: 10,
    paddingBottom: 10,
    outline: 'none',
    width: '100%',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    backdropFilter: 'blur(8px)',
  })

  return (
    <section id="contact" className="relative py-24 px-6 overflow-hidden">
      {/* FIX: background blobs used left/right: '-8%' which extended outside
          the section's overflow-hidden boundary. Changed to 0. */}
      <div className="absolute pointer-events-none" style={{ top: '10%', left: 0, width: 500, height: 500, background: 'radial-gradient(circle, rgba(59,130,246,0.07) 0%, transparent 65%)', filter: 'blur(60px)' }} />
      <div className="absolute pointer-events-none" style={{ bottom: '5%', right: 0, width: 500, height: 500, background: 'radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 65%)', filter: 'blur(60px)' }} />

      <div className="relative z-10 max-w-5xl mx-auto">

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
            style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.25)', color: '#60A5FA' }}
          >
            <Mail size={11} />
            Get in touch with us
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
            Let's start a
            <br />
            <span style={{
              background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #06B6D4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              conversation
            </span>
          </h2>
          <p className="text-sm max-w-md mx-auto" style={{ color: '#475569' }}>
            Have a question, idea, or want to see a demo? We'd love to hear from you.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-8 items-start">

          {/* Left — Info cards */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            className="lg:col-span-2 flex flex-col gap-4"
          >
            {INFO_CARDS.map(({ icon: Icon, label, value, sub, color, bg }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.4 }}
                whileHover={{ y: -3, boxShadow: `0 0 30px ${color}18` }}
                className="flex items-center gap-4 p-4 rounded-2xl"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  backdropFilter: 'blur(20px)',
                  transition: 'box-shadow 0.3s ease',
                }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: bg, border: `1px solid ${color}22`, boxShadow: `0 0 16px ${color}22` }}
                >
                  <Icon size={18} style={{ color }} />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest mb-0.5" style={{ color: '#334155' }}>{label}</p>
                  <p className="text-sm font-bold" style={{ color: '#F1F5F9', letterSpacing: '-0.01em' }}>{value}</p>
                  <p className="text-[11px] mt-0.5" style={{ color: '#475569' }}>{sub}</p>
                </div>
              </motion.div>
            ))}

            {/* Response time badge */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.35, duration: 0.4 }}
              className="flex items-center gap-3 p-4 rounded-2xl mt-2"
              style={{
                background: 'linear-gradient(135deg, rgba(74,222,128,0.08), rgba(6,182,212,0.06))',
                border: '1px solid rgba(74,222,128,0.2)',
              }}
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: '#4ADE80', boxShadow: '0 0 8px #4ADE80' }}
              />
              <p className="text-xs font-semibold" style={{ color: '#4ADE80' }}>
                Average response time: <span style={{ color: '#F1F5F9' }}>under 2 hours</span>
              </p>
            </motion.div>
          </motion.div>

          {/* Right — Form */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            className="lg:col-span-3"
          >
            <div
              className="relative p-7 rounded-[24px] overflow-hidden"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.07)',
              }}
            >
              {/* Top shimmer */}
              <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, #3B82F6, #8B5CF6, transparent)' }} />

              <AnimatePresence mode="wait">
                {status === 'sent' ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4, type: 'spring', stiffness: 300, damping: 24 }}
                    className="flex flex-col items-center justify-center gap-4 py-16 text-center"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ duration: 0.5 }}
                      className="w-16 h-16 rounded-2xl flex items-center justify-center"
                      style={{ background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.3)', boxShadow: '0 0 30px rgba(74,222,128,0.2)' }}
                    >
                      <CheckCircle2 size={28} style={{ color: '#4ADE80' }} />
                    </motion.div>
                    <div>
                      <p className="text-base font-black mb-1" style={{ color: '#F1F5F9' }}>Message sent!</p>
                      <p className="text-sm" style={{ color: '#475569' }}>We'll get back to you within 2 hours.</p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                      onClick={() => setStatus('idle')}
                      className="btn btn-ghost mt-2"
                      style={{ fontSize: 12.5, padding: '8px 20px' }}
                    >
                      Send another message
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={submit}
                    className="flex flex-col gap-5"
                    noValidate
                  >
                    {/* Name + Email row */}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <InputField label="Full Name" icon={User} error={errors.name} required>
                        <input
                          type="text"
                          placeholder="John Doe"
                          value={fields.name}
                          onChange={(e) => set('name', e.target.value)}
                          onBlur={() => blur('name')}
                          style={inputBase(!!errors.name)}
                          onFocus={(e) => { e.target.style.borderColor = 'rgba(59,130,246,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)' }}
                        />
                      </InputField>

                      <InputField label="Email Address" icon={Mail} error={errors.email} required>
                        <input
                          type="email"
                          placeholder="john@company.com"
                          value={fields.email}
                          onChange={(e) => set('email', e.target.value)}
                          onBlur={() => blur('email')}
                          style={inputBase(!!errors.email)}
                          onFocus={(e) => { e.target.style.borderColor = 'rgba(59,130,246,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)' }}
                        />
                      </InputField>
                    </div>

                    {/* Subject */}
                    <InputField label="Subject" icon={Tag} error={errors.subject} required>
                      <select
                        value={fields.subject}
                        onChange={(e) => set('subject', e.target.value)}
                        onBlur={() => blur('subject')}
                        style={{ ...inputBase(!!errors.subject), paddingRight: 14, appearance: 'none', cursor: 'pointer' }}
                        onFocus={(e) => { e.target.style.borderColor = 'rgba(59,130,246,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)' }}
                      >
                        <option value="" disabled style={{ background: '#030712' }}>Select a subject…</option>
                        {SUBJECTS.map((s) => (
                          <option key={s} value={s} style={{ background: '#030712' }}>{s}</option>
                        ))}
                      </select>
                    </InputField>

                    {/* Message */}
                    <InputField label="Message" icon={MessageSquare} error={errors.message} required>
                      <textarea
                        rows={5}
                        placeholder="Tell us how we can help you…"
                        value={fields.message}
                        onChange={(e) => set('message', e.target.value)}
                        onBlur={() => blur('message')}
                        style={{
                          ...inputBase(!!errors.message),
                          paddingTop: 10,
                          paddingLeft: 40,
                          resize: 'vertical',
                          minHeight: 120,
                        }}
                        onFocus={(e) => { e.target.style.borderColor = 'rgba(59,130,246,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)' }}
                      />
                      {/* char count */}
                      <span
                        className="absolute bottom-2.5 right-3 text-[10px]"
                        style={{ color: fields.message.length > 500 ? '#F87171' : '#334155' }}
                      >
                        {fields.message.length}/500
                      </span>
                    </InputField>

                    {/* Submit */}
                    <motion.button
                      type="submit"
                      disabled={status === 'sending'}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="btn btn-gradient w-full justify-center"
                      style={{ padding: '12px', fontSize: 14, fontWeight: 700, gap: 8, marginTop: 2 }}
                    >
                      {status === 'sending' ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            className="w-4 h-4 rounded-full"
                            style={{ border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff' }}
                          />
                          Sending…
                        </>
                      ) : (
                        <>
                          <Send size={15} />
                          Send Message
                        </>
                      )}
                    </motion.button>

                    <p className="text-center text-[11px]" style={{ color: '#334155' }}>
                      We respect your privacy. No spam, ever.
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
