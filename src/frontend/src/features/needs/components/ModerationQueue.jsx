// UC5 — Moderation Queue
// Only rendered when is_moderator === true (from GET /api/auth/me/).
//
// Responsibilities:
//   - Fetch and display all pending_review needs (GET /api/needs/pending/)
//   - For each need: show title, category, urgency, location, evidence link
//   - Provide Approve button → POST /api/needs/{id}/approve/
//   - Provide Reject button → opens RejectNeedModal for reason input
//   - On A3 (already processed): show error and refresh the queue
//   - After approve/reject: remove the need from the list optimistically
//
// TODO: implement component body
//   1. useEffect: call fetchPendingNeeds() on mount
//   2. Render list of pending needs
//   3. Approve: call approveNeed(id), on 400 "already processed" show toast + refresh
//   4. Reject: open inline form or modal, require non-empty reason, call rejectNeed(id, reason)
//   5. On 400 "reason is required": show inline validation error, do not close modal
//   6. After any successful action: remove the need from local state

export default function ModerationQueue() {
  // TODO: implement
  return null;
}
