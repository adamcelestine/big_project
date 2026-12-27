const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const { updateEnrollmentSchema } = require('../validators/enrollmentValidator');
const { myEnrollments, updateEnrollment } = require('../controllers/enrollmentsController');

router.get('/me', requireAuth, myEnrollments);
router.patch('/:id', requireAuth, requireRole('admin'), validate(updateEnrollmentSchema), updateEnrollment);

module.exports = router;