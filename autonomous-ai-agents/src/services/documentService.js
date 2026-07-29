import api from './api'

/**
 * Upload a file (PDF, DOCX, TXT).
 * POST /api/v1/documents
 * The DocumentAnalyzerAgent runs automatically on the backend.
 * Returns the full DocumentResponse including summary + keywords.
 */
export const uploadAndAnalyze = (file, onProgress) => {
  const form = new FormData()
  form.append('file', file)

  return api.post('/api/v1/documents', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total))
      }
    },
  })
}

/** Fetch all documents for the current user */
export const getDocuments = () => api.get('/api/v1/documents')

/** Get a single document by id */
export const getDocument = (id) => api.get(`/api/v1/documents/${id}`)

/** Re-run the DocumentAnalyzerAgent on an already-uploaded file */
export const analyzeDocument = (id) => api.post(`/api/v1/documents/${id}/analyze`)

/** Delete a document by id */
export const deleteDocument = (id) => api.delete(`/api/v1/documents/${id}`)
