const Notification = require('../models/Notification')

exports.createNotification = async (data) => {
  return await Notification.create(data)
}

exports.getUnreadCount = async (org_id) => {
  return await Notification.countDocuments({
    org_id, is_read: false
  })
}

exports.markAllRead = async (org_id) => {
  return await Notification.updateMany(
    { org_id }, { is_read: true }
  )
}
