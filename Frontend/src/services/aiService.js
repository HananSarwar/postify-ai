import axios from 'axios'

const API = import.meta.env.VITE_API_URL

const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` })

// FE-1 briefs
export const getBriefsAPI = async () => (await axios.get(`${API}/briefs`, { headers: headers() })).data
export const createBriefAPI = async (data) => (await axios.post(`${API}/briefs`, data, { headers: headers() })).data
export const updateBriefAPI = async (id, data) => (await axios.put(`${API}/briefs/${id}`, data, { headers: headers() })).data
export const deleteBriefAPI = async (id) => (await axios.delete(`${API}/briefs/${id}`, { headers: headers() })).data

// FE-2/3 captions, FE-4 design, FE-6 video script
export const generateCaptionsAPI = async (data) => (await axios.post(`${API}/ai/generate`, data, { headers: headers() })).data
export const generateDesignAPI = async (data) => (await axios.post(`${API}/ai/design`, data, { headers: headers() })).data
export const generateScriptAPI = async (data) => (await axios.post(`${API}/ai/video-script`, data, { headers: headers() })).data

// 7.7 FE-1/2 caption + hashtag optimization, FE-3 image resize
export const optimizeTextAPI = async (data) => (await axios.post(`${API}/optimize/text`, data, { headers: headers() })).data
export const resizeImageAPI = async (file, platforms) => {
  const data = new FormData()
  data.append('image', file)
  data.append('platforms', platforms.join(','))
  return (await axios.post(`${API}/optimize/image`, data, { headers: headers() })).data
}

// 7.5 model router: FE-1 classify, FE-3 stats, FE-4 benchmark (admin)
export const classifyTaskAPI = async (data) => (await axios.post(`${API}/router/classify`, data, { headers: headers() })).data
export const getRouterStatsAPI = async () => (await axios.get(`${API}/router/stats`, { headers: headers() })).data
export const runBenchmarkAPI = async () => (await axios.post(`${API}/router/benchmark`, {}, { headers: headers() })).data
