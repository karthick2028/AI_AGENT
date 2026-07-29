import { useCallback } from 'react'
import { toast } from 'react-toastify'
import { uploadAndAnalyze } from '../services/documentService'
import { useDocumentStore, STAGE } from '../store/documentStore'

/**
 * Encapsulates the full upload pipeline:
 *   idle → uploading (with byte progress) → analyzing → saving → done
 *
 * Usage:
 *   const { upload, stage, progress, error } = useDocumentUpload()
 *   await upload(file)
 */
export function useDocumentUpload() {
  const { stage, progress, error, setStage, setProgress, setError, addDocument, reset } =
    useDocumentStore()

  const upload = useCallback(
    async (file) => {
      if (!file) return
      reset()

      try {
        // ── Stage 1: uploading ──────────────────────────────────
        setStage(STAGE.UPLOADING)
        toast.info(`Uploading "${file.name}"…`, { toastId: 'upload', autoClose: false })

        // ── Stage 2: analyzing (triggered inside service after upload) ──
        // We hook into the progress callback to advance the stage label
        // once the file bytes are fully sent (progress === 100).
        const onProgress = (pct) => {
          setProgress(pct)
          if (pct === 100) {
            setStage(STAGE.ANALYZING)
            toast.update('upload', { render: 'Document Analyzer Agent running…' })
          }
        }

        // ── Stage 3: saving (service patches MongoDB after analysis) ──
        // We advance the stage label just before the final PATCH resolves.
        // uploadAndAnalyze handles all three API calls internally.
        const document = await uploadAndAnalyze(file, onProgress)

        setStage(STAGE.SAVING)
        toast.update('upload', { render: 'Saving analysis to database…' })

        // Small yield so the "saving" label is visible before done
        await new Promise((r) => setTimeout(r, 300))

        // ── Done ────────────────────────────────────────────────
        setStage(STAGE.DONE)
        addDocument(document)

        toast.update('upload', {
          render: `"${document.filename}" analyzed and saved ✓`,
          type: 'success',
          autoClose: 4000,
        })

        return document
      } catch (err) {
        const message =
          err?.detail ??
          err?.message ??
          (typeof err === 'string' ? err : 'Upload failed. Please try again.')
        console.error('Upload pipeline error:', err)
        setError(message)
        toast.update('upload', { render: message, type: 'error', autoClose: 5000 })
        return null
      }
    },
    [reset, setStage, setProgress, setError, addDocument]
  )

  return { upload, stage, progress, error, isIdle: stage === STAGE.IDLE }
}
