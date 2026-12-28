import { useState, useEffect } from 'react';
import api from '../../api/client';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/stats');
      setStats(data.data);
    } catch (err) {
      setError('Could not load dashboard stats.');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;
  if (error) return <p style={{ padding: 20, color: 'red' }}>{error}</p>;

  const cards = [
    { label: 'Total Students', value: stats.total_students },
    { label: 'Total Events', value: stats.total_events },
    { label: 'Upcoming Events', value: stats.upcoming_events },
    { label: 'Enrollments This Week', value: stats.enrollments_this_week }
  ];

  return (
    <div style={{ padding: 20 }}>
      <h2>Admin Dashboard</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        {cards.map((card) => (
          <div
            key={card.label}
            style={{ border: '1px solid #ccc', borderRadius: 8, padding: 20, textAlign: 'center' }}
          >
            <div style={{ fontSize: 32, fontWeight: 'bold' }}>{card.value}</div>
            <div>{card.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;