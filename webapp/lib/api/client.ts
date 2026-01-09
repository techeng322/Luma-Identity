import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import { API_URL } from '@/lib/constants'

const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    return config
  },
  (error) => Promise.reject(error)
)

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Don't redirect if:
      // 1. The request is to /users/me (expected to fail when not authenticated)
      // 2. Already on login page
      const isMeEndpoint = error.config?.url === '/users/me' || error.config?.url?.endsWith('/users/me') || error.config?.url?.endsWith('/me')
      const isLoginPage = typeof window !== 'undefined' && window.location.pathname === '/app/login'
      
      if (!isMeEndpoint && !isLoginPage) {
        window.location.href = '/app/login'
      }
    }
    return Promise.reject(error)
  }
)

export default apiClient

