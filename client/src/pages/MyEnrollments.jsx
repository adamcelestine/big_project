import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

function MyEnrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadEnrollments();
  }, []);

  async function loadEnrollments() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/enrollments/me');
      setEnrollments(data.data);
    } catch (err) {
      setError('Could not load your enrollments.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(eventId) {
    try {
      await api.delete(`/events/${eventId}/enroll`);
      await loadEnrollments();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Could not cancel.');
    }
  }

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;
  if (error) return <p style={{ padding: 20, color: 'red' }}>{error}</p>;

  const now = new Date();
  const upcoming = enrollments.filter((e) => new Date(e.events.start_at) >= now);
  const past = enrollments.filter((e) => new Date(e.events.start_at) < now);

  function renderRow(enrollment) {
    const event = enrollment.events;
    const canCancel = enrollment.status === 'registered' && new Date(event.start_at) > now;
    return (
      <tr key={enrollment.id}>
        <td><Link to={`/events/${event.id}`}>{event.title}</Link></td>
        <td>{new Date(event.start_at).toLocaleString()}</td>
        <td>{enrollment.status}</td>
        <td>
          {canCancel && (
            <button onClick={() => handleCancel(event.id)}>Cancel</button>
          )}
        </td>
      </tr>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>My Enrollments</h2>

      <h3>Upcoming</h3>
      {upcoming.length === 0 ? (
        <p>No upcoming enrollments.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', width: '100%', marginBottom: 24 }}>
          <thead>
            <tr><th>Event</th><th>Date</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>{upcoming.map(renderRow)}</tbody>
        </table>
      )}

      <h3>Past</h3>
      {past.length === 0 ? (
        <p>No past enrollments.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr><th>Event</th><th>Date</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>{past.map(renderRow)}</tbody>
        </table>
      )}
    </div>
  );
}

export default MyEnrollments;