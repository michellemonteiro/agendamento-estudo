import axios from 'axios'

// Configuração base do axios
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para adicionar token de autenticação
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
      console.log('Token enviado:', token.substring(0, 20) + '...')
    } else {
      console.log('Nenhum token encontrado')
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor para tratar respostas
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  async (error) => {
    if (error.response?.status === 401) {
      // Token expirado ou inválido
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// API de Autenticação
export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
  changePassword: (passwordData) => api.post('/auth/change-password', passwordData),
  refreshToken: () => api.post('/auth/refresh-token'),
  
  // Métodos para gerenciar token
  setAuthToken: (token) => {
    api.defaults.headers.common.Authorization = `Bearer ${token}`
  },
  removeAuthToken: () => {
    delete api.defaults.headers.common.Authorization
  }
}

// API de Agendamentos
export const appointmentApi = {
  // Rotas públicas
  getAvailableTimes: (date) => api.get(`/appointments/available-times/${date}`),
  
  // Rotas protegidas para usuários
  createAppointment: (appointmentData) => api.post('/appointments', appointmentData),
  getUserAppointments: (params) => api.get('/appointments/my-appointments', { params }),
  getAppointment: (id) => api.get(`/appointments/${id}`),
  updateAppointment: (id, appointmentData) => api.put(`/appointments/${id}`, appointmentData),
  cancelAppointment: (id) => api.post(`/appointments/${id}/cancel`),
  deleteAppointment: (id) => api.delete(`/appointments/${id}`),
  
  // Rotas protegidas para administradores
  getAllAppointments: (params) => api.get('/appointments', { params }),
  getAppointmentsByDate: (date) => api.get(`/appointments/by-date/${date}`),
  getAppointmentsByDateRange: (params) => api.get('/appointments/by-date-range', { params }),
  updateAppointmentStatus: (id, status) => api.put(`/appointments/${id}/status`, { status }),
  getAppointmentStatistics: () => api.get('/appointments/statistics/overview'),
}

// API de Usuários (apenas admin)
export const userApi = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, userData) => api.put(`/users/${id}`, userData),
  delete: (id) => api.delete(`/users/${id}`),
}

export default api
