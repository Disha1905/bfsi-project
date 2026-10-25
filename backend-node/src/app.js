const express = require('express');
const cors    = require('cors');
require('dotenv').config();

const notificationRoutes = require('./routes/notifications');
const webhookRoutes      = require('./routes/webhook');

const app  = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use('/notifications', notificationRoutes);
app.use('/notify',        notificationRoutes);
app.use('/webhook',       webhookRoutes);

app.get('/', function(req, res) {
  res.json({ message: 'BFSI Notification Service running', port: PORT });
});

app.get('/health', function(req, res) {
  res.json({ status: 'healthy', service: 'notification', port: PORT });
});

app.listen(PORT, function() {
  console.log('Notification Service running on port ' + PORT);
});
