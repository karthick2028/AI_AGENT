import api from './api'

export const agentService = {
  getAll: () => api.get('/api/v1/agents'),
  getById: (id) => api.get(`/api/v1/agents/${id}`),
  create: (data) => api.post('/api/v1/agents', data),
  update: (id, data) => api.put(`/api/v1/agents/${id}`, data),
  delete: (id) => api.delete(`/api/v1/agents/${id}`),
}
