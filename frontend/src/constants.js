export const DOC_TYPES = [
  "RC", "Insurance", "Tax", "Passing",
  "PUC", "Aadhaar", "PAN", "Bank Detail",
];

// Only these have an expiry date and get reminders
export const EXPIRY_DOC_TYPES = ["RC", "Insurance", "Tax", "Passing", "PUC"];

export const PAGE_SIZE = 10;
export const MAX_FILE_MB = 10;
export const ALLOWED_FILE_TYPES = ["application/pdf", "image/jpeg", "image/png"];