import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, User, Loader2, AlertCircle, Sparkles } from 'lucide-react'
import { postChat } from '../../services/chatService'
import PageHeader from '../../components/common/PageHeader'

export default function Chat() {
  const [message, setMessage]   = useState('')
  const [response, setResponse] = useState(null)   // { reply } | { error }
  const [loading, setLoading]   = useState(false)
  const textareaRef             = useRef(null)

  const send = async () => {
    const trimmed = message.trim()
    if (!trimmed || loading) return

    setLoading(true)
    setResponse(null)

    try {
      const data = await postChat({ message: trimmed })
      setResponse(data)
    } catch (err) {
      const detail = err?.response?.data?.detail
      setResponse({ error: detail ?? err?.error ?? err?.message ?? 'Something went wrong.' })
    } finally {
      setLoading(false)
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <PageHeader
        title="Chat"
        subtitle="POST /chat → Gemini → { reply }"
      />

      <div className="max-w-2xl space-y-4">

        {/* ── Request panel ── */}
        <div
          className="glass-elevated rounded-2xl p-5 space-y-3"
        >
          {/* Label */}
          <div className="flex items-center gap-2">
            <User size={13} style={{ color: '#3B82F6' }} />
            <span
              className="text-[10px] font-bold uppercase tracking-widest"
              style={{ color: '#475569' }}
            >
              message
            </span>
          </div>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder='{ "message": "Ask Gemini anything…" }'
            rows={4}
            disabled={loading}
            className="ai-input resize-none leading-relaxed"
            style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12.5 }}
          />

          {/* Send button */}
          <div className="flex items-center justify-between">
            <span className="text-[10px]" style={{ color: '#334155' }}>
              Enter to send · Shift+Enter for newline
            </span>
            <motion.button
              onClick={send}
              disabled={!message.trim() || loading}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="btn btn-primary"
              style={{ padding: '7px 18px', fontSize: 13, gap: 6 }}
            >
              {loading
                ? <Loader2 size={14} className="animate-spin" />
                : <Send size={14} />
              }
              {loading ? 'Sending…' : 'Send'}
            </motion.button>
          </div>
        </div>

        {/* ── Response panel ── */}
        <AnimatePresence>
          {(loading || response) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className="glass-elevated rounded-2xl p-5 space-y-3"
            >
              {/* Label */}
              <div className="flex items-center gap-2">
                {response?.error
                  ? <AlertCircle size={13} style={{ color: '#F87171' }} />
                  : <Bot size={13} style={{ color: '#8B5CF6' }} />
                }
                <span
                  className="text-[10px] font-bold uppercase tracking-widest"
                  style={{ color: '#475569' }}
                >
                  {response?.error ? 'error' : 'reply'}
                </span>

                {/* Gemini badge */}
                {!response?.error && (
                  <span
                    className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                    style={{
                      background: 'rgba(139,92,246,0.1)',
                      border: '1px solid rgba(139,92,246,0.2)',
                      color: '#A78BFA',
                    }}
                  >
                    <Sparkles size={9} /> Gemini
                  </span>
                )}
              </div>

              {/* Body */}
              {loading && !response ? (
                <div className="flex items-center gap-3 py-2">
                  <Loader2 size={16} className="animate-spin" style={{ color: '#8B5CF6' }} />
                  <span className="text-sm" style={{ color: '#475569' }}>
                    Waiting for Gemini…
                  </span>
                </div>
              ) : response?.error ? (
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: '#F87171', fontFamily: 'ui-monospace, monospace', fontSize: 12.5 }}
                >
                  {response.error}
                </p>
              ) : (
                <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: '#CBD5E1' }}>
                  {response?.reply}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Contract reference ── */}
        <div
          className="rounded-xl px-4 py-3 space-y-1"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#334155' }}>
            Contract
          </p>
          {[
            ['POST /chat',  'Request',  '{ "message": "..." }'],
            ['',            'Response', '{ "reply": "..." }' ],
          ].map(([method, label, body]) => (
            <div key={label} className="flex items-center gap-3 text-[11px]">
              {method && (
                <span
                  className="px-1.5 py-0.5 rounded font-bold"
                  style={{ background: 'rgba(59,130,246,0.15)', color: '#60A5FA' }}
                >
                  {method}
                </span>
              )}
              <span style={{ color: '#475569' }}>{label}</span>
              <code
                className="ml-auto"
                style={{ color: '#94A3B8', fontFamily: 'ui-monospace, monospace' }}
              >
                {body}
              </code>
            </div>
          ))}
        </div>

      </div>
    </motion.div>
  )
}
