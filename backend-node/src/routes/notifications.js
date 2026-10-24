const express = require('express')
const router  = express.Router()
const {
  sendAnomalyAlert,
  sendTaskReminder,
  sendReportReady
} = require('../services/emailService')

// POST /notify/anomaly
router.post('/anomaly', async (req, res) => {
  try {
    const result = await sendAnomalyAlert(req.body)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /notify/task-reminder
router.post('/task-reminder', async (req, res) => {
  try {
    const result = await sendTaskReminder(req.body)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /notify/report-ready
router.post('/report-ready', async (req, res) => {
  try {
    const result = await sendReportReady(req.body)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /notify/logs
router.get('/logs', (req, res) => {
  res.json({
    message: 'Notification service is active.',
    smtp_configured: !!(process.env.SMTP_USER && process.env.SMTP_PASS),
    endpoints: [
      'POST /notify/anomaly',
      'POST /notify/task-reminder',
      'POST /notify/report-ready'
    ]
  })
})

module.exports = router