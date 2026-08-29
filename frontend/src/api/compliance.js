import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL
})

export const queryRAG = async ({ question, regulator }) => {
  const res = await API.post('/api/v1/qa/query',
    { question, regulator })
  return res.data
}

export const getCirculars = async () => {
  const res = await API.get('/api/v1/circulars')
  return res.data
}

export const getRiskScore = async () => {
  const res = await API.get('/api/v1/risk/score')
  return res.data
}

export const getUpcomingDeadlines = async () => {
  const res = await API.get('/api/v1/deadlines/upcoming')
  return res.data
}

export const submitFeedback = async (queryId, rating) => {
  const res = await API.post('/api/v1/qa/feedback',
    { query_id: queryId, rating })
  return res.data
}
