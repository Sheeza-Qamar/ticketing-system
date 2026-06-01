import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { MdLock, MdPerson, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import styles from './AuthPage.module.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) return toast.error('Please fill in all fields');
    setLoading(true);
    try {
      const { data } = await authApi.login(form);
      login(data, data.token);
      toast.success(`Welcome back, ${data.firstName}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid username or password');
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
            <span className={styles.logoText}>DeskFlow</span>
          </Link>
          <h1 className={styles.title}>Staff Login</h1>
          <p className={styles.subtitle}>Sign in to access the dashboard</p>
        </div>

        <form onSubmit={submit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Username</label>
            <div className={styles.inputWrap}>
              <MdPerson size={18} className={styles.inputIcon} />
              <input
                name="username" type="text" value={form.username}
                onChange={handle} placeholder="admin"
                className={styles.input} autoFocus
              />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <div className={styles.inputWrap}>
              <MdLock size={18} className={styles.inputIcon} />
              <input
                name="password" type={showPwd ? 'text' : 'password'}
                value={form.password} onChange={handle} placeholder="••••••••"
                className={styles.input}
              />
              <button type="button" className={styles.eyeBtn} onClick={() => setShowPwd(v => !v)}>
                {showPwd ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className={styles.submitBtn}>
            {loading ? <span className="spinner" /> : 'Sign In'}
          </button>
        </form>

        <div className={styles.footer}>
          <p className={styles.hint}>
            Default: <code>admin</code> / <code>admin123</code>
          </p>
          <Link to="/" className={styles.backLink}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
