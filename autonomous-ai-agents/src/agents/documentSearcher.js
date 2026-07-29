/**
 * documentSearcher
 *
 * Pure function — no side effects, no async, no external imports.
 *
 * Scores every document against the question by counting how many
 * question tokens appear in the document's summary + keywords.
 * Returns the highest-scoring document when its score clears the
 * threshold, otherwise returns null so the caller knows to escalate.
 *
 * @param {string}   question  - Raw user question.
 * @param {Array}    documents - Array of document objects from the store.
 *                               Each must have: { summary?, keywords? }
 * @param {number}  [threshold=0.25] - Minimum score (0–1) to accept a match.
 * @returns {{ doc: object, score: number } | null}
 */
export function searchDocuments(question, documents = [], threshold = 0.25) {
  if (!question?.trim() || documents.length === 0) return null

  // Tokenise: lowercase, strip punctuation, remove stop-words, dedupe
  const STOP = new Set([
    'a','an','the','is','are','was','were','be','been','being',
    'have','has','had','do','does','did','will','would','could',
    'should','may','might','shall','can','need','dare','ought',
    'used','to','of','in','on','at','by','for','with','about',
    'against','between','into','through','during','before','after',
    'above','below','from','up','down','out','off','over','under',
    'again','then','once','and','but','or','nor','so','yet','both',
    'either','neither','not','only','own','same','than','too','very',
    'just','i','me','my','we','our','you','your','he','she','it',
    'they','them','their','what','which','who','this','that','these',
    'those','how','why','when','where','if','because','as','until',
  ])

  const tokenise = (text = '') =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1 && !STOP.has(t))

  const questionTokens = new Set(tokenise(question))
  if (questionTokens.size === 0) return null

  let best = null

  for (const doc of documents) {
    // Only consider documents that have been analyzed
    if (!doc.summary && (!doc.keywords || doc.keywords.length === 0)) continue

    const docTokens = new Set([
      ...tokenise(doc.summary ?? ''),
      ...tokenise((doc.keywords ?? []).join(' ')),
    ])

    // Score = intersection size / question token count  (precision-style)
    let hits = 0
    for (const t of questionTokens) {
      if (docTokens.has(t)) hits++
    }

    const score = hits / questionTokens.size

    if (score > (best?.score ?? 0)) {
      best = { doc, score }
    }
  }

  if (!best || best.score < threshold) return null
  return best
}
