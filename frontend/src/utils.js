// "2026-06-30" → "30/06/2026"
export function formatDate(text) {
  if (!text) return "-";
  const [y, m, d] = String(text).split("-");
  return d + "/" + m + "/" + y;
}

// Returns { label, cls } for a "yyyy-mm-dd" date, or null if empty.
// Expired = past, Due soon = within 30 days, OK = later.
export function expiryStatus(dateText) {
  if (!dateText) return null;

  const [y, m, d] = String(dateText).split("-").map(Number);
  const expiry = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days = Math.round((expiry - today) / 86400000);

  if (days < 0)   return { label: "Expired " + -days + "d ago", cls: "badge red" };
  if (days <= 30) return { label: days + "d left",             cls: "badge orange" };
  return { label: "OK", cls: "badge green" };
}