import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    department: '',
    year: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        full_name: user.full_name || '',
        phone: user.phone || '',
        department: user.department || '',
        year: user.year || ''
      });
    }
  }, [user]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    try {
      const payload = { ...form };
      if (payload.year) payload.year = Number(payload.year);
      else delete payload.year;

      await api.put(`/students/${user.id}`, payload);
      setMessage('Profile updated.');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not update profile.');
    } finally {
      setLoading(false);
    }
  }

  if (!user) return null;

  return (
    <div style={{ padding: 20, maxWidth: 400 }}>
      <h2>My Profile</h2>
      <p><strong>Email:</strong> {user.email}</p>
      {user.register_no && <p><strong>Register No:</strong> {user.register_no}</p>}

      <form onSubmit={handleSubmit}>
        <div>
          <label>Full Name</label>
          <input
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            style={{ display: 'block', width: '100%', marginBottom: 12 }}
          />
        </div>
        <div>
          <label>Phone</label>
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            style={{ display: 'block', width: '100%', marginBottom: 12 }}
          />
        </div>
        <div>
          <label>Department</label>
          <input
            name="department"
            value={form.department}
            onChange={handleChange}
            style={{ display: 'block', width: '100%', marginBottom: 12 }}
          />
        </div>
        <div>
          <label>Year</label>
          <input
            name="year"
            type="number"
            min="1"
            max="5"
            value={form.year}
            onChange={handleChange}
            style={{ display: 'block', width: '100%', marginBottom: 12 }}
          />
        </div>
        {message && <p style={{ color: 'green' }}>{message}</p>}
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save'}
        </button>
      </form>
    </div>
  );
}

export default Profile;