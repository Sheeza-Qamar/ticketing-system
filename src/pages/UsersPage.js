import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { userApi } from '../services/api';
import { authApi } from '../services/api';
import { MdPersonAdd, MdToggleOn, MdToggleOff, MdPerson, MdAdminPanelSettings, MdSupportAgent } from 'react-icons/md';
import styles from './UsersPage.module.css';

const roleIcon = (role) => {
  if (role === 'ROLE_ADMIN') return <MdAdminPanelSettings size={16} color="#f59e0b" />;
  if (role === 'ROLE_AGENT') return <MdSupportAgent size={16} color="#00c9ff" />;
  return <MdPerson size={16} color="#6b7280" />;
};

const roleLabel = (role) => role?.replace('ROLE_', '') || 'USER';
const roleBadgeClass = (role) => {
  if (role === 'ROLE_ADMIN') return styles.badgeAdmin;
  if (role === 'ROLE_AGENT') return styles.badgeAgent;
  return styles.badgeUser;
};

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ firstName: '', lastName: '', email: '', username: '', password: '', role: 'ROLE_AGENT' });
  const [adding, setAdding] = useState(false);
  const [toggling, setToggling] = useState(null);

  useEffect(() => {
    userApi.getAll()
      .then(res => setUsers(res.data))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (id) => {
    setToggling(id);
    try {
      await userApi.toggleActive(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, active: !u.active } : u));
      toast.success('User status updated');
    } catch { toast.error('Failed to update user'); }
    finally { setToggling(null); }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const { firstName, lastName, email, username, password } = addForm;
    if (!firstName || !lastName || !email || !username || !password)
      return toast.error('Please fill all fields');
    setAdding(true);
    try {
      await authApi.register(addForm);
      toast.success('User created successfully!');
      setShowAdd(false);
      const res = await userApi.getAll();
      setUsers(res.data);
      setAddForm({ firstName: '', lastName: '', email: '', username: '', password: '', role: 'ROLE_AGENT' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    } finally { setAdding(false); }
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>User Management</h1>
          <p className={styles.pageSubtitle}>{users.length} total users</p>
        </div>
        <button onClick={() => setShowAdd(v => !v)} className={styles.addBtn}>
          <MdPersonAdd size={18} /> {showAdd ? 'Cancel' : 'Add User'}
        </button>
      </div>

      {/* Add User Form */}
      {showAdd && (
        <div className={styles.addCard}>
          <h3 className={styles.addTitle}>Create New User</h3>
          <form onSubmit={handleAdd} className={styles.addForm}>
            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label className={styles.label}>First Name</label>
                <input className={styles.input} value={addForm.firstName} onChange={e => setAddForm(f => ({ ...f, firstName: e.target.value }))} placeholder="First Name" />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Last Name</label>
                <input className={styles.input} value={addForm.lastName} onChange={e => setAddForm(f => ({ ...f, lastName: e.target.value }))} placeholder="Last Name" />
              </div>
            </div>
            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label className={styles.label}>Email</label>
                <input className={styles.input} type="email" value={addForm.email} onChange={e => setAddForm(f => ({ ...f, email: e.target.value }))} placeholder="email@company.com" />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Username</label>
                <input className={styles.input} value={addForm.username} onChange={e => setAddForm(f => ({ ...f, username: e.target.value }))} placeholder="username" />
              </div>
            </div>
            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label className={styles.label}>Password</label>
                <input className={styles.input} type="password" value={addForm.password} onChange={e => setAddForm(f => ({ ...f, password: e.target.value }))} placeholder="Min 6 chars" />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Role</label>
                <select className={styles.select} value={addForm.role} onChange={e => setAddForm(f => ({ ...f, role: e.target.value }))}>
                  <option value="ROLE_USER">User</option>
                  <option value="ROLE_AGENT">Support Agent</option>
                  <option value="ROLE_ADMIN">Admin</option>
                </select>
              </div>
            </div>
            <button type="submit" disabled={adding} className={styles.submitBtn}>
              {adding ? <span className="spinner" /> : 'Create User'}
            </button>
          </form>
        </div>
      )}

      {/* Users Table */}
      <div className={styles.tableCard}>
        {loading ? (
          <div style={{ padding: 24 }}>
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 60, marginBottom: 8, borderRadius: 8 }} />)}
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className={styles.tableRow}>
                    <td>
                      <div className={styles.userCell}>
                        <div className={styles.avatar}>{u.firstName?.[0]}{u.lastName?.[0]}</div>
                        <span className={styles.userName}>{u.firstName} {u.lastName}</span>
                      </div>
                    </td>
                    <td><code className={styles.usernameCode}>@{u.username}</code></td>
                    <td className={styles.email}>{u.email}</td>
                    <td>
                      <span className={`${styles.roleBadge} ${roleBadgeClass(u.role)}`}>
                        {roleIcon(u.role)} {roleLabel(u.role)}
                      </span>
                    </td>
                    <td>
                      <span className={`${styles.statusBadge} ${u.active ? styles.statusActive : styles.statusInactive}`}>
                        {u.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className={styles.date}>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
                    <td>
                      <button
                        onClick={() => handleToggle(u.id)}
                        disabled={toggling === u.id}
                        className={`${styles.toggleBtn} ${u.active ? styles.toggleActive : styles.toggleInactive}`}
                        title={u.active ? 'Deactivate' : 'Activate'}
                      >
                        {toggling === u.id ? <span className="spinner" style={{ width: 16, height: 16 }} /> :
                          u.active ? <MdToggleOn size={22} /> : <MdToggleOff size={22} />}
                      </button>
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
