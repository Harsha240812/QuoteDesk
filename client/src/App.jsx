import { useEffect, useMemo, useRef, useState } from "react";

const API_URL = "http://localhost:5000/api/quotes";

const INITIAL_FORM = {
  clientName: "",
  projectTitle: "",
  amount: "",
  status: "Draft",
  notes: "",
};

const formatINR = (num) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(num) || 0);

export default function App() {
  const [quotes, setQuotes] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [toast, setToast] = useState(null);
  const clientInputRef = useRef(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchQuotes = async () => {
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Failed to load quotations");
      const data = await res.json();
      setQuotes(Array.isArray(data) ? data : []);
    } catch {
      showToast("Could not connect to server", "error");
    }
  };

  useEffect(() => {
    fetchQuotes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.clientName.trim() || !form.projectTitle.trim() || !form.amount) {
      showToast("Please fill in Client Name, Project Title, and Amount", "error");
      return;
    }

    const payload = {
      ...form,
      amount: Number(form.amount),
    };

    try {
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Request failed");

      await fetchQuotes();
      setForm(INITIAL_FORM);
      setEditingId(null);
      showToast(editingId ? "Quotation updated" : "Quotation created successfully");
    } catch {
      showToast("Something went wrong. Please try again.", "error");
    }
  };

  const handleEdit = (quote) => {
    setEditingId(quote._id);
    setForm({
      clientName: quote.clientName || "",
      projectTitle: quote.projectTitle || "",
      amount: quote.amount ?? "",
      status: quote.status || "Draft",
      notes: quote.notes || "",
    });
    clientInputRef.current?.focus();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this quotation permanently?")) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      await fetchQuotes();
      showToast("Quotation deleted");
    } catch {
      showToast("Failed to delete quotation", "error");
    }
  };

  const exportCSV = () => {
    if (!filteredQuotes.length) {
      showToast("No quotations to export", "error");
      return;
    }
    const headers = ["Client Name", "Project Title", "Amount (INR)", "Status", "Notes"];
    const rows = filteredQuotes.map((q) => [
      `"${(q.clientName || "").replace(/"/g, '""')}"`,
      `"${(q.projectTitle || "").replace(/"/g, '""')}"`,
      q.amount ?? 0,
      q.status || "Draft",
      `"${(q.notes || "").replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "quotedesk-export.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const stats = useMemo(() => {
    const total = quotes.reduce((sum, q) => sum + (Number(q.amount) || 0), 0);
    const approved = quotes.filter((q) => q.status === "Approved");
    const sent = quotes.filter((q) => q.status === "Sent");
    const drafts = quotes.filter((q) => q.status === "Draft");

    return {
      total,
      totalCount: quotes.length,
      approvedSum: approved.reduce((sum, q) => sum + (Number(q.amount) || 0), 0),
      approvedCount: approved.length,
      sentSum: sent.reduce((sum, q) => sum + (Number(q.amount) || 0), 0),
      sentCount: sent.length,
      draftSum: drafts.reduce((sum, q) => sum + (Number(q.amount) || 0), 0),
      draftCount: drafts.length,
    };
  }, [quotes]);

  const filteredQuotes = useMemo(() => {
    const term = search.trim().toLowerCase();
    return quotes
      .filter((q) => {
        const matchesSearch =
          !term ||
          (q.clientName || "").toLowerCase().includes(term) ||
          (q.projectTitle || "").toLowerCase().includes(term);
        const matchesStatus = statusFilter === "All" || q.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === "amount-desc") return (b.amount || 0) - (a.amount || 0);
        if (sortBy === "amount-asc") return (a.amount || 0) - (b.amount || 0);
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [quotes, search, statusFilter, sortBy]);

  return (
    <div className="app-shell">
      {toast && <div className={`toast ${toast.type === "error" ? "error" : ""}`}>{toast.message}</div>}

      <header className="top-header">
        <div className="brand">
          <div className="brand-icon">📄</div>
          <div>
            <h1>QuoteDesk</h1>
            <p>Simple MERN Quotation &amp; Pipeline Tracker</p>
          </div>
        </div>
        <div className="header-actions">
          <button
            className="btn btn-primary"
            onClick={() => {
              setEditingId(null);
              setForm(INITIAL_FORM);
              clientInputRef.current?.focus();
            }}
          >
            + New Quote
          </button>
          <button className="btn btn-outline" onClick={exportCSV}>
            Export CSV
          </button>
        </div>
      </header>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Pipeline</div>
          <div className="stat-value">{formatINR(stats.total)}</div>
          <div className="stat-sub">{stats.totalCount} total quotes</div>
        </div>
        <div className="stat-card">
          <div className="stat-label green">Approved</div>
          <div className="stat-value">{formatINR(stats.approvedSum)}</div>
          <div className="stat-sub">{stats.approvedCount} deals won</div>
        </div>
        <div className="stat-card">
          <div className="stat-label blue">Pending (Sent)</div>
          <div className="stat-value">{formatINR(stats.sentSum)}</div>
          <div className="stat-sub">{stats.sentCount} awaiting review</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Drafts</div>
          <div className="stat-value">{formatINR(stats.draftSum)}</div>
          <div className="stat-sub">{stats.draftCount} drafts</div>
        </div>
      </section>

      <main className="workspace-grid">
        <aside className="card">
          <h2 className="card-title">{editingId ? "Edit Quotation" : "Create New Quotation"}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Client Name</label>
              <input
                ref={clientInputRef}
                type="text"
                placeholder="e.g. Acme Corp"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Project Title</label>
              <input
                type="text"
                placeholder="e.g. Website Redesign & SEO"
                value={form.projectTitle}
                onChange={(e) => setForm({ ...form, projectTitle: e.target.value })}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Amount (INR)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="₹"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="Draft">Draft</option>
                  <option value="Sent">Sent</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Notes (optional)</label>
              <textarea
                placeholder="Add scope, timeline, or follow-up details..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block">
              {editingId ? "Save Changes" : "Create Quotation"}
            </button>

            {editingId && (
              <button
                type="button"
                className="btn btn-outline btn-block"
                style={{ marginTop: "8px" }}
                onClick={() => {
                  setEditingId(null);
                  setForm(INITIAL_FORM);
                }}
              >
                Cancel Edit
              </button>
            )}
          </form>
        </aside>

        <section className="card">
          <div className="table-toolbar">
            <input
              type="text"
              className="search-input"
              placeholder="Search clients, projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Sent">Sent</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <select
              className="filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Sort: Newest</option>
              <option value="amount-desc">Amount: High to Low</option>
              <option value="amount-asc">Amount: Low to High</option>
            </select>
          </div>

          <div className="table-wrap">
            {filteredQuotes.length === 0 ? (
              <div className="empty-state">
                No quotations found. Create your first quote using the form on the left.
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Client &amp; Project</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQuotes.map((q) => (
                    <tr key={q._id}>
                      <td>
                        <div className="client-name">{q.clientName}</div>
                        <div className="project-title">{q.projectTitle}</div>
                      </td>
                      <td className="price-cell">{formatINR(q.amount)}</td>
                      <td>
                        <span className={`badge badge-${(q.status || "Draft").toLowerCase()}`}>
                          {q.status || "Draft"}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            className="icon-btn"
                            title="Edit"
                            onClick={() => handleEdit(q)}
                          >
                            ✏️
                          </button>
                          <button
                            className="icon-btn danger"
                            title="Delete"
                            onClick={() => handleDelete(q._id)}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}