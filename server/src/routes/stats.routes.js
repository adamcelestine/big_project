const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const requireRole = require('../middleware/requireRole');
const { getStats } = require('../controllers/statsController');

router.get('/', requireAuth, requireRole('admin'), getStats);

module.exports = router;