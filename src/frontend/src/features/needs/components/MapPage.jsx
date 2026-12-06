// UC7 — Browse Needs on Map
// Main map page. Loads verified/in-progress needs and renders color-coded pins.
// No props — reads auth token from context or localStorage.
//
// Dependencies: @react-google-maps/api (same package as LocationPicker)
//
// TODO: implement component body
//   1. useEffect on mount: call fetchMapNeeds() → GET /api/needs/map/
//      Store needs in state. On network error show "map unavailable" message + retry.
//   2. Load GoogleMap with useJsApiLoader({ googleMapsApiKey, libraries: ['places'] })
//   3. Render <NeedMarker> for each need in state
//   4. Search bar: controlled input, on change call fetchMapNeeds({ q: value })
//      On empty string: re-fetch with no q param
//   5. Filter controls: dropdowns for category and urgency
//      On change: call fetchMapNeeds({ category, urgency, q })
//      Combine all active filters into one request
//   6. When no needs match (empty array returned): clear pins, show
//      "No matching needs found" message below or over the map
//   7. On marker click: set selectedNeed in state → renders <NeedDetailCard>
//   8. NeedDetailCard callbacks:
//      - onClose: clear selectedNeed
//      - onOfferHelp(need): navigate to OfferAidForm for that need id
//      - onFlag(need): navigate to UC6 flag flow (not yet implemented)
//   9. A2: if GoogleMap fails to load, show error message + "Retry" button
//      (useJsApiLoader returns loadError when the script fails)

export default function MapPage() {
  // TODO: implement
  return null;
}
