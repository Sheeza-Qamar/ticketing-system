import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ticketApi } from '../services/api';
import { MdSearch, MdFilterList, MdAdd, MdRefresh, MdDelete, MdOpenInNew } from 'react-icons/md';
import { useAuth } from '../hooks/useAuth';
import styles from './TicketsPage.module.css';
import { DEPARTMENTS, SOFTWARE_FILTER } from '../constants/ticketOptions';

const STATUSES  = ['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'OVERDUE'];
const PRIORITIES = ['ALL', 'URGENT', 'HIGH', 'NORMAL', 'LOW'];
const DEPT_FILTER = ['ALL', ...DEPARTMENTS];

export default function TicketsPage() {
  const { isAdmin } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [softwareFilter, setSoftwareFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const [deleting, setDeleting] = useState(null);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const { data } = await ticketApi.getAll();
      setTickets(data);
    } catch { toast.error('Failed to load tickets'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTickets(); }, []);

  const filtered = useMemo(() => {
    let list = [...tickets];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.ticketNumber?.toLowerCase().includes(q) ||
        t.subject?.toLowerCase().includes(q) ||
        t.fromName?.toLowerCase().includes(q) ||
        t.fromEmail?.toLowerCase().includes(q) ||
        t.pakNo?.toLowerCase().includes(q) ||
        t.software?.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'ALL') list = list.filter(t => t.status === statusFilter);
    if (priorityFilter !== 'ALL') list = list.filter(t => t.priority === priorityFilter);
    if (deptFilter !== 'ALL') list = list.filter(t => t.department === deptFilter);
    if (softwareFilter !== 'ALL') list = list.filter(t => t.software === softwareFilter);

    list.sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'priority') {
        const ord = { URGENT: 0, HIGH: 1, NORMAL: 2, LOW: 3 };
        return (ord[a.priority] || 99) - (ord[b.priority] || 99);
      }
      return 0;
    });
    return list;
  }, [tickets, search, statusFilter, priorityFilter, deptFilter, softwareFilter, sortBy]);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this ticket? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await ticketApi.delete(id);
      setTickets(prev => prev.filter(t => t.id !== id));
      toast.success('Ticket deleted');
    } catch { toast.error('Failed to delete ticket'); }
    finally { setDeleting(null); }
  };

  const priorityDot = (p) => {
    const colors = { URGENT: '#ef4444', HIGH: '#f59e0b', NORMAL: '#3b82f6', LOW: '#10b981' };
    return <span style={{ width: 8, height: 8, borderRadius: '50%', background: colors[p] || '#888', display: 'inline-block', marginRight: 6 }} />;
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>All Tickets</h1>
          <p className={styles.pageSubtitle}>{filtered.length} of {tickets.length} tickets</p>
        </div>
        <div className={styles.headerActions}>
          <button onClick={fetchTickets} className={styles.iconBtn} title="Refresh">
            <MdRefresh size={18} />
          </button>
          <Link to="/submit-ticket" target="_blank" className={styles.newBtn}>
            <MdAdd size={18} /> New Ticket
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filtersBar}>
        <div className={styles.searchWrap}>
          <MdSearch size={18} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Search by ticket #, subject, name, email…"
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className={styles.filters}>
          <MdFilterList size={16} style={{ color: 'var(--c-text-2)', flexShrink: 0 }} />
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className={styles.filterSelect}>
            {STATUSES.map(s => <option key={s} value={s}>{s === 'ALL' ? 'All Status' : s.replace('_', ' ')}</option>)}
          </select>
          <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className={styles.filterSelect}>
            {PRIORITIES.map(p => <option key={p} value={p}>{p === 'ALL' ? 'All Priority' : p}</option>)}
          </select>
          <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} className={styles.filterSelect}>
            {DEPT_FILTER.map(d => <option key={d} value={d}>{d === 'ALL' ? 'All Dept.' : d}</option>)}
          </select>
          <select value={softwareFilter} onChange={e => setSoftwareFilter(e.target.value)} className={styles.filterSelect}>
            {SOFTWARE_FILTER.map(s => <option key={s} value={s}>{s === 'ALL' ? 'All Software' : s}</option>)}
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className={styles.filterSelect}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="priority">By Priority</option>
          </select>
        </div>
      </div>

      {/* Status Tabs */}
      <div className={styles.statusTabs}>
        {STATUSES.map(s => (
          <button
            key={s}
            className={`${styles.statusTab} ${statusFilter === s ? styles.activeTab : ''}`}
            onClick={() => setStatusFilter(s)}
          >
            {s === 'ALL' ? 'All' : s.replace('_', ' ')}
            <span className={styles.tabCount}>
              {s === 'ALL' ? tickets.length : tickets.filter(t => t.status === s).length}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className={styles.tableCard}>
        {loading ? (
          <div style={{ padding: 24 }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 52, marginBottom: 8, borderRadius: 8 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            <span style={{ fontSize: 40 }}>🎫</span>
            <p>No tickets found matching your filters</p>
            <button onClick={() => { setSearch(''); setStatusFilter('ALL'); setPriorityFilter('ALL'); setDeptFilter('ALL'); setSoftwareFilter('ALL'); }}
              className={styles.clearBtn}>Clear Filters</button>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th style={{ width: 140 }}>Ticket #</th>
                  <th>Subject</th>
                  <th>From</th>
                  <th>Department</th>
                  <th>Software</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Assigned To</th>
                  <th>Date</th>
                  <th style={{ width: 80 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t.id} className={styles.tableRow}>
                    <td>
                      <code className={styles.ticketNum}>{t.ticketNumber}</code>
                    </td>
                    <td>
                      <Link to={`/tickets/${t.id}`} className={styles.subjectLink}>
                        {t.subject}
                      </Link>
                    </td>
                    <td>
                      <div className={styles.fromCell}>
                        <div className={styles.fromName}>{t.fromName}</div>
                        <div className={styles.fromEmail}>{t.fromEmail}</div>
                        {t.pakNo && <div className={styles.fromEmail}>Pak No: {t.pakNo}</div>}
                      </div>
                    </td>
                    <td><span className={styles.dept}>{t.department}</span></td>
                    <td><span className={styles.dept}>{t.software || '—'}</span></td>
                    <td><span className={`badge badge-${t.status?.toLowerCase()}`}>{t.status?.replace('_', ' ')}</span></td>
                    <td>
                      <span className={`badge badge-${t.priority?.toLowerCase()}`}>
                        {priorityDot(t.priority)}{t.priority}
                      </span>
                    </td>
                    <td>
                      {t.assignedToName
                        ? <span className={styles.assignedName}>{t.assignedToName}</span>
                        : <span className={styles.unassigned}>Unassigned</span>}
                    </td>
                    <td className={styles.date}>{new Date(t.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className={styles.actions}>
                        <Link to={`/tickets/${t.id}`} className={styles.actionBtn} title="View">
                          <MdOpenInNew size={15} />
                        </Link>
                        {isAdmin && (
                          <button
                            className={`${styles.actionBtn} ${styles.deleteBtn}`}
                            title="Delete"
                            disabled={deleting === t.id}
                            onClick={(e) => handleDelete(t.id, e)}
                          >
                            {deleting === t.id ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <MdDelete size={15} />}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
