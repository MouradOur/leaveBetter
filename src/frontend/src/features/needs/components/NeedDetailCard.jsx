// UC7 — Need Detail Card
// Popup/panel shown when a Volunteer clicks a map pin.
//
// Props:
//   need         — object from GET /api/needs/map/ response
//   onClose      — function(): called when user dismisses the card
//   onOfferHelp  — function(need): called when user clicks "Offer help" → triggers UC9
//   onFlag       — function(need): called when user clicks "Flag" → triggers UC6
//
// Fields to display:
//   title, description, category, urgency, status, latitude/longitude (or resolved address)
//
// Flagged warning (is_flagged === true):
//   Show a ⚠ icon AND the text "Under review" — MUST use both icon + text,
//   not color alone (accessibility requirement from UC7 spec).
//
// Buttons:
//   "Offer help" → onOfferHelp(need)
//   "Flag"       → onFlag(need)
//   Close (×)    → onClose()
//
// TODO: implement component body
//   1. Render all need fields listed above
//   2. Conditionally render the "Under review" block when need.is_flagged === true
//   3. Wire up all three buttons/handlers
//   4. Make the card mobile-responsive (UC7 special requirement)

export default function NeedDetailCard({ need, onClose, onOfferHelp, onFlag }) {
  // TODO: implement
  return null;
}
