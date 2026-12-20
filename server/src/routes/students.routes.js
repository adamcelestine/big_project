const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const { updateStudentSchema } = require('../validators/studentValidator');
const {
  listStudents, getStudent, updateStudent, deleteStudent
} = require('../controllers/studentsController');

router.get('/', requireAuth, requireRole('admin'), listStudents);
router.get('/:id', requireAuth, getStudent);
router.put('/:id', requireAuth, validate(updateStudentSchema), updateStudent);
router.delete('/:id', requireAuth, requireRole('admin'), deleteStudent);

module.exports = router;