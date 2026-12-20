const supabase = require('../config/supabase');

async function listStudents(req, res, next) {
  try {
    const { search, department, year, page = 1 } = req.query;
    const limit = 10;
    const offset = (page - 1) * limit;

    let query = supabase.from('profiles').select('*', { count: 'exact' }).eq('role', 'student');

    if (search) query = query.ilike('full_name', `%${search}%`);
    if (department) query = query.eq('department', department);
    if (year) query = query.eq('year', year);

    query = query.range(offset, offset + limit - 1).order('created_at', { ascending: false });

    const { data, error, count } = await query;
    if (error) throw error;

    res.json({ success: true, data, meta: { page: Number(page), limit, total: count } });
  } catch (err) {
    next(err);
  }
}

async function getStudent(req, res, next) {
  try {
    const { id } = req.params;

    if (req.user.role !== 'admin' && req.user.id !== id) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You can only view your own profile.' }
      });
    }

    const { data: student, error } = await supabase
      .from('profiles').select('*').eq('id', id).single();

    if (error || !student) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Student not found.' }
      });
    }

    const { data: enrollments } = await supabase
      .from('enrollments').select('*, events(title, start_at)').eq('student_id', id);

    res.json({ success: true, data: { ...student, enrollments: enrollments || [] } });
  } catch (err) {
    next(err);
  }
}

async function updateStudent(req, res, next) {
  try {
    const { id } = req.params;

    if (req.user.role !== 'admin' && req.user.id !== id) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You can only edit your own profile.' }
      });
    }

    const updates = { ...req.body };
    if (req.user.role !== 'admin') {
      delete updates.role;
    }

    if (Object.keys(updates).length === 0) {
      const { data: current, error: fetchError } = await supabase
        .from('profiles').select('*').eq('id', id).single();

      if (fetchError || !current) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Student not found.' }
        });
      }
      return res.json({ success: true, data: current });
    }

    const { data, error } = await supabase
      .from('profiles').update(updates).eq('id', id).select().single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Student not found.' }
      });
    }

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const { id } = req.params;
    const hard = req.query.hard === 'true';

    if (hard) {
      const { error } = await supabase.from('profiles').delete().eq('id', id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('profiles').update({ is_active: false }).eq('id', id);
      if (error) throw error;
    }

    res.json({ success: true, data: { id, deactivated: !hard } });
  } catch (err) {
    next(err);
  }
}

module.exports = { listStudents, getStudent, updateStudent, deleteStudent };