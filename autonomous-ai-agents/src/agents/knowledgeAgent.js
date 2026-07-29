import { searchDocuments } from './documentSearcher'
import api from '../services/api'

export const SOURCE = {
  DOCUMENT: 'document',
  GEMINI:   'gemini',
}

export async function knowledgeAgent(question, documents = []) {
  if (!question?.trim()) {
    throw new Error('[knowledgeAgent] question must be a non-empty string.')
  }

  // Step 1: search uploaded document summaries
  const match = searchDocuments(question, documents)

  // Step 2a: document match — answer from local summary
  if (match) {
    const { doc, score } = match
    const keywordLine = doc.keywords?.length > 0
      ? `\n\nKey topics: ${doc.keywords.join(', ')}.`
      : ''
    return {
      answer:     doc.summary + keywordLine,
      source:     SOURCE.DOCUMENT,
      matchedDoc: doc,
      score,
    }
  }

  // Step 2b: no match — route through backend chat (Groq)
  const { reply } = await api.post('/api/v1/chat', { message: question.trim() })
  return {
    answer: reply,
    source: SOURCE.GEMINI,
  }
}
