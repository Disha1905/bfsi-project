import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL
})

export const generateReport = async (reportType, dateRange) => {
  const res = await API.post('/api/v1/reports/generate',
    { reportType, dateRange })
  return res.data
}

export const getReports = async () => {
  const res = await API.get('/api/v1/reports')
  return res.data
}
