import { CACHE_KEY } from "./constants";

const TOKEN_KEY = "tdar_token";
const USER_KEY = "tdar_user";
const API_URL = import.meta.env.VITE_API_URL;

export const getToken = () => localStorage.getItem(TOKEN_KEY) || "";

export function getUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(CACHE_KEY);   // do not leave owner data in the browser
}

export async function login(username, password) {
  const res = await fetch(`${API_URL}?action=login`, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "login", username, password }),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message || "Login failed");
  localStorage.setItem(TOKEN_KEY, json.token);
  localStorage.setItem(USER_KEY, JSON.stringify(json.user));
  return json.user;
}

/** Same as fetch(), but adds the login token and detects an expired session. */
export async function authFetch(url, options = {}) {
  let action = "";
  try { action = JSON.parse(options.body).action || ""; } catch { /* ignore */ }
  const sep = url.includes("?") ? "&" : "?";
  const full = `${url}${sep}action=${encodeURIComponent(action)}&token=${encodeURIComponent(getToken())}`;
  const res = await fetch(full, options);
  try {
    const text = await res.clone().text();
    if (text.length < 400 && text.includes('"AUTH"')) {
      window.dispatchEvent(new Event("tdar-auth-expired"));
    }
  } catch { /* ignore */ }
  return res;
}

/** Records in Activity Log that this user opened a WhatsApp draft */
export function logWhatsapp(link) {
  authFetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "logWhatsapp", link }),
  }).catch(() => {});
}