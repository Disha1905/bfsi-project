const express = require('express');
const router  = express.Router();

let notifications = [
  { id: 1, type: 'alert',   title: 'High Risk Entity Detected',   message: 'State Bank of India flagged with risk score 0.82', time: '2 min ago',  read: false },
  { id: 2, type: 'warning', title: 'Task Overdue',                 message: 'Capital Adequacy Reporting is past due date',       time: '15 min ago', read: false },
  { id: 3, type: 'info',    title: 'New RBI Circular',             message: 'RBI/2024/089 on KYC guidelines published',          time: '1 hr ago',   read: false },
  { id: 4, type: 'alert',   title: 'Anomaly Detected',             message: '3 suspicious transactions flagged for review',      time: '2 hr ago',   read: true  },
  { id: 5, type: 'success', title: 'ML Model Retrained',           message: 'IsolationForest updated with 320 samples',          time: '3 hr ago',   read: true  },
  { id: 6, type: 'warning', title: 'Compliance Deadline Tomorrow', message: 'STR Filing due by 2026-10-30',                      time: '5 hr ago',   read: true  },
];

router.get('/', function(req, res) {
  res.json({
    notifications: notifications,
    total:         notifications.length,
    unread:        notifications.filter(function(n) { return !n.read; }).length,
  });
});

router.post('/read', function(req, res) {
  notifications = notifications.map(function(n) { return Object.assign({}, n, { read: true }); });
  res.json({ message: 'All marked as read', unread: 0 });
});

module.exports = router;
