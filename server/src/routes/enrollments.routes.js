const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const { updateEnrollmentSchema } = require('../validators/enrollmentValidator');
const {
  enroll, cancelEnrollment, myEnrollments, eventParticipants, updateEnrollment
} = require('../controllers/enrollmentsController');

// mounted at /api/events/:id/enroll and /api/events/:id/enrollments
router.post('/:id/enroll', requireAuth, enroll);
router.delete('/:id/enroll', requireAuth, cancelEnrollment);
router.get('/:id/enrollments', requireAuth, requireRole('admin'), eventParticipants);

module.exports = router;