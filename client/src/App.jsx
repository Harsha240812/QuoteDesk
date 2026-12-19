import { useEffect, useState } from 'react';
import QuoteForm from './components/QuoteForm';
import QuoteList from './components/QuoteList';
import './App.css';

const API = 'http://localhost:5000/api/quotes';

export default function App() {
  const [quotes, setQuotes] = useState([]);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const fetchQuotes = async (status = '') => {
    setLoading(true);
    setError('');
    try {
      const url = status ? `${API}?status=${status}` : API;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to load quotes');
      setQuotes(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotes(filter);
  }, [filter]);

  const handleCreated = (newQuote) => {
    if (!filter || filter === newQuote.status) {
      setQuotes((prev) => [newQuote, ...prev]);
    }
    showToast('Quote added successfully');
  };

  const handleStatusChange = async (id, status) => {
    try {
      const res = await fetch(`${API}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Status update failed');
      const updated = await res.json();
      setQuotes((prev) => prev.map((q) => (q._id === id ? updated : q)));
      showToast(`Status updated to ${status}`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this quotation?')) return;
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setQuotes((prev) => prev.filter((q) => q._id !== id));
      showToast('Quote deleted');
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredQuotes = quotes.filter((q) => {
    const term = search.toLowerCase();
    return (
      q.clientName.toLowerCase().includes(term) ||
      q.projectTitle.toLowerCase().includes(term)
    );
  });

  const handleExportCSV = () => {
    if (!filteredQuotes.length) return;
    const headers = ['Client Name', 'Project Title', 'Amount (INR)', 'Status', 'Notes'];
    const rows = filteredQuotes.map((q) => [
      `"${(q.clientName || '').replace(/"/g, '""')}"`,
      `"${(q.projectTitle || '').replace(/"/g, '""')}"`,
      q.amount,
      q.status,
      `"${(q.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'quotedesk-export.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported to CSV');
  };

  const totalValue = quotes.reduce((sum, q) => sum + Number(q.amount), 0);
  const approvedValue = quotes
    .filter((q) => q.status === 'Approved')
    .reduce((sum, q) => sum + Number(q.amount), 0);
  const sentValue = quotes
    .filter((q) => q.status === 'Sent')
    .reduce((sum, q) => sum + Number(q.amount), 0);
  const draftCount = quotes.filter((q) => q.status === 'Draft').length;

  return (
    <main className="container">
      <header className="header-bar">
        <div>
          <h1>QuoteDesk</h1>
          <p className="muted">Simple MERN Quotation & Pipeline Tracker</p>
        </div>
        <button
          className="secondary"
          onClick={handleExportCSV}
          disabled={!filteredQuotes.length}
        >
          Export CSV
        </button>
      </header>

      {toast && <div className="toast">{toast}</div>}

      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Pipeline</span>
          <strong>₹{totalValue.toLocaleString('en-IN')}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Approved</span>
          <strong className="text-green">₹{approvedValue.toLocaleString('en-IN')}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Pending (Sent)</span>
          <strong className="text-blue">₹{sentValue.toLocaleString('en-IN')}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Drafts</span>
          <strong>{draftCount}</strong>
        </div>
      </section>

      <QuoteForm onCreated={handleCreated} />

      <section className="toolbar">
        <input
          type="text"
          className="search-input"
          placeholder="Search client or project..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="Draft">Draft</option>
          <option value="Sent">Sent</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </section>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading...</p>
      ) : (
        <QuoteList
          quotes={filteredQuotes}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      )}
    </main>
  );
}