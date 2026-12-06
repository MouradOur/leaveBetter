// UC9: form for a volunteer to offer aid on a need
// Props: need (the need object), onSuccess(), onCancel()
export default function OfferAidForm({ need, onSuccess, onCancel }) {
  // TODO: show warning dialog first if need.is_flagged (user must confirm before form opens)
  // Fields: contributions (required, text or multi-select), message (optional), contact (required)
  // On submit: call offerCommitment(needId, payload) from ../api/needsApi.js
  // On 201: call onSuccess()
  // On 400 "no longer available": inform volunteer, offer return to map
  // On 403 "own need": show error (should not happen if map hides own needs)
  return null;
}
