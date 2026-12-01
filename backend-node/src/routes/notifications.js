const express = require('express');
const { createClient } = require('redis');
const router = express.Router();

let notifications = [
  { id: 1, type: 'alert',   title: 'High Risk Entity Detected',   message: 'Apex FinServe NBFC flagged with risk score 0.82', time: '2 min ago',  read: false },
  { id: 2, type: 'warning', title: 'Task Overdue',                 message: 'Capital Adequacy Reporting is past due date',      time: '15 min ago', read: false },
  { id: 3, type: 'info',    title: 'New RBI Circular',             message: 'RBI/2024-25/42 on KYC guidelines indexed',         time: '1 hr ago',   read: false },
];

(async () => {
  try {
    const redisUrl = process.env.REDIS_URL || 'redis://redis:6379';
    const subscriber = createClient({ url: redisUrl });
    subscriber.on('error', (err) => console.log('[Redis Sub]', err.message));
    await subscriber.connect();
    await subscriber.subscribe('compliance_alerts', (rawMessage) => {
      try {
        const alert = JSON.parse(rawMessage);
        notifications.unshift({
          id: Date.now(),
          type: alert.severity === 'HIGH' ? 'alert' : 'warning',
          title: alert.type || 'Compliance Agent Alert',
          message: alert.message,
          time: 'Just now',
          read: false
        });
        if (notifications.length > 50) notifications.pop();
        console.log('[Redis Pub/Sub] New compliance alert ingested:', alert.message);
      } catch (e) {
        console.error('[Redis Sub] Parse error:', e.message);
      }
    });
    console.log('Subscribed to Redis compliance_alerts channel');
  } catch (err) {
    console.log('Redis subscriber fallback mode:', err.message);
  }
})();

router.get('/', function(req, res) {
  res.json({
    notifications: notifications,
    total: notifications.length,
    unread: notifications.filter((n) => !n.read).length,
  });
});

router.post('/read', function(req, res) {
  notifications = notifications.map((n) => Object.assign({}, n, { read: true }));
  res.json({ message: 'All marked as read', unread: 0 });
});

module.exports = router;
