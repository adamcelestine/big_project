import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, AdminRoute } from './routes/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import EventsList from './pages/EventsList';
import MyEnrollments from './pages/MyEnrollments';
import Profile from './pages/Profile';
import EventDetails from './pages/EventDetails';
import Dashboard from './pages/admin/Dashboard';
import ManageEvents from './pages/admin/ManageEvents';
import NewEvent from './pages/admin/NewEvent';
import EditEvent from './pages/admin/EditEvent';
import Participants from './pages/admin/Participants';
import ManageStudents from './pages/admin/ManageStudents';
import StudentDetails from './pages/admin/StudentDetails';



function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<ProtectedRoute><EventsList /></ProtectedRoute>} />
          <Route path="/events" element={<ProtectedRoute><EventsList /></ProtectedRoute>} />
          <Route path="/my-enrollments" element={<ProtectedRoute><MyEnrollments /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/admin" element={<AdminRoute><Dashboard /></AdminRoute>} />
          <Route path="/admin/events" element={<AdminRoute><ManageEvents /></AdminRoute>} />
          <Route path="/admin/events/new" element={<AdminRoute><NewEvent /></AdminRoute>} />
          <Route path="/admin/events/:id/edit" element={<AdminRoute><EditEvent /></AdminRoute>} />
          <Route path="/admin/events/:id/participants" element={<AdminRoute><Participants /></AdminRoute>} />
          <Route path="/admin/students" element={<AdminRoute><ManageStudents /></AdminRoute>} />
          <Route path="/admin/students/:id" element={<AdminRoute><StudentDetails /></AdminRoute>} />
          <Route path="/events/:id" element={<ProtectedRoute><EventDetails /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;