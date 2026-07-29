import { GoogleGenerativeAI } from '@google/generative-ai'

// ── Config ────────────────────────────────────────────────────
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const MODEL   = import.meta.env.VITE_GEMINI_MODEL || 'gemini-1.5-flash'

// Fail fast at import time if the key is missing, so the error
// surfaces immediately rather than at the first call.
if (!API_KEY || API_KEY === 'your_gemini_api_key_here') {
  console.warn(
    '[geminiService] VITE_GEMINI_API_KEY is not set. ' +
    'Add it to your .env file before calling generate_response().'
  )
}

// ── Client (singleton) ────────────────────────────────────────
const client = new GoogleGenerativeAI(API_KEY)
const model  = client.getGenerativeModel({ model: MODEL })

// ── Core function ─────────────────────────────────────────────

/**
 * Send a plain-text prompt to Gemini and return the plain-text response.
 *
 * @param {string} prompt  - The text prompt to send.
 * @returns {Promise<string>} Resolved plain-text response from Gemini.
 * @throws {Error} Descriptive error if the API call fails.
 *
 * @example
 *   const text = await generate_response('Summarise quantum computing in 3 sentences.')
 *   console.log(text)
 */
export async function generate_response(prompt) {
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    throw new Error('[geminiService] prompt must be a non-empty string.')
  }

  const result = await model.generateContent(prompt.trim())
  const text   = result.response.text()

  if (!text) {
    throw new Error('[geminiService] Gemini returned an empty response.')
  }

  return text
}
