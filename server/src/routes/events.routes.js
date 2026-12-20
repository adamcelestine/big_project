const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const { createEventSchema, updateEventSchema } = require('../validators/eventValidator');
const {
  listEvents, getEvent, createEvent, updateEvent, deleteEvent
} = require('../controllers/eventsController');

router.get('/', requireAuth, listEvents);
router.get('/:id', requireAuth, getEvent);
router.post('/', requireAuth, requireRole('admin'), validate(createEventSchema), createEvent);
router.put('/:id', requireAuth, requireRole('admin'), validate(updateEventSchema), updateEvent);
router.delete('/:id', requireAuth, requireRole('admin'), deleteEvent);

module.exports = router;