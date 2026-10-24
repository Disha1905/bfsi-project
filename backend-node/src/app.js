const express = require('express')
const cors    = require('cors')
require('dotenv').config()

const notificationRoutes = require('./routes/notifications')
const webhookRoutes      = require('./routes/webhook')

const app  = express()
const PORT = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

// ── Routes ───────────────────────────────────────────────────────
app.use('/notify',  notificationRoutes)
app.use('/webhook', webhookRoutes)

// ── Health ───────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: 'BFSI Notification Service running ✅',
    port: PORT
  })
})

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'notification',
    port: PORT,
    smtp_configured: !!(process.env.SMTP_USER && process.env.SMTP_PASS)
  })
})

app.listen(PORT, () => {
  console.log(`🔔 Notification Service running on port ${PORT}`)
})