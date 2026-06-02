import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ticketApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import {
  MdConfirmationNumber, MdHourglassTop, MdCheckCircle,
  MdWarning, MdGroup, MdArrowForward, MdTrendingUp
} from 'react-icons/md';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import styles from './DashboardPage.module.css';

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div className={styles.statCard} style={{ '--accent': color }}>
    <div className={styles.statIcon} style={{ background: `${color}18`, color }}>
      <Icon size={22} />
    </div>
    <div className={styles.statInfo}>
      <span className={styles.statValue}>{value ?? <span className="skeleton" style={{ width: 40, height: 28, display: 'inline-block' }} />}</span>
      <span className={styles.statLabel}>{label}</span>
      {sub && <span className={styles.statSub}>{sub}</span>}
    </div>
  </div>
);

const PIE_COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#6b7280', '#ef4444'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([ticketApi.getStats(), ticketApi.getAll()])
      .then(([sRes, tRes]) => {
        setStats(sRes.data);
        setTickets(tRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const pieData = stats ? [
    { name: 'Open', value: Number(stats.openTickets) },
    { name: 'In Progress', value: Number(stats.inProgressTickets) },
    { name: 'Resolved', value: Number(stats.resolvedTickets) },
    { name: 'Closed', value: Number(stats.closedTickets) },
    { name: 'Overdue', value: Number(stats.overdueTickets) },
  ].filter(d => d.value > 0) : [];

  // Department breakdown from tickets
  const deptData = tickets.reduce((acc, t) => {
    const dept = t.department || 'SUPPORT';
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {});
  const barData = Object.entries(deptData).map(([name, count]) => ({ name, count }));

  // Recent 5 tickets
  const recentTickets = [...tickets].sort((a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt)
  ).slice(0, 5);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <p className={styles.greeting}>{greeting}, {user?.firstName} 👋</p>
          <h1 className={styles.pageTitle}>Dashboard Overview</h1>
        </div>
        <Link to="/tickets" className={styles.viewAllBtn}>
          View All Tickets <MdArrowForward size={16} />
        </Link>
      </div>

      {/* Stat Cards */}
      <div className={styles.statsGrid}>
        <StatCard icon={MdConfirmationNumber} label="Total Tickets"    value={stats?.totalTickets}      color="#00c9ff" />
        <StatCard icon={MdHourglassTop}       label="Open"             value={stats?.openTickets}       color="#3b82f6" />
        <StatCard icon={MdTrendingUp}          label="In Progress"      value={stats?.inProgressTickets} color="#f59e0b" />
        <StatCard icon={MdCheckCircle}         label="Resolved"         value={stats?.resolvedTickets}   color="#10b981" />
        <StatCard icon={MdWarning}             label="Overdue"          value={stats?.overdueTickets}    color="#ef4444" />
        <StatCard icon={MdGroup}               label="Unassigned"       value={stats?.unassignedTickets} color="#7c3aed" sub="Need attention" />
      </div>

      {/* Charts Row */}
      <div className={styles.chartsRow}>
        {/* Pie */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Ticket Status Distribution</h3>
          {loading ? (
            <div className={styles.chartSkeleton}><div className="skeleton" style={{ width: '100%', height: '100%', borderRadius: 12 }} /></div>
          ) : pieData.length === 0 ? (
            <div className={styles.emptyChart}>No tickets yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={65} outerRadius={100}
                  paddingAngle={4} dataKey="value">
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--c-surface)', border: '1px solid var(--c-border)', borderRadius: 8, color: 'var(--c-text)' }} />
                <Legend wrapperStyle={{ color: 'var(--c-text-2)', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Bar */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Tickets by Department</h3>
          {loading ? (
            <div className={styles.chartSkeleton}><div className="skeleton" style={{ width: '100%', height: '100%', borderRadius: 12 }} /></div>
          ) : barData.length === 0 ? (
            <div className={styles.emptyChart}>No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--c-border)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--c-text-2)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'var(--c-text-2)', fontSize: 12 }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: 'var(--c-surface)', border: '1px solid var(--c-border)', borderRadius: 8, color: 'var(--c-text)' }} />
                <Bar dataKey="count" fill="var(--c-primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Tickets Table */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3 className={styles.chartTitle}>Recent Tickets</h3>
          <Link to="/tickets" className={styles.seeAll}>See all →</Link>
        </div>
        {loading ? (
          <div style={{ padding: 24 }}>
            {[...Array(4)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 44, marginBottom: 8, borderRadius: 8 }} />
            ))}
          </div>
        ) : recentTickets.length === 0 ? (
          <div className={styles.emptyTable}>No tickets submitted yet.</div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Ticket #</th>
                  <th>Subject</th>
                  <th>From</th>
                  <th>Software</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentTickets.map(t => (
                  <tr key={t.id} onClick={() => window.location.href = `/tickets/${t.id}`} className={styles.tableRow}>
                    <td><code className={styles.ticketNum}>{t.ticketNumber}</code></td>
                    <td className={styles.subject}>{t.subject}</td>
                    <td>{t.fromName}</td>
                    <td>{t.software || '—'}</td>
                    <td><span className={`badge badge-${t.status?.toLowerCase()}`}>{t.status?.replace('_', ' ')}</span></td>
                    <td><span className={`badge badge-${t.priority?.toLowerCase()}`}>{t.priority}</span></td>
                    <td className={styles.date}>{new Date(t.createdAt).toLocaleDateString()}</td>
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
