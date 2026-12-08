import axios from 'axios'

const API = import.meta.env.VITE_API_URL + '/social'

const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` })

export const getConnectedAccounts = async () => (await axios.get(`${API}/accounts`, { headers: headers() })).data

// Ask the backend for the platform's login page, then go there
export const connectPlatform = async (platform) => {
  const { data } = await axios.get(`${API}/connect/${platform}`, { headers: headers() })
  window.location.href = data.url
}

export const disconnectAccount = async (platform) => (await axios.delete(`${API}/disconnect/${platform}`, { headers: headers() })).data
