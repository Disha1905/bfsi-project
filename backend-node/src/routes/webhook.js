const express = require('express')
const router = express.Router()
const Notification = require('../models/Notification')

router.post('/circular-published', async (req, res) => {
  const { regulator, title, circular_id } = req.body
  try {
    await Notification.create({
      type: 'circular',
      title: 'New ' + regulator + ' Circular',
      message: title,
      metadata: { circular_id }
    })
    res.json({ status: 'queued' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/deadline-approaching', async (req, res) => {
  const { title, deadline, days_remaining } = req.body
  try {
    await Notification.create({
      type: 'deadline',
      title: 'Deadline in ' + days_remaining + ' day(s)',
      message: title,
      severity: days_remaining <= 1 ? 'critical' : 'warning'
    })
    res.json({ status: 'queued' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/anomaly-detected', async (req, res) => {
  const { transaction_id, anomaly_score, flag_level } = req.body
  if (flag_level !== 'Critical') {
    return res.json({ status: 'skipped' })
  }
  try {
    await Notification.create({
      type: 'anomaly',
      title: 'Critical Anomaly Detected',
      message: 'Transaction ' + transaction_id + ' flagged',
      severity: 'critical'
    })
    res.json({ status: 'queued' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
