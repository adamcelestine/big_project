const supabase = require('../config/supabase');

async function listEvents(req, res, next) {
  try {
    const { status, category, search, page = 1 } = req.query;
    const limit = 10;
    const offset = (page - 1) * limit;

    let query = supabase.from('events').select('*', { count: 'exact' });

    if (req.user.role === 'student') {
      query = query.eq('status', 'published');
    } else if (status) {
      query = query.eq('status', status);
    }

    if (category) query = query.eq('category', category);
    if (search) query = query.ilike('title', `%${search}%`);

    query = query.range(offset, offset + limit - 1).order('start_at', { ascending: true });

    const { data, error, count } = await query;
    if (error) throw error;

    res.json({
      success: true,
      data,
      meta: { page: Number(page), limit, total: count }
    });
  } catch (err) {
    next(err);
  }
}

async function getEvent(req, res, next) {
  try {
    const { id } = req.params;
    const { data: event, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !event) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Event not found.' }
      });
    }

    const { count: enrolledCount } = await supabase
      .from('enrollments')
      .select('*', { count: 'exact', head: true })
      .eq('event_id', id)
      .in('status', ['registered', 'attended']);

    const seats_left = event.capacity - (enrolledCount || 0);

    let myStatus = null;
    if (req.user.role === 'student') {
      const { data: myEnrollment } = await supabase
        .from('enrollments')
        .select('status')
        .eq('event_id', id)
        .eq('student_id', req.user.id)
        .maybeSingle();
      myStatus = myEnrollment?.status || null;
    }

    res.json({ success: true, data: { ...event, seats_left, my_status: myStatus } });
  } catch (err) {
    next(err);
  }
}

async function createEvent(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('events')
      .insert({ ...req.body, status: 'draft', created_by: req.user.id })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function updateEvent(req, res, next) {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('events')
      .update(req.body)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Event not found.' }
      });
    }

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function deleteEvent(req, res, next) {
  try {
    const { id } = req.params;

    const { count } = await supabase
      .from('enrollments')
      .select('*', { count: 'exact', head: true })
      .eq('event_id', id);

    if (count > 0) {
      return res.status(409).json({
        success: false,
        error: { code: 'HAS_ENROLLMENTS', message: 'Cannot delete an event with enrollments. Cancel it instead.' }
      });
    }

    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) throw error;

    res.json({ success: true, data: { id } });
  } catch (err) {
    next(err);
  }
}

module.exports = { listEvents, getEvent, createEvent, updateEvent, deleteEvent };