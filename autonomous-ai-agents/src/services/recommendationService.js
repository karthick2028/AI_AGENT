import api from './api'

/**
 * GET /api/v1/recommendations
 * Auto-derive inputs from the authenticated user's tasks.
 */
export async function fetchMyRecommendations() {
  return api.get('/api/v1/recommendations')
}

export async function fetchRecommendations(inputs = {}) {
  return api.post('/api/v1/recommendations', inputs)
}
