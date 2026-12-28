const supabase = require('../config/supabase');

async function getStats(req, res, next) {
  try {
    const { count: totalStudents } = await supabase
      .from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student');

    const { count: totalEvents } = await supabase
      .from('events').select('*', { count: 'exact', head: true });

    const { count: upcomingEvents } = await supabase
      .from('events')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published')
      .gte('start_at', new Date().toISOString());

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const { count: enrollmentsThisWeek } = await supabase
      .from('enrollments')
      .select('*', { count: 'exact', head: true })
      .gte('enrolled_at', oneWeekAgo.toISOString());

    res.json({
      success: true,
      data: {
        total_students: totalStudents || 0,
        total_events: totalEvents || 0,
        upcoming_events: upcomingEvents || 0,
        enrollments_this_week: enrollmentsThisWeek || 0
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStats };