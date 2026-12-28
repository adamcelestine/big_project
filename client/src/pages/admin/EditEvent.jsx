import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import EventForm from '../../components/EventForm';

function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);

  useEffect(() => {
    api.get(`/events/${id}`).then(({ data }) => setEvent(data.data));
  }, [id]);

  async function handleSubmit(payload) {
    await api.put(`/events/${id}`, payload);
    navigate('/admin/events');
  }

  if (!event) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Edit Event</h2>
      <EventForm initialData={event} onSubmit={handleSubmit} submitLabel="Save Changes" />
    </div>
  );
}

export default EditEvent;