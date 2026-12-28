import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import EventForm from '../../components/EventForm';

function NewEvent() {
  const navigate = useNavigate();

  async function handleSubmit(payload) {
    await api.post('/events', payload);
    navigate('/admin/events');
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>New Event</h2>
      <EventForm onSubmit={handleSubmit} submitLabel="Create Event" />
    </div>
  );
}

export default NewEvent;