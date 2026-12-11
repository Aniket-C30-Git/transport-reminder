import { EXPIRY_DOC_TYPES, INACTIVE_AFTER_DAYS, DUE_SOON_DAYS } from "./constants";

// "2026-06-30" → "30/06/2026"
export function formatDate(text) {
  if (!text) return "-";
  const [y, m, d] = String(text).split("-");
  return d + "/" + m + "/" + y;
}

// Days from today to a "yyyy-mm-dd" date. Negative = already expired.
export function daysLeft(dateText) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateText || ""))) return null;
  const [y, m, d] = dateText.split("-").map(Number);
  const expiry = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((expiry - today) / 86400000);
}

// Badge for one date: { label, cls } or null
export function expiryStatus(dateText) {
  const days = daysLeft(dateText);
  if (days === null) return null;
  if (days < 0)             return { label: "Expired " + -days + "d ago", cls: "badge red" };
  if (days <= DUE_SOON_DAYS) return { label: days === 0 ? "Today" : days + "d left", cls: "badge orange" };
  return { label: "OK", cls: "badge green" };
}

// Active / Inactive + alert list for one vehicle
export function analyzeVehicle(v) {
  let maxOverdue = 0;
  let earliestExpiry = "";
  const alerts = [];

  (v.documents || []).forEach((d) => {
    if (!EXPIRY_DOC_TYPES.includes(d.documentType)) return;
    const days = daysLeft(d.expiryDate);
    if (days === null) return;

    if (!earliestExpiry || d.expiryDate < earliestExpiry) earliestExpiry = d.expiryDate;
    if (-days > maxOverdue) maxOverdue = -days;
    if (days <= DUE_SOON_DAYS) alerts.push({ ...d, days });
  });

  alerts.sort((a, b) => a.days - b.days);

  return {
    active: maxOverdue <= INACTIVE_AFTER_DAYS,
    overdueDays: maxOverdue,
    earliestExpiry,
    alerts,
  };
}

/* ---------- WhatsApp draft (same wording rules as Reminder.gs) ---------- */
export function whenText(days, dateText) {
  const d = formatDate(dateText);
  if (days < 0)   return "expired on " + d + " (" + -days + (days === -1 ? " day" : " days") + " ago)";
  if (days === 0) return "expires today (" + d + ")";
  if (days === 1) return "expires tomorrow (" + d + ")";
  return "expires on " + d + " (in " + days + " days)";
}

function fillTemplate(template, vars) {
  return template.replace(/\{(\w+)\}/g, (m, key) => (vars[key] !== undefined ? vars[key] : m));
}

// doc must have: documentType, expiryDate, days
export function whatsappUrl(config, vehicle, doc) {
  if (!config || !vehicle.mobile) return "";
  const template = config.templates[doc.documentType] || config.defaultTemplate;
  const text = fillTemplate(template, {
    owner: vehicle.ownerName,
    vehicle: vehicle.vehicleNumber,
    doc: doc.documentType,
    when: whenText(doc.days, doc.expiryDate),
    company: config.companyName,
  });
  return (
    "https://wa.me/" + config.countryCode + String(vehicle.mobile).replace(/\D/g, "") +
    "?text=" + encodeURIComponent(text)
  );
}

/* ---------- shrink big photos before upload (faster saving) ---------- */
export async function compressImage(file, maxSide = 1600, quality = 0.75) {
  if (!file.type.startsWith("image/") || file.size <= 500 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", quality));
    if (!blob || blob.size >= file.size) return file;

    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}