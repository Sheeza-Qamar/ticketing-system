import React from 'react';
import { Link } from 'react-router-dom';
import { MdConfirmationNumber, MdSearch, MdSupportAgent, MdArrowForward } from 'react-icons/md';
import styles from './LandingPage.module.css';
import { APP_NAME, APP_COPYRIGHT } from '../constants/appBranding';

export default function LandingPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.logo}>
            <span className={styles.logoIcon}>⬡</span>
            <span className={styles.logoName}>{APP_NAME}</span>
          </Link>
          <div className={styles.headerActions}>
            <Link to="/track" className={styles.linkBtn}>Track Ticket</Link>
            <Link to="/login" className={styles.loginBtn}>Staff Login</Link>
          </div>
        </div>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroBg} aria-hidden>
          <div className={styles.gradientMesh} />
          <div className={`${styles.blob} ${styles.blob1}`} />
          <div className={`${styles.blob} ${styles.blob2}`} />
          <div className={`${styles.blob} ${styles.blob3}`} />
          <div className={styles.orbitRing} />
          <div className={styles.gridLines} />
          {[...Array(8)].map((_, i) => (
            <span
              key={i}
              className={styles.particle}
              style={{
                '--delay': `${i * -1.1}s`,
                '--left': `${8 + i * 11}%`,
                '--top': `${12 + ((i * 17) % 58)}%`,
              }}
            />
          ))}
          <span className={styles.floatShape}>⬡</span>
          <span className={styles.floatShape2}>◇</span>
          <span className={styles.floatShape3}>○</span>
        </div>
        <div className={styles.heroInner}>
          <div className={styles.heroBadge}>Complaint Management</div>
          <h1 className={styles.heroTitle}>
            Organized support for<br />
            <span className={styles.heroAccent}>PEF · OAS · FIMS</span>
          </h1>
          <p className={styles.heroSub}>
            Submit complaints, track ticket status, and let your team resolve issues — all in one secure system.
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
        </div>
      </section>

      <section className={styles.features}>
        <h2 className={styles.sectionTitle}>Everything You Need</h2>
        <p className={styles.sectionSub}>Built for department staff and support agents</p>
        <div className={styles.featureGrid}>
          {[
            { icon: MdConfirmationNumber, title: 'Smart Ticketing', desc: 'Auto-generated ticket numbers with software, department, and Pak No on every request.' },
            { icon: MdSearch, title: 'Real-time Tracking', desc: 'Customers check status anytime with their ticket number — only public replies are visible.' },
            { icon: MdSupportAgent, title: 'Agent Dashboard', desc: 'Manage tickets, assign agents, internal notes, and priority from one admin panel.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className={styles.featureCard}>
              <div className={styles.featureIcon}><Icon size={26} /></div>
              <h3 className={styles.featureTitle}>{title}</h3>
              <p className={styles.featureDesc}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.cta}>
        <h2>Ready to submit a complaint?</h2>
        <p>Our support team will review and respond to your ticket.</p>
        <Link to="/submit-ticket" className={styles.primaryBtn}>
          Get Started <MdArrowForward size={18} />
        </Link>
      </section>

      <footer className={styles.footer}>
        <span>{APP_COPYRIGHT}</span>
        <div className={styles.footerLinks}>
          <Link to="/submit-ticket">Submit Ticket</Link>
          <Link to="/track">Track Ticket</Link>
          <Link to="/login">Staff Login</Link>
        </div>
      </footer>
    </div>
  );
}
