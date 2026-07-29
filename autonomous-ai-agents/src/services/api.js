import axios from 'axios'

const api = axios.create({
  baseURL: '',
  timeout: 120000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    // Normalise: backend envelope { message } → JS Error so err.message always works
    const body = err.response?.data
    const msg =
      (typeof body === 'object' && body !== null && body.message)
        ? body.message
        : (typeof body === 'string' ? body : err.message)
    return Promise.reject({ message: msg, status: err.response?.status, data: body })
  }
)

export default api
