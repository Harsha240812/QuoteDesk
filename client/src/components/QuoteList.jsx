export default function QuoteList({ quotes, onStatusChange, onDelete }) {
  if (!quotes.length) {
    return <p className="empty">No quotations found.</p>;
  }

  return (
    <div className="list">
      {quotes.map((q) => (
        <div className="card quote-item" key={q._id}>
          <div className="quote-info">
            <h3>{q.projectTitle}</h3>
            <p className="muted">{q.clientName}</p>
            {q.notes && <p className="notes">{q.notes}</p>}
          </div>
          <div className="quote-actions">
            <strong>₹{Number(q.amount).toLocaleString('en-IN')}</strong>
            <select
              value={q.status}
              onChange={(e) => onStatusChange(q._id, e.target.value)}
            >
              <option value="Draft">Draft</option>
              <option value="Sent">Sent</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <button className="danger" onClick={() => onDelete(q._id)}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}