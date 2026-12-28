import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

function EventsList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.search = search;
      const { data } = await api.get('/events', { params });
      setEvents(data.data);
    } catch (err) {
      setError('Could not load events.');
    } finally {
      setLoading(false);
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadEvents();
  }

  if (loading) return <p style={{ padding: 20 }}>Loading events...</p>;
  if (error) return <p style={{ padding: 20, color: 'red' }}>{error}</p>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Events</h2>

      <form onSubmit={handleSearchSubmit} style={{ marginBottom: 16 }}>
        <input
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {events.length === 0 ? (
        <p>No events found.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {events.map((event) => (
            <Link
              key={event.id}
              to={`/events/${event.id}`}
              style={{
                border: '1px solid #ccc',
                borderRadius: 8,
                padding: 16,
                textDecoration: 'none',
                color: 'inherit'
              }}
            >
              <h3>{event.title}</h3>
              <p>{event.category}</p>
              <p>{event.venue}</p>
              <p>{new Date(event.start_at).toLocaleString()}</p>
              <p>Seats left: {event.seats_left ?? event.capacity}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default EventsList;