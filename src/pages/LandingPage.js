import React from 'react';
import { Link } from 'react-router-dom';
import { MdConfirmationNumber, MdSearch, MdSupportAgent, MdArrowForward } from 'react-icons/md';
import styles from './LandingPage.module.css';

export default function LandingPage() {
  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>⬡</span>
            <span>DeskFlow</span>
          </div>
          <div className={styles.headerActions}>
            <Link to="/track" className={styles.linkBtn}>Track Ticket</Link>
            <Link to="/login" className={styles.loginBtn}>Staff Login</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroBadge}>Professional Support System</div>
        <h1 className={styles.heroTitle}>
          Fast, Organized<br />
          <span className={styles.heroAccent}>Ticket Management</span>
        </h1>
        <p className={styles.heroSub}>
          Submit complaints, track progress, and get resolutions — all in one place.
        </p>
        <div className={styles.heroActions}>
          <Link to="/submit-ticket" className={styles.primaryBtn}>
            <MdConfirmationNumber size={20} />
            Submit a Ticket
          </Link>
          <Link to="/track" className={styles.outlineBtn}>
            <MdSearch size={20} />
            Track My Ticket
          </Link>
        </div>

        {/* Stats bar */}
        <div className={styles.statsBar}>
          {[['99.9%', 'Uptime'], ['< 2hrs', 'Avg Response'], ['24/7', 'Support'], ['4.9★', 'Rating']].map(([val, label]) => (
            <div key={label} className={styles.stat}>
              <span className={styles.statVal}>{val}</span>
              <span className={styles.statLabel}>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className={styles.features}>
        <h2 className={styles.sectionTitle}>Everything You Need</h2>
        <div className={styles.featureGrid}>
          {[
            { icon: MdConfirmationNumber, title: 'Smart Ticketing', desc: 'Auto-generated ticket numbers. Track every complaint from open to resolved.' },
            { icon: MdSearch, title: 'Real-time Tracking', desc: 'Enter your ticket number anytime to check status, notes, and assignments.' },
            { icon: MdSupportAgent, title: 'Agent Dashboard', desc: 'Powerful admin panel with stats, filters, assignments, and priority management.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className={styles.featureCard}>
              <div className={styles.featureIcon}><Icon size={26} /></div>
              <h3 className={styles.featureTitle}>{title}</h3>
              <p className={styles.featureDesc}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className={styles.cta}>
        <h2>Ready to get help?</h2>
        <p>Submit your ticket now — our team responds fast.</p>
        <Link to="/submit-ticket" className={styles.primaryBtn}>
          Get Started <MdArrowForward size={18} />
        </Link>
      </section>

      <footer className={styles.footer}>
        <span>© 2024 DeskFlow. All rights reserved.</span>
        <div className={styles.footerLinks}>
          <Link to="/submit-ticket">Submit Ticket</Link>
          <Link to="/track">Track Ticket</Link>
          <Link to="/login">Staff Login</Link>
        </div>
      </footer>
    </div>
  );
}
