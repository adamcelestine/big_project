import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client';

function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadEvent();
  }, [id]);

  async function loadEvent() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/events/${id}`);
      setEvent(data.data);
    } catch (err) {
      setError('Could not load this event.');
    } finally {
      setLoading(false);
    }
  }

  async function handleEnroll() {
    setActionLoading(true);
    setError('');
    try {
      await api.post(`/events/${id}/enroll`);
      await loadEvent();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not enroll.');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleCancel() {
    setActionLoading(true);
    setError('');
    try {
      await api.delete(`/events/${id}/enroll`);
      await loadEvent();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not cancel.');
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;
  if (!event) return <p style={{ padding: 20 }}>Event not found.</p>;

  const isRegistered = event.my_status === 'registered';

  return (
    <div style={{ padding: 20, maxWidth: 600 }}>
      <h2>{event.title}</h2>
      <p>{event.description}</p>
      <p><strong>Category:</strong> {event.category}</p>
      <p><strong>Venue:</strong> {event.venue}</p>
      <p><strong>Starts:</strong> {new Date(event.start_at).toLocaleString()}</p>
      <p><strong>Ends:</strong> {new Date(event.end_at).toLocaleString()}</p>
      <p><strong>Registration deadline:</strong> {new Date(event.registration_deadline).toLocaleString()}</p>
      <p><strong>Seats left:</strong> {event.seats_left}</p>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {isRegistered ? (
        <button onClick={handleCancel} disabled={actionLoading}>
          {actionLoading ? 'Cancelling...' : 'Cancel Enrollment'}
        </button>
      ) : (
        <button onClick={handleEnroll} disabled={actionLoading}>
          {actionLoading ? 'Enrolling...' : 'Enroll'}
        </button>
      )}
    </div>
  );
}

export default EventDetails;