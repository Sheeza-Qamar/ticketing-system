import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ticketApi } from '../services/api';
import { MdSearch, MdAccessTime, MdBusiness, MdPerson } from 'react-icons/md';
import styles from './TrackTicketPage.module.css';
import { APP_NAME } from '../constants/appBranding';

const statusSteps = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
const statusIndex = (s) => statusSteps.indexOf(s);

export default function TrackTicketPage() {
  const [ticketNumber, setTicketNumber] = useState('');
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const search = async (e) => {
    e.preventDefault();
    if (!ticketNumber.trim()) return toast.error('Please enter a ticket number');
    setLoading(true);
    setSearched(true);
    try {
      const { data } = await ticketApi.track(ticketNumber.trim().toUpperCase());
      setTicket(data);
    } catch (err) {
      setTicket(null);
      const status = err.response?.status;
      if (status === 403) {
        toast.error('Tracking is blocked by the server. Allow public access to /api/tickets/track in backend security.');
      } else if (status === 404) {
        toast.error('Ticket not found. Please check your ticket number.');
      } else if (!err.response) {
        toast.error('Cannot reach the server. Is the backend running on port 8080?');
      } else {
        toast.error('Could not load ticket. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const stepIdx = ticket ? (ticket.status === 'OVERDUE' ? 1 : statusIndex(ticket.status)) : -1;

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <Link to="/" className={styles.logo}>
          <span style={{ color: 'var(--c-primary)', fontSize: 26 }}>⬡</span>
          <span className={styles.logoName}>{APP_NAME}</span>
        </Link>
      </div>

      <div className={styles.content}>
        <div className={styles.searchCard}>
          <div className={styles.searchIcon}><MdSearch size={30} /></div>
          <h1 className={styles.title}>Track Your Ticket</h1>
          <p className={styles.subtitle}>Enter your ticket number to check the current status</p>

          <form onSubmit={search} className={styles.searchForm}>
            <input
              className={styles.searchInput}
              placeholder="e.g. TKT-20240115-4821"
              value={ticketNumber}
              onChange={e => setTicketNumber(e.target.value)}
              autoFocus
            />
            <button type="submit" disabled={loading} className={styles.searchBtn}>
              {loading ? <span className="spinner" /> : <><MdSearch size={18} /> Track</>}
            </button>
          </form>

          {searched && !loading && !ticket && (
            <div className={styles.notFound}>
              <span style={{ fontSize: 32 }}>🔍</span>
              <p>No ticket found with that number.</p>
              <p style={{ fontSize: 12 }}>Double-check the number and try again.</p>
            </div>
          )}
        </div>

        {ticket && (
          <div className={styles.ticketCard}>
            {/* Ticket Header */}
            <div className={styles.ticketHeader}>
              <div className={styles.ticketMeta}>
                <code className={styles.ticketNum}>{ticket.ticketNumber}</code>
                <span className={`badge badge-${ticket.status?.toLowerCase()}`}>{ticket.status?.replace('_', ' ')}</span>
                <span className={`badge badge-${ticket.priority?.toLowerCase()}`}>{ticket.priority}</span>
              </div>
              <h2 className={styles.ticketTitle}>{ticket.subject}</h2>
              <div className={styles.ticketInfoRow}>
                <span><MdAccessTime size={13} /> {new Date(ticket.createdAt).toLocaleString()}</span>
                <span><MdBusiness size={13} /> {ticket.department}</span>
                {ticket.software && <span><MdBusiness size={13} /> {ticket.software}</span>}
                {ticket.assignedToName && <span><MdPerson size={13} /> {ticket.assignedToName}</span>}
              </div>
            </div>

            {/* Progress Tracker */}
            {ticket.status !== 'OVERDUE' && (
              <div className={styles.progressSection}>
                <h4 className={styles.progressTitle}>Progress</h4>
                <div className={styles.progressTrack}>
                  {statusSteps.map((step, i) => (
                    <React.Fragment key={step}>
                      <div className={`${styles.step} ${i <= stepIdx ? styles.stepDone : ''} ${i === stepIdx ? styles.stepCurrent : ''}`}>
                        <div className={styles.stepDot}>
                          {i <= stepIdx ? '✓' : i + 1}
                        </div>
                        <span className={styles.stepLabel}>{step.replace('_', ' ')}</span>
                      </div>
                      {i < statusSteps.length - 1 && (
                        <div className={`${styles.stepLine} ${i < stepIdx ? styles.stepLineDone : ''}`} />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}

            {ticket.status === 'OVERDUE' && (
              <div className={styles.overdueAlert}>
                ⚠️ This ticket is <strong>overdue</strong>. We apologize for the delay. Our team will respond soon.
              </div>
            )}

            {/* Description */}
            <div className={styles.section}>
              <h4 className={styles.sectionTitle}>Your Message</h4>
              <p className={styles.description}>{ticket.description}</p>
            </div>

            {/* Public Notes */}
            {ticket.notes?.filter(n => !n.internal).length > 0 && (
              <div className={styles.section}>
                <h4 className={styles.sectionTitle}>Responses from Support Team</h4>
                <div className={styles.notesList}>
                  {ticket.notes.filter(n => !n.internal).map(note => (
                    <div key={note.id} className={styles.note}>
                      <div className={styles.noteHeader}>
                        <div className={styles.noteAvatar}>{note.authorName?.[0]}</div>
                        <div>
                          <div className={styles.noteAuthor}>{note.authorName}</div>
                          <div className={styles.noteDate}>{new Date(note.createdAt).toLocaleString()}</div>
                        </div>
                      </div>
                      <p className={styles.noteContent}>{note.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {ticket.resolvedAt && (
              <div className={styles.resolvedBanner}>
                ✅ This ticket was resolved on {new Date(ticket.resolvedAt).toLocaleDateString()}
              </div>
            )}
          </div>
        )}

        <div className={styles.links}>
          <Link to="/submit-ticket">Submit a new ticket</Link>
          <span>·</span>
          <Link to="/">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
