import axios from 'axios'
import { loginSuccess, logout } from '../redux/slices/authSlice'

const API = import.meta.env.VITE_API_URL + '/auth'

const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` })

export const signupAPI = async (data) => (await axios.post(`${API}/signup`, data)).data
export const loginAPI = async (data) => (await axios.post(`${API}/login`, data)).data
export const googleLoginAPI = async (credential) => (await axios.post(`${API}/google`, { credential })).data
export const forgotPasswordAPI = async (email) => (await axios.post(`${API}/forgot-password`, { email })).data
export const resetPasswordAPI = async (token, password) => (await axios.post(`${API}/reset-password/${token}`, { password })).data

export const getMeAPI = async () => (await axios.get(`${API}/me`, { headers: headers() })).data
export const updateProfileAPI = async (data) => (await axios.put(`${API}/profile`, data, { headers: headers() })).data
export const changePasswordAPI = async (data) => (await axios.put(`${API}/password`, data, { headers: headers() })).data
export const logoutAPI = async () => (await axios.post(`${API}/logout`, null, { headers: headers() })).data

// Access tokens last 15 minutes. When a request gets 401, get a new one
// with the refresh token and retry the request once.
let refreshing = null

export const setupTokenRefresh = (store) => {
  axios.interceptors.response.use(null, async (error) => {
    const request = error.config
    const publicCalls = ['/login', '/signup', '/google', '/refresh', '/forgot-password', '/reset-password']
    const isPublicCall = publicCalls.some((path) => request?.url?.startsWith(API + path))

    if (error.response?.status !== 401 || request._retried || isPublicCall) {
      return Promise.reject(error)
    }

    try {
      refreshing = refreshing || axios.post(`${API}/refresh`, { refreshToken: localStorage.getItem('refreshToken') })
      const { data } = await refreshing
      store.dispatch(loginSuccess(data))

      request._retried = true
      request.headers.Authorization = `Bearer ${data.token}`
      return axios(request)
    } catch {
      store.dispatch(logout())
      return Promise.reject(error)
    } finally {
      refreshing = null
    }
  })
}
