import axios from 'axios'

const API = axios.create({
  baseURL: 'http://localhost:8000'
})

export const loginAPI = async (email, password) => {
  const formData = new FormData()
  formData.append('username', email)
  formData.append('password', password)
  const res = await API.post(
    '/api/v1/auth/login',
    formData
  )
  return res.data
}

export const registerAPI = async (data) => {
  const res = await API.post(
    '/api/v1/auth/register',
    data
  )
  return res.data
}

export const logoutAPI = async (token) => {
  const res = await API.post(
    '/api/v1/auth/logout',
    { token }
  )
  return res.data
}