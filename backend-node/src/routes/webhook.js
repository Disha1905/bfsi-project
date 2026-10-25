const express = require('express');
const router  = express.Router();

router.post('/', function(req, res) {
  console.log('Webhook received:', req.body);
  res.json({ message: 'Webhook received', data: req.body });
});

module.exports = router;
