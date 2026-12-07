import React from 'react';
import { Marker } from '@react-google-maps/api';

function pinColor(need) {
  if (need.status === 'in_progress') return '#16a34a';
  if (need.urgency === 'critical') return '#dc2626';
  if (need.urgency === 'low') return '#2563eb';
  return '#ca8a04';
}

function markerIcon(color) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0C6.27 0 0 6.27 0 14c0 9.75 14 22 14 22S28 23.75 28 14C28 6.27 21.73 0 14 0z"
        fill="${color}" stroke="#fff" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="6" fill="#fff" opacity="0.9"/>
    </svg>
  `.trim();
  return {
    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
    scaledSize: { width: 28, height: 36 },
    anchor: { x: 14, y: 36 },
  };
}

function flaggedIcon() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="0 0 36 44">
      <path d="M18 0C8.27 0 0 8.27 0 18c0 12.75 18 26 18 26S36 30.75 36 18C36 8.27 27.73 0 18 0z"
        fill="#6b7280" stroke="#fff" stroke-width="1.5"/>
      <text x="18" y="22" text-anchor="middle" font-size="16" fill="#fff">⚠</text>
    </svg>
  `.trim();
  return {
    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
    scaledSize: { width: 36, height: 44 },
    anchor: { x: 18, y: 44 },
  };
}

export default function NeedMarker({ need, onClick }) {
  const icon = need.is_flagged ? flaggedIcon() : markerIcon(pinColor(need));

  return (
    <Marker
      position={{ lat: parseFloat(need.latitude), lng: parseFloat(need.longitude) }}
      icon={icon}
      title={need.is_flagged ? `${need.title} — ⚠ Under review` : need.title}
      onClick={() => onClick(need)}
    />
  );
}
