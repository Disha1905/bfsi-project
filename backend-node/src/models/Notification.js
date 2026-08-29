const mongoose = require('mongoose')

const NotificationSchema = new mongoose.Schema({
  user_id:   { type: String },
  org_id:    { type: String },
  type:      {
    type: String,
    enum: ['circular', 'deadline', 'anomaly', 'system']
  },
  title:     { type: String, required: true },
  message:   { type: String },
  severity:  {
    type: String,
    enum: ['info', 'warning', 'critical'],
    default: 'info'
  },
  is_read:   { type: Boolean, default: false },
  metadata:  { type: mongoose.Schema.Types.Mixed },
  created_at:{ type: Date, default: Date.now }
})

module.exports = mongoose.model(
  'Notification', NotificationSchema
)
