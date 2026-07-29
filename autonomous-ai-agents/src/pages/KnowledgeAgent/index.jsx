import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Brain, Send, Loader2, FileText, Sparkles,
  AlertCircle, BookOpen, Tag, BarChart2,
} from 'lucide-react'
import { useKnowledgeAgent } from '../../hooks/useKnowledgeAgent'
import { useDocumentStore } from '../../store/documentStore'
import { SOURCE } from '../../agents/knowledgeAgent'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/ui/Card'

/* ── Source badge ────────────────────────────────────────────── */
function SourceBadge({ source }) {
  const isDoc = source === SOURCE.DOCUMENT
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
      style={{
        background: isDoc ? 'rgba(245,158,11,0.12)' : 'rgba(139,92,246,0.12)',
        border:     `1px solid ${isDoc ? 'rgba(245,158,11,0.25)' : 'rgba(139,92,246,0.25)'}`,
        color:      isDoc ? '#FCD34D' : '#A78BFA',
      }}
    >
      {isDoc ? <FileText size={11} /> : <Sparkles size={11} />}
      {isDoc ? 'From document' : 'From Gemini'}
    </span>
  )
}

/* ── Matched document panel ──────────────────────────────────── */
function MatchedDocPanel({ doc, score }) {
  if (!doc) return null
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
      className="overflow-hidden"
    >
      <div
        className="rounded-xl px-4 py-3 space-y-3 mt-3"
        style={{ background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.15)' }}
      >
        {/* Doc name + score */}
        <div className="flex items-center gap-2 flex-wrap">
          <FileText size={13} style={{ color: '#F59E0B' }} />
          <span className="text-xs font-semibold truncate" style={{ color: '#FCD34D' }}>
            {doc.filename}
          </span>
          <span
            className="ml-auto flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
            style={{ background: 'rgba(6,182,212,0.1)', color: '#22D3EE' }}
          >
            <BarChart2 size={9} />
            {Math.round(score * 100)}% match
          </span>
        </div>

        {/* Keywords */}
        {doc.keywords?.length > 0 && (
          <div className="flex items-start gap-2">
            <Tag size={11} style={{ color: '#475569', marginTop: 2 }} />
            <div className="flex flex-wrap gap-1">
              {doc.keywords.map((kw) => (
                <span
                  key={kw}
                  className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                  style={{ background: 'rgba(59,130,246,0.1)', color: '#60A5FA' }}
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

/* ── KnowledgeAgent page ─────────────────────────────────────── */
export default function KnowledgeAgentPage() {
  const [question, setQuestion] = useState('')
  const { ask, result, loading, error, reset } = useKnowledgeAgent()
  const documents = useDocumentStore((s) => s.documents)
  const analyzedDocs = documents.filter((d) => d.summary)

  const submit = () => {
    if (!question.trim() || loading) return
    ask(question)
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() }
  }

  const handleChange = (e) => {
    setQuestion(e.target.value)
    if (result || error) reset()
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <PageHeader
        title="Knowledge Agent"
        subtitle="Ask a question — searches your documents first, falls back to Gemini if needed"
      />

      <div className="max-w-2xl space-y-4">

        {/* ── Document index status ── */}
        <div
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <BookOpen size={13} style={{ color: analyzedDocs.length > 0 ? '#4ADE80' : '#334155' }} />
          <span className="text-xs" style={{ color: '#475569' }}>
            {analyzedDocs.length > 0
              ? <><span style={{ color: '#4ADE80', fontWeight: 600 }}>{analyzedDocs.length}</span> analyzed document{analyzedDocs.length !== 1 ? 's' : ''} in index</>
              : 'No analyzed documents — all questions will go to Gemini'
            }
          </span>
          {analyzedDocs.length > 0 && (
            <motion.div
              className="ml-auto w-1.5 h-1.5 rounded-full"
              style={{ background: '#4ADE80' }}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            />
          )}
        </div>

        {/* ── Question input ── */}
        <Card variant="elevated" className="space-y-3">
          <div className="flex items-center gap-2">
            <Brain size={13} style={{ color: '#8B5CF6' }} />
            <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#475569' }}>
              Question
            </span>
          </div>

          <textarea
            value={question}
            onChange={handleChange}
            onKeyDown={onKeyDown}
            placeholder="What is this document about? / Explain quantum computing…"
            rows={3}
            disabled={loading}
            className="ai-input resize-none leading-relaxed"
          />

          <div className="flex items-center justify-between">
            <span className="text-[10px]" style={{ color: '#334155' }}>
              Enter to ask · Shift+Enter for newline
            </span>
            <motion.button
              onClick={submit}
              disabled={!question.trim() || loading}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="btn btn-gradient"
              style={{ padding: '7px 18px', fontSize: 13, fontWeight: 600, gap: 6 }}
            >
              {loading
                ? <Loader2 size={14} className="animate-spin" />
                : <Send size={14} />
              }
              {loading ? 'Thinking…' : 'Ask'}
            </motion.button>
          </div>
        </Card>

        {/* ── Result ── */}
        <AnimatePresence>
          {(loading || result || error) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              <Card variant="elevated" className="space-y-3">

                {/* Header row */}
                <div className="flex items-center gap-2 flex-wrap">
                  {error
                    ? <AlertCircle size={13} style={{ color: '#F87171' }} />
                    : <Brain size={13} style={{ color: '#8B5CF6' }} />
                  }
                  <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#475569' }}>
                    {error ? 'Error' : 'Answer'}
                  </span>
                  {result && <SourceBadge source={result.source} />}
                </div>

                {/* Loading */}
                {loading && (
                  <div className="flex items-center gap-3 py-2">
                    <Loader2 size={16} className="animate-spin" style={{ color: '#8B5CF6' }} />
                    <span className="text-sm" style={{ color: '#475569' }}>
                      {analyzedDocs.length > 0
                        ? 'Searching documents…'
                        : 'Asking Gemini…'}
                    </span>
                  </div>
                )}

                {/* Error */}
                {error && (
                  <p className="text-sm leading-relaxed" style={{ color: '#F87171' }}>
                    {error}
                  </p>
                )}

                {/* Answer */}
                {result && (
                  <>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: '#CBD5E1' }}>
                      {result.answer}
                    </p>

                    {/* Matched document details */}
                    <AnimatePresence>
                      {result.source === SOURCE.DOCUMENT && (
                        <MatchedDocPanel doc={result.matchedDoc} score={result.score} />
                      )}
                    </AnimatePresence>
                  </>
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Decision flow reference ── */}
        <div
          className="rounded-xl px-4 py-3"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <p className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: '#334155' }}>
            Decision Flow
          </p>
          {[
            { step: '1', label: 'Tokenise question',              color: '#3B82F6' },
            { step: '2', label: 'Score document summaries',       color: '#8B5CF6' },
            { step: '3', label: 'Match ≥ 25%  →  return summary', color: '#F59E0B' },
            { step: '4', label: 'No match     →  call Gemini',    color: '#A78BFA' },
          ].map(({ step, label, color }) => (
            <div key={step} className="flex items-center gap-3 mb-2 last:mb-0">
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black shrink-0"
                style={{ background: `${color}20`, color }}
              >
                {step}
              </span>
              <span className="text-[11px]" style={{ color: '#475569' }}>{label}</span>
            </div>
          ))}
        </div>

      </div>
    </motion.div>
  )
}
