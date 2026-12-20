const { z } = require('zod');

const updateStudentSchema = z.object({
  full_name: z.string().min(1).optional(),
  phone: z.string().optional(),
  department: z.string().optional(),
  year: z.number().int().min(1).max(5).optional(),
  role: z.enum(['student', 'admin']).optional() // only admin is allowed to actually change this
});

module.exports = { updateStudentSchema };