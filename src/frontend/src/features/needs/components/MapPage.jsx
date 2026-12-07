import React, { useState, useEffect, useCallback, useRef } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import { fetchMapNeeds } from '../api/needsApi';
import NeedMarker from './NeedMarker';
import NeedDetailCard from './NeedDetailCard';

const DEFAULT_CENTER = [20, 0];
const CATEGORIES = ['', 'water', 'food', 'education', 'health', 'construction', 'other'];
const URGENCIES = ['', 'critical', 'medium', 'low'];

export default function MapPage() {
  const navigate = useNavigate();
  const [needs, setNeeds] = useState([]);
  const [selectedNeed, setSelectedNeed] = useState(null);
  const [filters, setFilters] = useState({ category: '', urgency: '', q: '' });
  const [fetchError, setFetchError] = useState(false);
  const qTimer = useRef(null);

  const loadNeeds = useCallback(async (params) => {
    setFetchError(false);
    try {
      const clean = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== '')
      );
      const data = await fetchMapNeeds(clean);
      setNeeds(data);
    } catch {
      setFetchError(true);
    }
  }, []);

  useEffect(() => { loadNeeds(filters); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function handleFilterChange(key, value) {
    const next = { ...filters, [key]: value };
    setFilters(next);
    if (key === 'q') {
      clearTimeout(qTimer.current);
      qTimer.current = setTimeout(() => loadNeeds(next), 400);
    } else {
      loadNeeds(next);
    }
  }

  function handleRetry() {
    setFetchError(false);
    loadNeeds(filters);
  }

  function handleOfferHelp(need) {
    navigate(`/needs/${need.id}/offer`);
  }

  function handleFlag(need) {
    alert(`UC6 (Flag) is not yet implemented. Need: ${need.title}`);
  }

  return (
    <div style={styles.wrap}>
      <div style={styles.controls}>
        <input
          type="text"
          placeholder="Search needs…"
          value={filters.q}
          onChange={e => handleFilterChange('q', e.target.value)}
          style={styles.searchInput}
        />
        <select
          value={filters.category}
          onChange={e => handleFilterChange('category', e.target.value)}
          style={styles.select}
        >
          {CATEGORIES.map(c => (
            <option key={c} value={c}>{c ? c.charAt(0).toUpperCase() + c.slice(1) : 'All categories'}</option>
          ))}
        </select>
        <select
          value={filters.urgency}
          onChange={e => handleFilterChange('urgency', e.target.value)}
          style={styles.select}
        >
          {URGENCIES.map(u => (
            <option key={u} value={u}>{u ? u.charAt(0).toUpperCase() + u.slice(1) : 'All urgencies'}</option>
          ))}
        </select>
      </div>

      {fetchError && (
        <div style={styles.fetchError}>
          Could not load needs.
          <button onClick={handleRetry} style={styles.retryInline}>Retry</button>
        </div>
      )}

      {!fetchError && needs.length === 0 && (
        <div style={styles.noResults}>No matching needs found.</div>
      )}

      <MapContainer
        center={DEFAULT_CENTER}
        zoom={2}
        style={styles.map}
        scrollWheelZoom
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {needs.map(need => (
          <NeedMarker key={need.id} need={need} onClick={setSelectedNeed} />
        ))}
      </MapContainer>

      {selectedNeed && (
        <NeedDetailCard
          need={selectedNeed}
          onClose={() => setSelectedNeed(null)}
          onOfferHelp={handleOfferHelp}
          onFlag={handleFlag}
        />
      )}
    </div>
  );
}

const styles = {
  wrap: { display: 'flex', flexDirection: 'column', gap: 12 },
  controls: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  searchInput: {
    flex: 2, minWidth: 160, padding: '8px 12px',
    border: '1px solid #cbd5e1', borderRadius: 4, fontSize: 14,
  },
  select: {
    flex: 1, minWidth: 130, padding: '8px 10px',
    border: '1px solid #cbd5e1', borderRadius: 4, fontSize: 14,
  },
  map: { width: '100%', height: 'calc(100vh - 180px)', borderRadius: 8 },
  fetchError: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: '#fef2f2', border: '1px solid #fca5a5',
    color: '#b91c1c', padding: '8px 14px', borderRadius: 4, fontSize: 14,
  },
  noResults: {
    textAlign: 'center', color: '#6b7280', fontSize: 14,
    padding: '10px 0',
  },
  retryInline: {
    padding: '4px 12px', background: '#0F2A44', color: '#fff',
    border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13,
  },
};
