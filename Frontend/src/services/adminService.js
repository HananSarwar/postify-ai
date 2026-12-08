import axios from 'axios'

const API = import.meta.env.VITE_API_URL + '/admin'

const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` })

export const getUsersAPI = async () => (await axios.get(`${API}/users`, { headers: headers() })).data
export const updateUserAPI = async (id, data) => (await axios.put(`${API}/users/${id}`, data, { headers: headers() })).data
