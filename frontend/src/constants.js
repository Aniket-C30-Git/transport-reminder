export const DOC_TYPES = [
  "RC", "Insurance", "Tax", "Passing", "PUC", "Permit",
  "Aadhaar", "PAN", "Bank Detail",
  "Agreement Copy", "Any Other Document",
];

// Only these have an expiry date and get reminders
export const EXPIRY_DOC_TYPES = ["RC", "Insurance", "Tax", "Passing", "PUC", "Permit"];

export const PAGE_SIZE = 10;
export const MAX_FILE_MB = 10;
export const ALLOWED_FILE_TYPES = ["application/pdf", "image/jpeg", "image/png"];

// A vehicle is Inactive when a document is overdue by MORE than this many days
export const INACTIVE_AFTER_DAYS = 7;

// Show the WhatsApp button for documents expired or due within this many days
export const DUE_SOON_DAYS = 30;

export const CACHE_KEY = "tdar_cache_v1";