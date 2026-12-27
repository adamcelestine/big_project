const { z } = require('zod');

const updateEnrollmentSchema = z.object({
  status: z.enum(['registered', 'waitlisted', 'cancelled', 'attended'])
});

module.exports = { updateEnrollmentSchema };