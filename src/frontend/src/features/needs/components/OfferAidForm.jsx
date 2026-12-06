// UC9 — Offer Aid Commitment
// Form shown when a Volunteer clicks "Offer help" on a need detail card (from UC7).
//
// Props:
//   need      — object: { id, title, is_flagged }
//   onCancel  — function(): called when user dismisses without submitting (A4)
//   onSuccess — function(): called after successful 201 submission
//
// Flow:
//   A2: If need.is_flagged === true, show a warning dialog BEFORE rendering the form.
//       "This need is under review. Do you want to proceed?"
//       Confirm → show form; Decline → call onCancel().
//   Basic: Render form with contributions, message, contact fields.
//   On submit: POST /api/needs/{id}/commit/ via offerCommitment()
//   On 201: show "Offer submitted" confirmation, then call onSuccess()
//   On 400 "no longer available" (A3): show error + "Back to map" button
//   On 403 "own need": should not happen if map correctly hides own needs
//
// Fields:
//   contributions — string, required (e.g. "Volunteer time, Skills, Materials")
//   message       — string, optional
//   contact       — string, required (availability / contact details)
//
// GDPR note: contact is NEVER shown on any public endpoint (enforced by backend).
//   Do NOT render contact info from API responses publicly.
//
// TODO: implement component body
//   1. If need.is_flagged: render a confirmation dialog first (A2)
//   2. Render form with contributions, message (optional), contact fields
//   3. Client-side: block submit if contributions or contact is empty (A1)
//   4. On submit: call offerCommitment(need.id, { contributions, message, contact })
//   5. On 201: show "Offer submitted" message + option to return to map
//   6. On 400 "no longer available": show error + "Back to map" button (A3)
//   7. Cancel button at any point: call onCancel() without saving (A4)

export default function OfferAidForm({ need, onCancel, onSuccess }) {
  // TODO: implement
  return null;
}
