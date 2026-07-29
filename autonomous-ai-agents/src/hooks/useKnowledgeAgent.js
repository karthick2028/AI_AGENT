import { useState, useCallback } from 'react'
import { useDocumentStore } from '../store/documentStore'
import { knowledgeAgent } from '../agents/knowledgeAgent'

/**
 * Drives the Knowledge Agent from a React component.
 *
 * Reads the current documents list from the document store so the
 * caller never has to pass documents manually.
 *
 * @returns {{
 *   ask:     (question: string) => Promise<void>,
 *   result:  { answer, source, matchedDoc?, score? } | null,
 *   loading: boolean,
 *   error:   string | null,
 *   reset:   () => void,
 * }}
 */
export function useKnowledgeAgent() {
  const documents          = useDocumentStore((s) => s.documents)
  const [result,  setResult]  = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  const ask = useCallback(async (question) => {
    if (!question?.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const data = await knowledgeAgent(question.trim(), documents)
      setResult(data)
    } catch (err) {
      setError(err?.message ?? 'Knowledge Agent failed. Check your Gemini API key.')
    } finally {
      setLoading(false)
    }
  }, [documents])

  const reset = useCallback(() => {
    setResult(null)
    setError(null)
  }, [])

  return { ask, result, loading, error, reset }
}
