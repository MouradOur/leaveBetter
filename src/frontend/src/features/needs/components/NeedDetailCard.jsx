// UC7: detail card shown when a map pin is selected
// Props: need (full need object from map API), onClose(), onOfferHelp(need), onFlag(need)
export default function NeedDetailCard({ need, onClose, onOfferHelp, onFlag }) {
  // TODO: show title, description, category, urgency, status, location
  // If need.is_flagged: show "Under review" warning icon + text (not just color — accessibility)
  // Buttons: "Offer help" → onOfferHelp(need), "Flag" → onFlag(need), close → onClose()
  return null;
}
