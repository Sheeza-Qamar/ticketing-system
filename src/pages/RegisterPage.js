import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { MdPerson, MdEmail, MdLock, MdBadge } from 'react-icons/md';
import styles from './AuthPage.module.css';
import { APP_NAME } from '../constants/appBranding';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    username: '', password: '', role: 'ROLE_USER'
  });
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.firstName || !form.lastName || !form.email || !form.username || !form.password)
      return toast.error('Please fill in all fields');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const { data } = await authApi.register(form);
      login(data, data.token);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <Link to="/" className={styles.logoLink}>
            <span style={{ color: 'var(--c-primary)', fontSize: 28 }}>⬡</span>
            <span className={styles.logoText}>{APP_NAME}</span>
          </Link>
          <h1 className={styles.title}>Create Account</h1>
          <p className={styles.subtitle}>Register as staff or agent</p>
        </div>

        <form onSubmit={submit} className={styles.form}>
          <div className={styles.twoCol}>
            <div className={styles.field}>
              <label className={styles.label}>First Name</label>
              <div className={styles.inputWrap}>
                <MdPerson size={18} className={styles.inputIcon} />
                <input name="firstName" value={form.firstName} onChange={handle}
                  placeholder="John" className={styles.input} />
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Last Name</label>
              <div className={styles.inputWrap}>
                <MdPerson size={18} className={styles.inputIcon} />
                <input name="lastName" value={form.lastName} onChange={handle}
                  placeholder="Doe" className={styles.input} />
              </div>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <div className={styles.inputWrap}>
              <MdEmail size={18} className={styles.inputIcon} />
              <input name="email" type="email" value={form.email} onChange={handle}
                placeholder="john@company.com" className={styles.input} />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Username</label>
            <div className={styles.inputWrap}>
              <MdBadge size={18} className={styles.inputIcon} />
              <input name="username" value={form.username} onChange={handle}
                placeholder="johndoe" className={styles.input} />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <div className={styles.inputWrap}>
              <MdLock size={18} className={styles.inputIcon} />
              <input name="password" type="password" value={form.password} onChange={handle}
                placeholder="Min. 6 characters" className={styles.input} />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Role</label>
            <select name="role" value={form.role} onChange={handle} className={styles.select}>
              <option value="ROLE_USER">User</option>
              <option value="ROLE_AGENT">Support Agent</option>
            </select>
          </div>

          <button type="submit" disabled={loading} className={styles.submitBtn}>
            {loading ? <span className="spinner" /> : 'Create Account'}
          </button>
        </form>

        <div className={styles.footer}>
          <p className={styles.switchLink}>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
          <Link to="/" className={styles.backLink}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
