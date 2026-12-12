import { authFetch } from "./auth";
const API_URL = import.meta.env.VITE_API_URL;

async function callApi(action, payload = {}) {
  if (!API_URL) {
    throw new Error("VITE_API_URL is missing. Check .env.local and restart npm run dev.");
  }

  let response;
  try {
    response = await authFetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, ...payload }),
    });
  } catch {
    throw new Error(
      "Cannot reach the server. Check your internet and that the web app is deployed with access set to 'Anyone'."
    );
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("Server returned an invalid response. Check the deployment URL and access setting.");
  }

  if (!result.success) {
    throw new Error(result.message || "Request failed");
  }
  return result;
}

/* ---------- reads ---------- */
export const listVehicles = ({ page = 1, pageSize = 10, search = "" } = {}) =>
  callApi("listVehicles", { page, pageSize, search });

export const getVehicle = (vehicleNumber) =>
  callApi("getVehicle", { vehicleNumber });

/* ---------- writes ---------- */
export const addVehicle = (data, documents = []) =>
  callApi("addVehicle", { data, documents });

export const updateVehicle = (data, documents = []) =>
  callApi("updateVehicle", { data, documents });

export const deleteVehicle = (vehicleNumber) =>
  callApi("deleteVehicle", { vehicleNumber });

export const deleteDocument = (vehicleNumber, documentType) =>
  callApi("deleteDocument", { vehicleNumber, documentType });

/* ---------- file helper (used in Step 5) ---------- */
// Returns the base64 text of a File, without the "data:...;base64," prefix
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(new Error("Could not read the file"));
    reader.readAsDataURL(file);
  });
}

export const loadAll = (force = false) => callApi("loadAll", { force });

export const sendReminders = () => callApi("sendReminders");