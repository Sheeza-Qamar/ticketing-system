import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import {
  MdLock, MdPerson, MdVisibility, MdVisibilityOff,
  MdArrowBack, MdLogin, MdSearch, MdConfirmationNumber,
} from 'react-icons/md';
import styles from './LoginPage.module.css';
import { APP_NAME } from '../constants/appBranding';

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
    <div className={styles.shell}>
      <aside className={styles.brand}>
        <div className={styles.brandInner}>
          <Link to="/" className={styles.brandLogo}>
            <span className={styles.logoMark}>⬡</span>
            <span className={styles.logoText}>{APP_NAME}</span>
          </Link>

          <div className={styles.brandBody}>
            <span className={styles.brandTag}>Staff only</span>
            <h2 className={styles.brandHeading}>Manage complaints with confidence</h2>
            <p className={styles.brandDesc}>
              Secure access for agents and administrators. Review tickets, assign work, and keep PEF, OAS, and FIMS support on track.
            </p>
            <div className={styles.pillRow}>
              {['PEF', 'OAS', 'FIMS'].map(s => (
                <span key={s} className={styles.pill}>{s}</span>
              ))}
            </div>
          </div>

          <div className={styles.brandFoot}>
            <Link to="/" className={styles.brandLink}>
              <MdArrowBack size={18} /> Back to home
            </Link>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        <div className={styles.mobileTop}>
          <Link to="/" className={styles.brandLink} style={{ color: '#0284c7' }}>
            <MdArrowBack size={18} /> Back to home
          </Link>
        </div>

        <div className={styles.card}>
          <div className={styles.cardAccent} />
          <div className={styles.cardBody}>
            <div className={styles.iconRing}>
              <MdLock size={28} />
            </div>
            <div className={styles.header}>
              <h1 className={styles.title}>Sign in</h1>
              <p className={styles.subtitle}>Use your staff username and password to continue</p>
            </div>

            <form onSubmit={submit} className={styles.form}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="username">Username</label>
                <div className={styles.inputBox}>
                  <MdPerson size={20} className={styles.inputIcon} />
                  <input
                    id="username"
                    name="username"
                    type="text"
                    value={form.username}
                    onChange={handle}
                    placeholder="e.g. admin"
                    className={styles.input}
                    autoComplete="username"
                    autoFocus
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="password">Password</label>
                <div className={styles.inputBox}>
                  <MdLock size={20} className={styles.inputIcon} />
                  <input
                    id="password"
                    name="password"
                    type={showPwd ? 'text' : 'password'}
                    value={form.password}
                    onChange={handle}
                    placeholder="Enter your password"
                    className={styles.input}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className={styles.eyeBtn}
                    onClick={() => setShowPwd(v => !v)}
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                  >
                    {showPwd ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className={styles.submit}>
                {loading ? (
                  <span className="spinner" />
                ) : (
                  <>
                    <MdLogin size={20} />
                    Sign in to dashboard
                  </>
                )}
              </button>
            </form>
          </div>

          <div className={styles.cardFooter}>
            <Link to="/track" className={styles.footerLink}>
              <MdSearch size={16} style={{ verticalAlign: -3, marginRight: 4 }} />
              Track a ticket
            </Link>
            <Link to="/submit-ticket" className={`${styles.footerLink} ${styles.footerLinkPrimary}`}>
              <MdConfirmationNumber size={16} style={{ verticalAlign: -3, marginRight: 4 }} />
              Submit complaint
            </Link>
          </div>
        </div>

        <p className={styles.helpText}>
          Not staff? <Link to="/track">Track your ticket</Link> or <Link to="/submit-ticket">submit a new one</Link>.
        </p>
      </main>
    </div>
  );
}
