import { useState } from 'react';

function toInputDateTime(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toISOWithOffset(localDateTime) {
  const d = new Date(localDateTime);
  return d.toISOString();
}

function EventForm({ initialData, onSubmit, submitLabel = 'Save' }) {
  const [form, setForm] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    category: initialData?.category || 'workshop',
    venue: initialData?.venue || '',
    start_at: toInputDateTime(initialData?.start_at),
    end_at: toInputDateTime(initialData?.end_at),
    registration_deadline: toInputDateTime(initialData?.registration_deadline),
    capacity: initialData?.capacity || ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        ...form,
        capacity: Number(form.capacity),
        start_at: toISOWithOffset(form.start_at),
        end_at: toISOWithOffset(form.end_at),
        registration_deadline: toISOWithOffset(form.registration_deadline)
      };
      await onSubmit(payload);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 500 }}>
      <div>
        <label>Title</label>
        <input name="title" value={form.title} onChange={handleChange} required style={{ display: 'block', width: '100%', marginBottom: 12 }} />
      </div>
      <div>
        <label>Description</label>
        <textarea name="description" value={form.description} onChange={handleChange} style={{ display: 'block', width: '100%', marginBottom: 12 }} />
      </div>
      <div>
        <label>Category</label>
        <select name="category" value={form.category} onChange={handleChange} style={{ display: 'block', width: '100%', marginBottom: 12 }}>
          <option value="workshop">Workshop</option>
          <option value="hackathon">Hackathon</option>
          <option value="seminar">Seminar</option>
          <option value="cultural">Cultural</option>
          <option value="sports">Sports</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div>
        <label>Venue</label>
        <input name="venue" value={form.venue} onChange={handleChange} required style={{ display: 'block', width: '100%', marginBottom: 12 }} />
      </div>
      <div>
        <label>Start</label>
        <input type="datetime-local" name="start_at" value={form.start_at} onChange={handleChange} required style={{ display: 'block', width: '100%', marginBottom: 12 }} />
      </div>
      <div>
        <label>End</label>
        <input type="datetime-local" name="end_at" value={form.end_at} onChange={handleChange} required style={{ display: 'block', width: '100%', marginBottom: 12 }} />
      </div>
      <div>
        <label>Registration Deadline</label>
        <input type="datetime-local" name="registration_deadline" value={form.registration_deadline} onChange={handleChange} required style={{ display: 'block', width: '100%', marginBottom: 12 }} />
      </div>
      <div>
        <label>Capacity</label>
        <input type="number" min="1" name="capacity" value={form.capacity} onChange={handleChange} required style={{ display: 'block', width: '100%', marginBottom: 12 }} />
      </div>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button type="submit" disabled={loading}>{loading ? 'Saving...' : submitLabel}</button>
    </form>
  );
}

export default EventForm;