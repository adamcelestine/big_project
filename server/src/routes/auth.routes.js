const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');

router.get('/me', requireAuth, (req, res) => {
  res.json({ success: true, data: req.user });
});

module.exports = router;