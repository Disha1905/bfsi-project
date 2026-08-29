const express = require('express')
const router = express.Router()
const Notification = require('../models/Notification')

router.get('/:user_id', async (req, res) => {
  const { org_id, page = 1, limit = 20 } = req.query
  const notifications = await Notification
    .find({ org_id })
    .sort({ created_at: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
  const unread_count = await Notification
    .countDocuments({ org_id, is_read: false })
  res.json({ notifications, unread_count })
})

router.patch('/:id/read', async (req, res) => {
  await Notification.findByIdAndUpdate(
    req.params.id, { is_read: true }
  )
  res.json({ status: 'updated' })
})

module.exports = router
