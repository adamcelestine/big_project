const { z } = require('zod');

const baseEventSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    category: z.enum(['workshop', 'hackathon', 'seminar', 'cultural', 'sports', 'other']),
    venue: z.string().min(1, 'Venue is required'),
    start_at: z.string().datetime({ offset: true }),
    end_at: z.string().datetime({ offset: true }),
    registration_deadline: z.string().datetime({ offset: true }),
    capacity: z.number().int().positive('Capacity must be greater than 0'),
    banner_url: z.string().url().optional()
});

const createEventSchema = baseEventSchema.refine(
    data => new Date(data.end_at) > new Date(data.start_at),
    { message: 'end_at must be after start_at', path: ['end_at'] }
).refine(
    data => new Date(data.registration_deadline) <= new Date(data.start_at),
    { message: 'registration_deadline must be on or before start_at', path: ['registration_deadline'] }
);

const updateEventSchema = baseEventSchema.partial().extend({
    status: z.enum(['draft', 'published', 'cancelled', 'completed']).optional()
});

module.exports = { createEventSchema, updateEventSchema };