import api from './api'

/**
 * POST /api/v1/chat
 *
 * Accepts : { message: string }
 * Returns : { reply: string }
 *
 * Routes through the backend ChatAgent → Gemini so the API key
 * stays server-side and is never exposed in the browser.
 *
 * @param {{ message: string }} body
 * @returns {Promise<{ reply: string }>}
 */
export async function postChat({ message }) {
  if (!message || typeof message !== 'string' || !message.trim()) {
    throw { error: 'message is required and must be a non-empty string.' }
  }

  return api.post('/api/v1/chat', { message: message.trim() })
}
