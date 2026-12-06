// UC3 — Geotag Location on Map
// Google Maps interactive location picker used inside SubmitNeedForm.
//
// Props:
//   onLocationSelect({ latitude, longitude, address }) — called when the user
//     confirms a pin position. Pass these values into the submit form state.
//
// Dependencies to install:
//   npm install @react-google-maps/api
//
// Required env var:
//   REACT_APP_GOOGLE_MAPS_API_KEY=<your key>
//   Enable: Maps JavaScript API + Geocoding API in Google Cloud Console.
//
// TODO: implement component body
//   1. Load GoogleMap with useJsApiLoader({ googleMapsApiKey, libraries: ['places'] })
//   2. Render <GoogleMap> with a draggable <Marker>
//   3. Add a <StandaloneSearchBox> for address search
//   4. On search/pin-drag, call Geocoder.geocode() to resolve lat/lng + address
//   5. Display resolved address below the map for user confirmation
//   6. Call onLocationSelect() when user confirms
//   7. Handle alternative flows: geocode failure → show error, allow manual pin
//   8. Handle A2: browser geolocation denied → no auto-center, default world view

export default function LocationPicker({ onLocationSelect }) {
  // TODO: implement
  return null;
}
