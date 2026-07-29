import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  UploadCloud, FileText, Trash2, Tag, Brain,
  CheckCircle2, Loader2, AlertCircle, ChevronDown, ChevronUp,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { useDocumentUpload } from '../../hooks/useDocumentUpload'
import { useDocumentStore, STAGE } from '../../store/documentStore'
import { getDocuments, deleteDocument } from '../../services/documentService'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/ui/Card'

/* ── Accepted MIME types ─────────────────────────────────────── */
const ACCEPTED = '.pdf,.doc,.docx,.txt,.md'
const MAX_MB   = 20

/* ── Pipeline step config ────────────────────────────────────── */
const STEPS = [
  { stage: STAGE.UPLOADING, label: 'Uploading file',          color: '#3B82F6' },
  { stage: STAGE.ANALYZING, label: 'Analyzer Agent running',  color: '#8B5CF6' },
  { stage: STAGE.SAVING,    label: 'Saving to MongoDB',       color: '#06B6D4' },
  { stage: STAGE.DONE,      label: 'Complete',                color: '#4ADE80' },
]

const stageIndex = (s) => STEPS.findIndex((x) => x.stage === s)

/* ── UploadZone ──────────────────────────────────────────────── */
function UploadZone({ onFile, busy }) {
  const inputRef  = useRef(null)
  const [drag, setDrag] = useState(false)

  const validate = (file) => {
    if (!file) return null
    const ext = '.' + file.name.split('.').pop().toLowerCase()
    if (!ACCEPTED.includes(ext)) {
      toast.error(`Unsupported file type: ${ext}`)
      return null
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      toast.error(`File exceeds ${MAX_MB} MB limit`)
      return null
    }
    return file
  }

  const handle = (file) => {
    const valid = validate(file)
    if (valid) onFile(valid)
  }

  return (
    <motion.div
      onClick={() => !busy && inputRef.current?.click()}
      onDragOver={(e)  => { e.preventDefault(); if (!busy) setDrag(true)  }}
      onDragLeave={()  => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDrag(false)
        if (!busy) handle(e.dataTransfer.files[0])
      }}
      animate={{
        borderColor: drag
          ? 'rgba(59,130,246,0.7)'
          : busy
          ? 'rgba(139,92,246,0.4)'
          : 'rgba(255,255,255,0.1)',
        background: drag
          ? 'rgba(59,130,246,0.07)'
          : 'rgba(255,255,255,0.02)',
      }}
      transition={{ duration: 0.2 }}
      className="relative flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed py-14 px-8 cursor-pointer select-none"
      style={{ minHeight: 220 }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        className="hidden"
        onChange={(e) => handle(e.target.files[0])}
      />

      {/* Icon */}
      <motion.div
        animate={{ y: drag ? -6 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="w-14 h-14 rounded-2xl flex items-center justify-center"
        style={{
          background: busy
            ? 'rgba(139,92,246,0.12)'
            : 'rgba(59,130,246,0.1)',
          boxShadow: busy
            ? '0 0 24px rgba(139,92,246,0.2)'
            : '0 0 24px rgba(59,130,246,0.15)',
        }}
      >
        {busy
          ? <Loader2 size={26} style={{ color: '#A78BFA' }} className="animate-spin" />
          : <UploadCloud size={26} style={{ color: '#60A5FA' }} />
        }
      </motion.div>

      {/* Text */}
      <div className="text-center">
        <p className="text-sm font-semibold" style={{ color: '#E2E8F0' }}>
          {busy ? 'Processing document…' : 'Drop a file or click to browse'}
        </p>
        <p className="text-xs mt-1" style={{ color: '#475569' }}>
          {busy
            ? 'Document Analyzer Agent is working'
            : `PDF, DOCX, TXT, MD — up to ${MAX_MB} MB`}
        </p>
      </div>

      {/* Drag glow ring */}
      <AnimatePresence>
        {drag && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{ boxShadow: '0 0 0 3px rgba(59,130,246,0.25), 0 0 40px rgba(59,130,246,0.1)' }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ── PipelineTracker ─────────────────────────────────────────── */
function PipelineTracker({ stage, progress }) {
  if (stage === STAGE.IDLE) return null
  const current = stageIndex(stage)

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="rounded-2xl p-5"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      {/* Upload byte progress bar (only during UPLOADING) */}
      {stage === STAGE.UPLOADING && (
        <div className="mb-5">
          <div className="flex justify-between mb-1.5">
            <span className="text-xs" style={{ color: '#94A3B8' }}>Uploading</span>
            <span className="text-xs font-bold" style={{ color: '#3B82F6' }}>{progress}%</span>
          </div>
          <div className="progress-bar">
            <motion.div
              className="progress-fill"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      )}

      {/* Step indicators */}
      <div className="flex items-center gap-0">
        {STEPS.map((step, i) => {
          const done    = i < current
          const active  = i === current
          const pending = i > current

          return (
            <div key={step.stage} className="flex items-center flex-1 min-w-0">
              {/* Node */}
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <motion.div
                  animate={{
                    background: done
                      ? step.color
                      : active
                      ? `${step.color}22`
                      : 'rgba(255,255,255,0.05)',
                    borderColor: done || active ? step.color : 'rgba(255,255,255,0.1)',
                    boxShadow: active ? `0 0 12px ${step.color}55` : 'none',
                  }}
                  transition={{ duration: 0.3 }}
                  className="w-7 h-7 rounded-full flex items-center justify-center border"
                >
                  {done ? (
                    <CheckCircle2 size={14} style={{ color: '#030712' }} />
                  ) : active ? (
                    <Loader2 size={13} style={{ color: step.color }} className="animate-spin" />
                  ) : (
                    <span
                      className="text-[10px] font-bold"
                      style={{ color: pending ? '#334155' : step.color }}
                    >
                      {i + 1}
                    </span>
                  )}
                </motion.div>
                <span
                  className="text-[9px] font-medium text-center leading-tight max-w-[60px]"
                  style={{ color: active ? step.color : done ? '#64748B' : '#334155' }}
                >
                  {step.label}
                </span>
              </div>

              {/* Connector line (not after last) */}
              {i < STEPS.length - 1 && (
                <motion.div
                  className="flex-1 h-px mx-1 mb-5"
                  animate={{
                    background: done
                      ? `linear-gradient(90deg, ${step.color}, ${STEPS[i + 1].color})`
                      : 'rgba(255,255,255,0.07)',
                  }}
                  transition={{ duration: 0.4 }}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Error state */}
      {stage === STAGE.ERROR && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 flex items-center gap-2 text-xs"
          style={{ color: '#F87171' }}
        >
          <AlertCircle size={14} />
          Pipeline failed — check console for details
        </motion.div>
      )}
    </motion.div>
  )
}

/* ── DocumentRow ─────────────────────────────────────────────── */
function DocumentRow({ doc, onDelete }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl overflow-hidden"
      style={{ border: '1px solid rgba(255,255,255,0.07)' }}
    >
      {/* Header row */}
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors duration-200"
        style={{ background: 'rgba(255,255,255,0.03)' }}
        onClick={() => setExpanded((v) => !v)}
        onMouseEnter={e  => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
        onMouseLeave={e  => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
      >
        {/* File icon */}
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: 'rgba(245,158,11,0.12)' }}
        >
          <FileText size={15} style={{ color: '#FCD34D' }} />
        </div>

        {/* Name + meta */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate" style={{ color: '#E2E8F0' }}>
            {doc.filename}
          </p>
          <p className="text-[10px] mt-0.5" style={{ color: '#475569' }}>
            {doc.mimeType} · {(doc.size / 1024).toFixed(1)} KB ·{' '}
            {new Date(doc.analyzedAt ?? doc.uploadedAt).toLocaleString()}
          </p>
        </div>

        {/* Analyzed badge */}
        {doc.summary && (
          <span
            className="badge badge-active shrink-0 hidden sm:inline-flex"
            style={{ fontSize: 10 }}
          >
            Analyzed
          </span>
        )}

        {/* Expand / delete */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={(e) => { e.stopPropagation(); setExpanded((v) => !v) }}
            className="btn btn-ghost btn-icon"
            style={{ padding: 6 }}
          >
            {expanded
              ? <ChevronUp  size={14} />
              : <ChevronDown size={14} />}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(doc.id) }}
            className="btn btn-danger btn-icon"
            style={{ padding: 6 }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Expanded analysis panel */}
      <AnimatePresence>
        {expanded && doc.summary && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div
              className="px-4 py-4 space-y-4"
              style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
            >
              {/* Summary */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Brain size={13} style={{ color: '#8B5CF6' }} />
                  <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#475569' }}>
                    AI Summary
                  </span>
                  {doc.confidence != null && (
                    <span
                      className="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: 'rgba(6,182,212,0.1)', color: '#22D3EE' }}
                    >
                      {Math.round(doc.confidence * 100)}% confidence
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: '#94A3B8' }}>
                  {doc.summary}
                </p>
              </div>

              {/* Keywords */}
              {doc.keywords?.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Tag size={13} style={{ color: '#3B82F6' }} />
                    <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#475569' }}>
                      Keywords
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {doc.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-2.5 py-1 rounded-full text-[11px] font-medium"
                        style={{
                          background: 'rgba(59,130,246,0.1)',
                          border: '1px solid rgba(59,130,246,0.2)',
                          color: '#60A5FA',
                        }}
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ── Documents page ──────────────────────────────────────────── */
export default function Documents() {
  const { upload, stage, progress } = useDocumentUpload()
  const { documents, setDocuments, removeDocument } = useDocumentStore()
  const busy = stage !== STAGE.IDLE && stage !== STAGE.DONE && stage !== STAGE.ERROR

  /* Load existing documents on mount */
  useEffect(() => {
    getDocuments()
      .then(setDocuments)
      .catch(() => {/* silently ignore on demo — no backend yet */})
  }, [setDocuments])

  const handleDelete = async (id) => {
    try {
      await deleteDocument(id)
      removeDocument(id)
      toast.success('Document deleted')
    } catch {
      toast.error('Failed to delete document')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <PageHeader
        title="Documents"
        subtitle="Upload a document — the Analyzer Agent extracts summary and keywords automatically"
      />

      <div className="max-w-3xl space-y-5">
        {/* Upload zone */}
        <Card variant="elevated" className="p-0 overflow-hidden">
          <div className="p-5">
            <UploadZone onFile={upload} busy={busy} />
          </div>
        </Card>

        {/* Pipeline tracker */}
        <AnimatePresence>
          {stage !== STAGE.IDLE && (
            <PipelineTracker stage={stage} progress={progress} />
          )}
        </AnimatePresence>

        {/* Documents list */}
        {documents.length > 0 && (
          <div>
            <p
              className="text-[10px] font-bold uppercase tracking-widest mb-3"
              style={{ color: '#334155' }}
            >
              {documents.length} document{documents.length !== 1 ? 's' : ''}
            </p>
            <div className="space-y-2">
              <AnimatePresence>
                {documents.map((doc) => (
                  <DocumentRow key={doc.id} doc={doc} onDelete={handleDelete} />
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Empty state */}
        {documents.length === 0 && stage === STAGE.IDLE && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-3 py-12"
            style={{ color: '#334155' }}
          >
            <FileText size={32} />
            <p className="text-sm">No documents yet — upload one above</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
