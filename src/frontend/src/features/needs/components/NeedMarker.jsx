import React from 'react';
import { Marker, Tooltip } from 'react-leaflet';
import L from 'leaflet';

function pinColor(need) {
  if (need.status === 'pending_review') return '#f97316';
  if (need.status === 'in_progress') return '#16a34a';
  if (need.urgency === 'critical') return '#dc2626';
  if (need.urgency === 'low') return '#2563eb';
  return '#ca8a04';
}

function makeDivIcon(color, label) {
  const html = `
    <div style="
      width:28px;height:36px;
      background:${color};
      border:2px solid #fff;
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      box-shadow:0 2px 6px rgba(0,0,0,.35);
      display:flex;align-items:center;justify-content:center;
    ">
      <div style="transform:rotate(45deg);font-size:11px;color:#fff;font-weight:700;">${label}</div>
    </div>`;
  return L.divIcon({ html, className: '', iconSize: [28, 36], iconAnchor: [14, 36] });
}

function makeFlaggedIcon() {
  const html = `
    <div style="
      width:36px;height:44px;
      background:#6b7280;
      border:2px solid #fff;
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      box-shadow:0 2px 6px rgba(0,0,0,.35);
      display:flex;align-items:center;justify-content:center;
    ">
      <div style="transform:rotate(45deg);font-size:14px;">⚠</div>
    </div>`;
  return L.divIcon({ html, className: '', iconSize: [36, 44], iconAnchor: [18, 44] });
}

export default function NeedMarker({ need, onClick }) {
  const icon = need.is_flagged
    ? makeFlaggedIcon()
    : makeDivIcon(pinColor(need), '');

  const title = need.is_flagged ? `${need.title} — ⚠ Under review` : need.title;

  return (
    <Marker
      position={[parseFloat(need.latitude), parseFloat(need.longitude)]}
      icon={icon}
      title={title}
      eventHandlers={{ click: () => onClick(need) }}
    >
      <Tooltip>{title}</Tooltip>
    </Marker>
  );
}
