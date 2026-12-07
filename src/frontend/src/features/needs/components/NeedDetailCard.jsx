import React from 'react';

const STATUS_LABELS = {
  verified: 'Verified',
  in_progress: 'In Progress',
};

const URGENCY_COLORS = {
  critical: { background: '#fef2f2', color: '#b91c1c', border: '1px solid #fca5a5' },
  medium: { background: '#fefce8', color: '#a16207', border: '1px solid #fde047' },
  low: { background: '#eff6ff', color: '#1d4ed8', border: '1px solid #93c5fd' },
};

export default function NeedDetailCard({ need, onClose, onOfferHelp, onFlag }) {
  if (!need) return null;

  return (
    <div style={styles.overlay} onClick={onClose} role="dialog" aria-modal="true" aria-label="Need details">
      <div style={styles.card} onClick={e => e.stopPropagation()}>

        <button onClick={onClose} style={styles.closeBtn} aria-label="Close">×</button>

        {need.is_flagged && (
          <div style={styles.flaggedBanner} role="alert">
            <span aria-hidden="true">⚠</span>
            <span>Under review</span>
          </div>
        )}

        <h3 style={styles.cardTitle}>{need.title}</h3>

        <div style={styles.badgeRow}>
          <span style={{ ...styles.badge, ...URGENCY_COLORS[need.urgency] }}>
            {need.urgency}
          </span>
          <span style={styles.badge}>{need.category}</span>
          <span style={{ ...styles.badge, background: '#f0fdf4', color: '#065f46', border: '1px solid #bbf7d0' }}>
            {STATUS_LABELS[need.status] || need.status}
          </span>
        </div>

        {need.description && (
          <p style={styles.description}>{need.description}</p>
        )}

        <p style={styles.coords}>
          📍 {parseFloat(need.latitude).toFixed(5)}, {parseFloat(need.longitude).toFixed(5)}
        </p>

        <div style={styles.btnRow}>
          <button onClick={() => onOfferHelp(need)} style={styles.offerBtn}>
            Offer help
          </button>
          <button onClick={() => onFlag(need)} style={styles.flagBtn}>
            Flag
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)',
    display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
    zIndex: 1000, padding: '0 0 24px',
  },
  card: {
    background: '#fff', borderRadius: 12, padding: 24,
    width: '100%', maxWidth: 420,
    boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
    position: 'relative',
    maxHeight: '80vh', overflowY: 'auto',
  },
  closeBtn: {
    position: 'absolute', top: 12, right: 14,
    background: 'none', border: 'none', fontSize: 22,
    cursor: 'pointer', color: '#94a3b8', lineHeight: 1,
  },
  flaggedBanner: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: '#fefce8', border: '1px solid #fde047',
    color: '#a16207', borderRadius: 4, padding: '6px 12px',
    fontSize: 13, marginBottom: 12, fontWeight: 500,
  },
  cardTitle: { margin: '0 0 12px', fontSize: 18, color: '#0F2A44', paddingRight: 24 },
  badgeRow: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 },
  badge: {
    fontSize: 12, padding: '2px 10px', borderRadius: 12,
    background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0',
    textTransform: 'capitalize',
  },
  description: { margin: '0 0 12px', fontSize: 14, color: '#374151', lineHeight: 1.6 },
  coords: { margin: '0 0 16px', fontSize: 12, color: '#64748b' },
  btnRow: { display: 'flex', gap: 10 },
  offerBtn: {
    flex: 1, padding: '9px 0', background: '#0F2A44', color: '#fff',
    border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14, fontWeight: 500,
  },
  flagBtn: {
    padding: '9px 20px', background: '#fff', color: '#6b7280',
    border: '1px solid #e2e8f0', borderRadius: 4, cursor: 'pointer', fontSize: 14,
  },
};
