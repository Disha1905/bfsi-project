import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL
})

export const getFlaggedTransactions = async () => {
  const res = await API.get('/api/v1/anomaly/flagged')
  return res.data
}

export const detectAnomaly = async (transactions) => {
  const res = await API.post('/api/v1/anomaly/detect',
    { transactions })
  return res.data
}
