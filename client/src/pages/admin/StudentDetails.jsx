import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/client';

function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    load();
  }, [id]);

  async function load() {
    const { data } = await api.get(`/students/${id}`);
    setStudent(data.data);
    setForm({
      full_name: data.data.full_name || '',
      phone: data.data.phone || '',
      department: data.data.department || '',
      year: data.data.year || '',
      register_no: data.data.register_no || ''
    });
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { ...form };
      if (payload.year) payload.year = Number(payload.year);
      else delete payload.year;
      await api.put(`/students/${id}`, payload);
      navigate('/admin/students');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not update student.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDeactivate() {
    if (!confirm('Deactivate this student?')) return;
    await api.delete(`/students/${id}`);
    navigate('/admin/students');
  }

  if (!student) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <div style={{ padding: 20, maxWidth: 400 }}>
      <Link to="/admin/students">← Back to Manage Students</Link>
      <h2>Student Details</h2>
      <p><strong>Email:</strong> {student.email}</p>
      <p><strong>Status:</strong> {student.is_active ? 'Active' : 'Deactivated'}</p>

      <h3>Enrollment History</h3>
      {student.enrollments?.length > 0 ? (
        <ul>
          {student.enrollments.map((e) => (
            <li key={e.id}>{e.events?.title} — {e.status}</li>
          ))}
        </ul>
      ) : <p>No enrollments yet.</p>}

      <h3>Edit Profile</h3>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Full Name</label>
          <input name="full_name" value={form.full_name} onChange={handleChange} style={{ display: 'block', width: '100%', marginBottom: 12 }} />
        </div>
        <div>
          <label>Register No</label>
          <input name="register_no" value={form.register_no} onChange={handleChange} style={{ display: 'block', width: '100%', marginBottom: 12 }} />
        </div>
        <div>
          <label>Phone</label>
          <input name="phone" value={form.phone} onChange={handleChange} style={{ display: 'block', width: '100%', marginBottom: 12 }} />
        </div>
        <div>
          <label>Department</label>
          <input name="department" value={form.department} onChange={handleChange} style={{ display: 'block', width: '100%', marginBottom: 12 }} />
        </div>
        <div>
          <label>Year</label>
          <input type="number" min="1" max="5" name="year" value={form.year} onChange={handleChange} style={{ display: 'block', width: '100%', marginBottom: 12 }} />
        </div>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
      </form>

      <button onClick={handleDeactivate} style={{ marginTop: 16 }}>Deactivate Student</button>
    </div>
  );
}

export default StudentDetails;