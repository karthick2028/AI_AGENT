import api from './api'

export const taskService = {
  getAll:  (params) => api.get('/api/v1/tasks/', { params }),
  create:  (data)   => api.post('/api/v1/tasks/', data),
  update:  (id, data) => api.put(`/api/v1/tasks/${id}`, data),
  remove:  (id)     => api.delete(`/api/v1/tasks/${id}`),
  search:  (q, params) => api.get('/api/v1/tasks/search', { params: { q, ...params } }),
  filter:  (params) => api.get('/api/v1/tasks/filter', { params }),
}
