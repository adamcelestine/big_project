import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';

function Participants() {
  const { id } = useParams();
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, [id]);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get(`/events/${id}/enrollments`);
      setParticipants(data.data);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(enrollmentId, status) {
    await api.patch(`/enrollments/${enrollmentId}`, { status });
    load();
  }

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <div style={{ padding: 20 }}>
      <Link to="/admin/events">← Back to Manage Events</Link>
      <h2>Participants</h2>

      {participants.length === 0 ? (
        <p>No one has enrolled yet.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Register No</th><th>Department</th><th>Year</th><th>Status</th></tr>
          </thead>
          <tbody>
            {participants.map((p) => (
              <tr key={p.id}>
                <td>{p.profiles?.full_name || '—'}</td>
                <td>{p.profiles?.email}</td>
                <td>{p.profiles?.register_no || '—'}</td>
                <td>{p.profiles?.department || '—'}</td>
                <td>{p.profiles?.year || '—'}</td>
                <td>
                  <select value={p.status} onChange={(e) => handleStatusChange(p.id, e.target.value)}>
                    <option value="registered">Registered</option>
                    <option value="waitlisted">Waitlisted</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="attended">Attended</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Participants;