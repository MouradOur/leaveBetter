// UC7 — Need Map Marker
// Renders a single colored pin on the Google Map.
//
// Props:
//   need     — object: { id, title, latitude, longitude, urgency, status, is_flagged }
//   onClick  — function(need): called when the marker is clicked
//
// Pin color rules (from UC7 spec):
//   status === 'in_progress'         → green  (overrides urgency color)
//   urgency === 'critical'           → red
//   urgency === 'medium'             → yellow
//   urgency === 'low'                → blue
//
// Flagged needs (is_flagged === true):
//   Show a warning icon on or beside the pin.
//   Must NOT rely only on color — use an icon + visible text for accessibility.
//
// TODO: implement component body
//   1. Compute pin color from status/urgency using the rules above
//   2. Use <Marker> from @react-google-maps/api with a custom icon SVG or
//      MarkerClusterer if many pins are present
//   3. If need.is_flagged: overlay a warning badge (⚠ icon) on the marker
//   4. Set onClick handler to call props.onClick(need)

export default function NeedMarker({ need, onClick }) {
  // TODO: implement
  return null;
}
