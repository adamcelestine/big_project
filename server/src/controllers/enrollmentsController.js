const supabase = require('../config/supabase');

async function enroll(req, res, next) {
  try {
    const { id: eventId } = req.params;
    const studentId = req.user.id;

    // 1. Event must exist and be published
    const { data: event, error: eventError } = await supabase
      .from('events').select('*').eq('id', eventId).single();

    if (eventError || !event) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Event not found.' }
      });
    }

    if (event.status !== 'published') {
      return res.status(409).json({
        success: false,
        error: { code: 'NOT_OPEN', message: 'This event is not open for enrollment.' }
      });
    }

    // 2. Deadline check
    if (new Date() > new Date(event.registration_deadline)) {
      return res.status(409).json({
        success: false,
        error: { code: 'DEADLINE_PASSED', message: 'Registration deadline has passed.' }
      });
    }

    // 3. Check for an existing enrollment (including cancelled ones)
    const { data: existing } = await supabase
      .from('enrollments')
      .select('*')
      .eq('student_id', studentId)
      .eq('event_id', eventId)
      .maybeSingle();

    if (existing && existing.status !== 'cancelled') {
      return res.status(409).json({
        success: false,
        error: { code: 'ALREADY_ENROLLED', message: 'You are already enrolled in this event.' }
      });
    }

    // 4. Seat capacity check
    const { count: takenSeats } = await supabase
      .from('enrollments')
      .select('*', { count: 'exact', head: true })
      .eq('event_id', eventId)
      .in('status', ['registered', 'attended']);

    if ((takenSeats || 0) >= event.capacity) {
      return res.status(409).json({
        success: false,
        error: { code: 'EVENT_FULL', message: 'This event has no seats left.' }
      });
    }

    // 5. Create or re-activate the enrollment
    let result;
    if (existing) {
      result = await supabase
        .from('enrollments')
        .update({ status: 'registered', updated_at: new Date().toISOString() })
        .eq('id', existing.id)
        .select()
        .single();
    } else {
      result = await supabase
        .from('enrollments')
        .insert({ student_id: studentId, event_id: eventId, status: 'registered' })
        .select()
        .single();
    }

    if (result.error) throw result.error;

    res.status(201).json({ success: true, data: result.data });
  } catch (err) {
    next(err);
  }
}

async function cancelEnrollment(req, res, next) {
  try {
    const { id: eventId } = req.params;
    const studentId = req.user.id;

    const { data: event } = await supabase
      .from('events').select('start_at').eq('id', eventId).single();

    if (!event) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Event not found.' }
      });
    }

    if (new Date() > new Date(event.start_at)) {
      return res.status(409).json({
        success: false,
        error: { code: 'EVENT_STARTED', message: 'Cannot cancel after the event has started.' }
      });
    }

    const { data, error } = await supabase
      .from('enrollments')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('student_id', studentId)
      .eq('event_id', eventId)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Enrollment not found.' }
      });
    }

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function myEnrollments(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('enrollments')
      .select('*, events(*)')
      .eq('student_id', req.user.id)
      .order('enrolled_at', { ascending: false });

    if (error) throw error;

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function eventParticipants(req, res, next) {
  try {
    const { id: eventId } = req.params;

    const { data, error } = await supabase
      .from('enrollments')
      .select('*, profiles(full_name, email, register_no, department, year)')
      .eq('event_id', eventId)
      .order('enrolled_at', { ascending: true });

    if (error) throw error;

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function updateEnrollment(req, res, next) {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('enrollments')
      .update({ ...req.body, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Enrollment not found.' }
      });
    }

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  enroll, cancelEnrollment, myEnrollments, eventParticipants, updateEnrollment
};