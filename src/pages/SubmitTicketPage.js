import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ticketApi } from '../services/api';
import { MdConfirmationNumber, MdSend, MdCheckCircle } from 'react-icons/md';
import styles from './SubmitTicketPage.module.css';
import { DEPARTMENTS, SOFTWARE_LIST, PRIORITIES } from '../constants/ticketOptions';
import { APP_NAME } from '../constants/appBranding';

export default function SubmitTicketPage() {
  const [form, setForm] = useState({
    fromName: '', fromEmail: '', pakNo: '', phone: '',
    subject: '', description: '',
    department: 'SUPPORT', software: 'PEF', priority: 'NORMAL',
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const { fromName, fromEmail, pakNo, subject, description, software } = form;
    if (!fromName || !fromEmail || !pakNo || !subject || !description || !software)
      return toast.error('Please fill in all required fields');
    setLoading(true);
    try {
      const { data } = await ticketApi.submit(form);
      setSubmitted(data);
      toast.success('Ticket submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit ticket');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) return (
    <div className={styles.page}>
      <div className={styles.successCard}>
        <div className={styles.successIcon}><MdCheckCircle size={56} color="#10b981" /></div>
        <h2 className={styles.successTitle}>Ticket Submitted!</h2>
        <p className={styles.successSub}>Your complaint has been received. Our team will respond shortly.</p>
        <div className={styles.ticketNumBox}>
          <span className={styles.ticketNumLabel}>Your Ticket Number</span>
          <code className={styles.ticketNumVal}>{submitted.ticketNumber}</code>
          <p className={styles.ticketNumHint}>Save this number to track your ticket status.</p>
        </div>
        <div className={styles.successActions}>
          <Link to="/track" className={styles.trackBtn}>Track This Ticket</Link>
          <button onClick={() => { setSubmitted(null); setForm({ fromName: '', fromEmail: '', pakNo: '', phone: '', subject: '', description: '', department: 'SUPPORT', software: 'PEF', priority: 'NORMAL' }); }}
            className={styles.newTicketBtn}>Submit Another Ticket</button>
        </div>
        <Link to="/" className={styles.homeLink}>← Back to Home</Link>
      </div>
    </div>
  );

  return (
    <div className={styles.page}>
      <div className={styles.formCard}>
        <div className={styles.formHeader}>
          <Link to="/" className={styles.logo}>
            <span style={{ color: 'var(--c-primary)', fontSize: 26 }}>⬡</span>
            <span className={styles.logoName}>{APP_NAME}</span>
          </Link>
          <div className={styles.headerIcon}><MdConfirmationNumber size={28} /></div>
          <h1 className={styles.formTitle}>Submit a Ticket</h1>
          <p className={styles.formSubtitle}>Fill in the details below and we'll get back to you promptly.</p>
        </div>

        <form onSubmit={submit} className={styles.form}>
          {/* Contact Info */}
          <div className={styles.fieldGroup}>
            <h3 className={styles.groupTitle}>Your Contact Information</h3>
            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label className={styles.label}>Full Name <span className={styles.req}>*</span></label>
                <input name="fromName" value={form.fromName} onChange={handle}
                  placeholder="IT splt. Sheeza" className={styles.input} />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Email Address <span className={styles.req}>*</span></label>
                <input name="fromEmail" type="email" value={form.fromEmail} onChange={handle}
                  placeholder="sheeza@paf.mil" className={styles.input} />
              </div>
            </div>
            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label className={styles.label}>Pak No <span className={styles.req}>*</span></label>
                <input name="pakNo" value={form.pakNo} onChange={handle}
                  placeholder="e.g. 12345" className={styles.input} required />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Phone Number <span className={styles.optional}>(optional)</span></label>
                <input name="phone" value={form.phone} onChange={handle}
                  placeholder="4455" className={styles.input} />
              </div>
            </div>
          </div>

          {/* Ticket Info */}
          <div className={styles.fieldGroup}>
            <h3 className={styles.groupTitle}>Ticket Details</h3>
            <div className={styles.field}>
              <label className={styles.label}>Subject <span className={styles.req}>*</span></label>
              <input name="subject" value={form.subject} onChange={handle}
                placeholder="Brief summary of your issue" className={styles.input} />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Description <span className={styles.req}>*</span></label>
              <textarea name="description" value={form.description} onChange={handle}
                placeholder="Describe your issue in detail — what happened, when, and any steps to reproduce…"
                className={styles.textarea} rows={5} />
            </div>
            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label className={styles.label}>Department</label>
                <select name="department" value={form.department} onChange={handle} className={styles.select}>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Software <span className={styles.req}>*</span></label>
                <select name="software" value={form.software} onChange={handle} className={styles.select} required>
                  {SOFTWARE_LIST.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Priority</label>
              <select name="priority" value={form.priority} onChange={handle} className={styles.select}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading} className={styles.submitBtn}>
            {loading ? <span className="spinner" /> : <><MdSend size={18} /> Submit Ticket</>}
          </button>

          <p className={styles.note}>
            Already have a ticket? <Link to="/track">Track its status</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
