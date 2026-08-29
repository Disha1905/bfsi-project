const express = require('express')
const mongoose = require('mongoose')
require('dotenv').config()

const webhookRoutes = require('./routes/webhook')
const notificationRoutes = require('./routes/notifications')

const app = express()
app.use(express.json())

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err))

app.use('/webhook', webhookRoutes)
app.use('/notifications', notificationRoutes)

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' })
})

const PORT = process.env.PORT || 4000
app.listen(PORT, () =>
  console.log('Node.js service on port ' + PORT)
)
