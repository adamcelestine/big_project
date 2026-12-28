import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <nav style={{ display: 'flex', gap: 16, padding: 12, borderBottom: '1px solid #ccc' }}>
      <Link to="/events">Events</Link>
      {user.role === 'student' && <Link to="/my-enrollments">My Enrollments</Link>}
      {user.role === 'admin' && <Link to="/admin/events">Manage Events</Link>}{user.role === 'admin' && <Link to="/admin/students">Manage Students</Link>}
      <Link to="/profile">Profile</Link>
      <span style={{ marginLeft: 'auto' }}>{user.email} ({user.role})</span>
      <button onClick={logout}>Log out</button>
    </nav>
  );
}

export default Navbar;