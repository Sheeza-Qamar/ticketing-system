import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ticketApi, userApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import {
  MdArrowBack, MdSend, MdPerson, MdEmail, MdPhone,
  MdBusiness, MdAccessTime, MdCheckCircle, MdEdit, MdSave, MdClose
} from 'react-icons/md';
import styles from './TicketDetailPage.module.css';
import { DEPARTMENTS, SOFTWARE_LIST, PRIORITIES } from '../constants/ticketOptions';

const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'OVERDUE'];

export default function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, isAgent } = useAuth();

  const [ticket, setTicket] = useState(null);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noteContent, setNoteContent] = useState('');
  const [noteInternal, setNoteInternal] = useState(false);
  const [addingNote, setAddingNote] = useState(false);

  // Update form
  const [editing, setEditing] = useState(false);
  const [updateForm, setUpdateForm] = useState({});
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    Promise.all([ticketApi.getById(id), userApi.getAgents()])
      .then(([tRes, aRes]) => {
        setTicket(tRes.data);
        setUpdateForm({
          status: tRes.data.status,
          priority: tRes.data.priority,
          department: tRes.data.department,
          software: tRes.data.software || 'PEF',
          assignedToId: tRes.data.assignedToId || '',
        });
        setAgents(aRes.data);
      })
      .catch(() => toast.error('Failed to load ticket'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      const payload = { ...updateForm };
      if (!payload.assignedToId) delete payload.assignedToId;
      else payload.assignedToId = Number(payload.assignedToId);
      const { data } = await ticketApi.update(id, payload);
      setTicket(prev => ({ ...prev, ...data }));
      setEditing(false);
      toast.success('Ticket updated successfully');
    } catch { toast.error('Failed to update ticket'); }
    finally { setUpdating(false); }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    setAddingNote(true);
    try {
      const { data } = await ticketApi.addNote(id, { content: noteContent, internal: noteInternal });
      setTicket(prev => ({ ...prev, notes: [...(prev.notes || []), data] }));
      setNoteContent('');
      toast.success('Note added');
    } catch { toast.error('Failed to add note'); }
    finally { setAddingNote(false); }
  };

  if (loading) return (
    <div style={{ padding: 24 }}>
      {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 80, marginBottom: 16, borderRadius: 12 }} />)}
    </div>
  );

  if (!ticket) return (
    <div style={{ padding: 40, textAlign: 'center', color: 'var(--c-text-2)' }}>
      Ticket not found. <Link to="/tickets">Go back</Link>
    </div>
  );

  const statusColor = {
    OPEN: '#3b82f6', IN_PROGRESS: '#f59e0b', RESOLVED: '#10b981',
    CLOSED: '#6b7280', OVERDUE: '#ef4444'
  };

  return (
    <div className={styles.page}>
      {/* Back */}
      <button onClick={() => navigate('/tickets')} className={styles.backBtn}>
        <MdArrowBack size={16} /> Back to Tickets
      </button>

      <div className={styles.layout}>
        {/* LEFT — Main content */}
        <div className={styles.mainCol}>
          {/* Ticket Header */}
          <div className={styles.ticketHeader}>
            <div className={styles.ticketMeta}>
              <code className={styles.ticketNum}>{ticket.ticketNumber}</code>
              <span className={`badge badge-${ticket.status?.toLowerCase()}`}>{ticket.status?.replace('_', ' ')}</span>
              <span className={`badge badge-${ticket.priority?.toLowerCase()}`}>{ticket.priority}</span>
            </div>
            <h1 className={styles.ticketTitle}>{ticket.subject}</h1>
            <div className={styles.ticketInfo}>
              <span><MdAccessTime size={14} /> {new Date(ticket.createdAt).toLocaleString()}</span>
              <span><MdBusiness size={14} /> {ticket.department}</span>
              {ticket.software && <span><MdBusiness size={14} /> {ticket.software}</span>}
              {ticket.assignedToName && <span><MdPerson size={14} /> Assigned: {ticket.assignedToName}</span>}
            </div>
          </div>

          {/* Description */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Description</h3>
            <div className={styles.descriptionBox}>
              <p>{ticket.description}</p>
            </div>
          </div>

          {/* Submitter Info */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Submitted By</h3>
            <div className={styles.contactCard}>
              <div className={styles.contactAvatar}>
                {ticket.fromName?.[0]?.toUpperCase()}
              </div>
              <div className={styles.contactInfo}>
                <div className={styles.contactName}>{ticket.fromName}</div>
                <div className={styles.contactDetail}><MdEmail size={13} /> {ticket.fromEmail}</div>
                {ticket.pakNo && <div className={styles.contactDetail}>Pak No: {ticket.pakNo}</div>}
                {ticket.phone && <div className={styles.contactDetail}><MdPhone size={13} /> {ticket.phone}</div>}
              </div>
            </div>
          </div>

          {/* Notes / Thread */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              Thread ({ticket.notes?.length || 0})
            </h3>
            <div className={styles.notesList}>
              {(!ticket.notes || ticket.notes.length === 0) ? (
                <div className={styles.noNotes}>No notes yet. Add the first response below.</div>
              ) : (
                ticket.notes.map(note => (
                  <div key={note.id} className={`${styles.note} ${note.internal ? styles.internalNote : ''}`}>
                    <div className={styles.noteHeader}>
                      <div className={styles.noteAvatar}>{note.authorName?.[0]}</div>
                      <div>
                        <span className={styles.noteAuthor}>{note.authorName}</span>
                        {note.internal && <span className={styles.internalTag}>Internal</span>}
                        <div className={styles.noteDate}>{new Date(note.createdAt).toLocaleString()}</div>
                      </div>
                    </div>
                    <p className={styles.noteContent}>{note.content}</p>
                  </div>
                ))
              )}
            </div>

            {/* Add Note Form */}
            {isAgent && (
              <form onSubmit={handleAddNote} className={styles.addNoteForm}>
                <textarea
                  className={styles.noteTextarea}
                  placeholder="Write a reply or internal note…"
                  value={noteContent}
                  onChange={e => setNoteContent(e.target.value)}
                  rows={4}
                />
                <div className={styles.noteFormActions}>
                  <label className={`${styles.internalCheck} ${noteInternal ? styles.internalCheckActive : ''}`}>
                    <input
                      type="checkbox"
                      className={styles.internalCheckbox}
                      checked={noteInternal}
                      onChange={e => setNoteInternal(e.target.checked)}
                    />
                    <div className={styles.internalCheckContent}>
                      <span className={styles.markItLabel}>
                        <span className={styles.markItBadge}>Mark it</span>
                        <span className={styles.markItHint}> — tick this box</span>
                      </span>
                      <span className={styles.internalCheckText}>
                        For an <strong>internal note</strong> only (hidden from customer on Track Ticket).
                        Leave unchecked to send a <strong>public reply</strong>.
                      </span>
                    </div>
                  </label>
                  <button type="submit" disabled={addingNote || !noteContent.trim()} className={styles.sendBtn}>
                    {addingNote ? <span className="spinner" /> : <><MdSend size={16} /> Send Reply</>}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* RIGHT — Actions sidebar */}
        {isAgent && (
          <div className={styles.sideCol}>
            <div className={styles.actionCard}>
              <div className={styles.actionCardHeader}>
                <h3>Ticket Actions</h3>
                {!editing
                  ? <button className={styles.editBtn} onClick={() => setEditing(true)}><MdEdit size={15} /> Edit</button>
                  : <button className={styles.cancelBtn} onClick={() => setEditing(false)}><MdClose size={15} /> Cancel</button>
                }
              </div>

              <div className={styles.actionField}>
                <label className={styles.actionLabel}>Status</label>
                <select disabled={!editing} value={editing ? updateForm.status : ticket.status}
                  onChange={e => setUpdateForm(f => ({ ...f, status: e.target.value }))}
                  className={styles.actionSelect}
                  style={{ borderColor: editing ? 'var(--c-primary)' : '', color: statusColor[ticket.status] }}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>

              <div className={styles.actionField}>
                <label className={styles.actionLabel}>Priority</label>
                <select disabled={!editing} value={editing ? updateForm.priority : ticket.priority}
                  onChange={e => setUpdateForm(f => ({ ...f, priority: e.target.value }))}
                  className={styles.actionSelect}>
                  {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div className={styles.actionField}>
                <label className={styles.actionLabel}>Department</label>
                <select disabled={!editing} value={editing ? updateForm.department : ticket.department}
                  onChange={e => setUpdateForm(f => ({ ...f, department: e.target.value }))}
                  className={styles.actionSelect}>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div className={styles.actionField}>
                <label className={styles.actionLabel}>Software</label>
                <select disabled={!editing} value={editing ? updateForm.software : (ticket.software || 'PEF')}
                  onChange={e => setUpdateForm(f => ({ ...f, software: e.target.value }))}
                  className={styles.actionSelect}>
                  {SOFTWARE_LIST.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className={styles.actionField}>
                <label className={styles.actionLabel}>Assign To</label>
                <select disabled={!editing} value={editing ? updateForm.assignedToId : (ticket.assignedToId || '')}
                  onChange={e => setUpdateForm(f => ({ ...f, assignedToId: e.target.value }))}
                  className={styles.actionSelect}>
                  <option value="">— Unassigned —</option>
                  {agents.map(a => <option key={a.id} value={a.id}>{a.firstName} {a.lastName}</option>)}
                </select>
              </div>

              {editing && (
                <button onClick={handleUpdate} disabled={updating} className={styles.saveBtn}>
                  {updating ? <span className="spinner" /> : <><MdSave size={16} /> Save Changes</>}
                </button>
              )}
            </div>

            {/* Quick info */}
            <div className={styles.infoCard}>
              <h4 className={styles.infoCardTitle}>Ticket Info</h4>
              <div className={styles.infoRow}><span>Created</span><span>{new Date(ticket.createdAt).toLocaleDateString()}</span></div>
              <div className={styles.infoRow}><span>Updated</span><span>{new Date(ticket.updatedAt).toLocaleDateString()}</span></div>
              {ticket.resolvedAt && <div className={styles.infoRow}><span>Resolved</span><span>{new Date(ticket.resolvedAt).toLocaleDateString()}</span></div>}
              <div className={styles.infoRow}><span>Software</span><span>{ticket.software || '—'}</span></div>
              <div className={styles.infoRow}><span>Notes</span><span>{ticket.notes?.length || 0}</span></div>
            </div>

            {/* Quick resolve */}
            {ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED' && (
              <button
                className={styles.resolveBtn}
                onClick={async () => {
                  try {
                    const { data } = await ticketApi.update(id, { status: 'RESOLVED' });
                    setTicket(prev => ({ ...prev, ...data }));
                    toast.success('Ticket marked as resolved!');
                  } catch { toast.error('Failed to resolve'); }
                }}
              >
                <MdCheckCircle size={18} /> Mark as Resolved
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
