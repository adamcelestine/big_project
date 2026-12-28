import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    setLoading(true);
    try {
      const { data } = await api.get('/events');
      setEvents(data.data);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(id, status) {
    await api.put(`/events/${id}`, { status });
    loadEvents();
  }

  async function handleDelete(id) {
    if (!confirm('Delete this event? This only works if it has no enrollments.')) return;
    try {
      await api.delete(`/events/${id}`);
      loadEvents();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Could not delete.');
    }
  }

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Manage Events</h2>
      <Link to="/admin/events/new"><button>+ New Event</button></Link>

      <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', width: '100%', marginTop: 16 }}>
        <thead>
          <tr><th>Title</th><th>Category</th><th>Start</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id}>
              <td>{event.title}</td>
              <td>{event.category}</td>
              <td>{new Date(event.start_at).toLocaleString()}</td>
              <td>
                <select value={event.status} onChange={(e) => handleStatusChange(event.id, e.target.value)}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="completed">Completed</option>
                </select>
              </td>
              <td>
                <Link to={`/admin/events/${event.id}/edit`}>Edit</Link>{' | '}
                <Link to={`/admin/events/${event.id}/participants`}>Participants</Link>{' | '}
                <button onClick={() => handleDelete(event.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ManageEvents;