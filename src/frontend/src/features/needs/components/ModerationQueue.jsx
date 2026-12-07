import React, { useState, useEffect, useCallback } from 'react';
import { fetchPendingNeeds, approveNeed, rejectNeed } from '../api/needsApi';

export default function ModerationQueue() {
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [rejectState, setRejectState] = useState({});

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchPendingNeeds();
      setNeeds(data);
    } catch {
      setToast('Failed to load moderation queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadQueue(); }, [loadQueue]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  }

  async function handleApprove(id) {
    try {
      await approveNeed(id);
      setNeeds(ns => ns.filter(n => n.id !== id));
    } catch (err) {
      const msg = err?.detail || 'Error approving need.';
      if (msg.includes('already been processed')) {
        showToast('This need has already been processed.');
        loadQueue();
      } else {
        showToast(msg);
      }
    }
  }

  function openReject(id) {
    setRejectState(s => ({ ...s, [id]: { open: true, reason: '', error: '' } }));
  }

  function closeReject(id) {
    setRejectState(s => ({ ...s, [id]: { open: false, reason: '', error: '' } }));
  }

  function updateReason(id, value) {
    setRejectState(s => ({ ...s, [id]: { ...s[id], reason: value, error: '' } }));
  }

  async function handleReject(id) {
    const { reason } = rejectState[id] || {};
    if (!reason || !reason.trim()) {
      setRejectState(s => ({ ...s, [id]: { ...s[id], error: 'A rejection reason is required.' } }));
      return;
    }
    try {
      await rejectNeed(id, reason.trim());
      setNeeds(ns => ns.filter(n => n.id !== id));
      closeReject(id);
    } catch (err) {
      const msg = err?.detail || 'Error rejecting need.';
      if (msg.includes('already been processed')) {
        showToast('This need has already been processed.');
        loadQueue();
      } else {
        setRejectState(s => ({ ...s, [id]: { ...s[id], error: msg } }));
      }
    }
  }

  return (
    <div style={styles.wrap}>
      <h2 style={styles.title}>Moderation Queue</h2>

      {toast && <div style={styles.toast}>{toast}</div>}

      {loading && <p style={styles.hint}>Loading…</p>}

      {!loading && needs.length === 0 && (
        <p style={styles.hint}>No needs pending review. ✅</p>
      )}

      {needs.map(need => {
        const rs = rejectState[need.id] || {};
        return (
          <div key={need.id} style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={styles.needTitle}>{need.title}</span>
              <div style={styles.badges}>
                <span style={{ ...styles.badge, ...urgencyColor(need.urgency) }}>
                  {need.urgency}
                </span>
                <span style={styles.badge}>{need.category}</span>
              </div>
            </div>

            <p style={styles.description}>{need.description}</p>

            <div style={styles.meta}>
              <span>📍 {need.latitude}, {need.longitude}</span>
              <span>Submitted: {new Date(need.created_at).toLocaleDateString()}</span>
              {need.evidence && (
                <a href={need.evidence} target="_blank" rel="noopener noreferrer" style={styles.evidenceLink}>
                  View evidence
                </a>
              )}
            </div>

            {!rs.open ? (
              <div style={styles.actions}>
                <button onClick={() => handleApprove(need.id)} style={styles.approveBtn}>
                  ✓ Approve
                </button>
                <button onClick={() => openReject(need.id)} style={styles.rejectBtn}>
                  ✕ Reject
                </button>
              </div>
            ) : (
              <div style={styles.rejectForm}>
                <label style={styles.rejectLabel}>Rejection reason *
                  <textarea
                    value={rs.reason}
                    onChange={e => updateReason(need.id, e.target.value)}
                    rows={3}
                    style={styles.rejectTextarea}
                    placeholder="Explain why this need is being rejected…"
                  />
                </label>
                {rs.error && <p style={styles.fieldError}>{rs.error}</p>}
                <div style={styles.actions}>
                  <button onClick={() => handleReject(need.id)} style={styles.rejectBtn}>
                    Confirm Reject
                  </button>
                  <button onClick={() => closeReject(need.id)} style={styles.cancelBtn}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function urgencyColor(urgency) {
  if (urgency === 'critical') return { background: '#fef2f2', color: '#b91c1c', border: '1px solid #fca5a5' };
  if (urgency === 'low') return { background: '#eff6ff', color: '#1d4ed8', border: '1px solid #93c5fd' };
  return { background: '#fefce8', color: '#a16207', border: '1px solid #fde047' };
}

const styles = {
  wrap: { maxWidth: 720, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 },
  title: { margin: 0, fontSize: 22, color: '#0F2A44' },
  hint: { color: '#6b7280', fontSize: 14 },
  toast: {
    padding: '10px 16px', background: '#fef3c7', border: '1px solid #fcd34d',
    color: '#92400e', borderRadius: 4, fontSize: 14,
  },
  card: {
    background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8,
    padding: 20, display: 'flex', flexDirection: 'column', gap: 12,
  },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  needTitle: { fontWeight: 600, fontSize: 16, color: '#1e293b' },
  badges: { display: 'flex', gap: 6, flexShrink: 0 },
  badge: {
    fontSize: 12, padding: '2px 8px', borderRadius: 12,
    background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0',
    textTransform: 'capitalize',
  },
  description: { margin: 0, fontSize: 14, color: '#374151', lineHeight: 1.5 },
  meta: { display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 12, color: '#64748b' },
  evidenceLink: { color: '#0F2A44', textDecoration: 'underline' },
  actions: { display: 'flex', gap: 10 },
  approveBtn: {
    padding: '7px 20px', background: '#065f46', color: '#fff',
    border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14,
  },
  rejectBtn: {
    padding: '7px 20px', background: '#b91c1c', color: '#fff',
    border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14,
  },
  cancelBtn: {
    padding: '7px 20px', background: '#e2e8f0', color: '#374151',
    border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14,
  },
  rejectForm: { display: 'flex', flexDirection: 'column', gap: 8 },
  rejectLabel: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, color: '#374151' },
  rejectTextarea: {
    padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 4,
    fontSize: 14, resize: 'vertical',
  },
  fieldError: { color: '#b91c1c', fontSize: 12, margin: 0 },
};
