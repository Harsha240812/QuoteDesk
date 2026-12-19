import { useState } from 'react';

export default function QuoteForm({ onCreated }) {
  const [form, setForm] = useState({
    clientName: '',
    projectTitle: '',
    amount: '',
    status: 'Draft',
    notes: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('http://localhost:5000/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not save quote');

      setForm({ clientName: '', projectTitle: '', amount: '', status: 'Draft', notes: '' });
      onCreated(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>New Quotation</h2>
      {error && <p className="error">{error}</p>}
      <input
        name="clientName"
        placeholder="Client Name"
        value={form.clientName}
        onChange={handleChange}
        required
      />
      <input
        name="projectTitle"
        placeholder="Project Title"
        value={form.projectTitle}
        onChange={handleChange}
        required
      />
      <div className="row">
        <input
          name="amount"
          type="number"
          min="1"
          placeholder="Amount (INR)"
          value={form.amount}
          onChange={handleChange}
          required
        />
        <select name="status" value={form.status} onChange={handleChange}>
          <option value="Draft">Draft</option>
          <option value="Sent">Sent</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>
      <textarea
        name="notes"
        placeholder="Notes (optional)"
        rows="2"
        value={form.notes}
        onChange={handleChange}
      />
      <button type="submit" disabled={submitting}>
        {submitting ? 'Saving...' : 'Add Quote'}
      </button>
    </form>
  );
}