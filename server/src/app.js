const express = require('express');
const cors = require('cors');
require('dotenv').config();

const errorHandler = require('./middleware/errorHandler');
const eventsRoutes = require('./routes/events.routes');
const authRoutes = require('./routes/auth.routes');
const studentsRoutes = require('./routes/students.routes');
const enrollmentsRoutes = require('./routes/enrollments.routes');
const enrollmentsMeRoutes = require('./routes/enrollmentsMe.routes');
const app = express();
const statsRoutes = require('./routes/stats.routes');

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use('/api/events', enrollmentsRoutes);
app.use('/api/enrollments', enrollmentsMeRoutes);

app.get('/api/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

app.use('/api/events', eventsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/stats', statsRoutes);

app.use(errorHandler);

module.exports = app;