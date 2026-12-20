const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});
const errorHandler = require('./middleware/errorHandler');

// ... existing code ...

app.use(errorHandler);

module.exports = app;
