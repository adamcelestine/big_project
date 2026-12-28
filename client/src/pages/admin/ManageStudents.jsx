import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (department) params.department = department;
      const { data } = await api.get('/students', { params });
      setStudents(data.data);
    } finally {
      setLoading(false);
    }
  }

  function handleFilterSubmit(e) {
    e.preventDefault();
    load();
  }

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Manage Students</h2>

      <form onSubmit={handleFilterSubmit} style={{ marginBottom: 16 }}>
        <input placeholder="Search by name..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <input placeholder="Department" value={department} onChange={(e) => setDepartment(e.target.value)} />
        <button type="submit">Filter</button>
      </form>

      <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Department</th><th>Year</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td>{s.full_name || '—'}</td>
              <td>{s.email}</td>
              <td>{s.department || '—'}</td>
              <td>{s.year || '—'}</td>
              <td>{s.is_active ? 'Active' : 'Deactivated'}</td>
              <td><Link to={`/admin/students/${s.id}`}>View / Edit</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ManageStudents;