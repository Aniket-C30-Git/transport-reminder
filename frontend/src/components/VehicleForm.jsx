import { useState } from "react";
import { addVehicle, updateVehicle, deleteDocument, fileToBase64 } from "../api";
import { DOC_TYPES, EXPIRY_DOC_TYPES, MAX_FILE_MB, ALLOWED_FILE_TYPES } from "../constants";
import { compressImage } from "../utils";

const emptyDoc = () => ({
  documentNumber: "", expiryDate: "", file: null, fileName: "", fileUrl: "",
});

function initForm(v) {
  return {
    vehicleNumber:     v?.vehicleNumber || "",
    ownerName:         v?.ownerName || "",
    mobile:            v?.mobile || "",
    email:             v?.email || "",
    bankAccountName:   v?.bankAccountName || "",
    bankAccountNumber: v?.bankAccountNumber || "",
    bankName:          v?.bankName || "",
    ifsc:              v?.ifsc || "",
  };
}

function initDocs(v) {
  const next = Object.fromEntries(DOC_TYPES.map((t) => [t, emptyDoc()]));
  (v?.documents || []).forEach((d) => {
    if (next[d.documentType]) {
      next[d.documentType] = {
        documentNumber: d.documentNumber,
        expiryDate: d.expiryDate,
        file: null,
        fileName: d.fileName,
        fileUrl: d.fileUrl,
      };
    }
  });
  return next;
}

// vehicle = existing vehicle object (Edit) or undefined (Add)
export default function VehicleForm({ vehicle, onSaved, onChanged, onCancel }) {
  const isEdit = Boolean(vehicle);

  const [form, setForm] = useState(() => initForm(vehicle));
  const [docs, setDocs] = useState(() => initDocs(vehicle));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const setField = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const setDocField = (type, key, value) =>
    setDocs((d) => ({ ...d, [type]: { ...d[type], [key]: value } }));

  async function onFileChange(type, e) {
    const input = e.target;
    const picked = input.files[0];
    if (!picked) { setDocField(type, "file", null); return; }

    if (!ALLOWED_FILE_TYPES.includes(picked.type)) {
      setError(type + ": only PDF, JPG or PNG files are allowed");
      input.value = "";
      return;
    }

    const file = await compressImage(picked);   // photos get smaller, PDFs stay as they are

    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setError(type + ": file is larger than " + MAX_FILE_MB + " MB");
      input.value = "";
      return;
    }
    setError("");
    setDocField(type, "file", file);
  }

  async function removeDoc(type) {
    if (!window.confirm("Delete " + type + " for " + vehicle.vehicleNumber + "?")) return;
    setError("");
    try {
      await deleteDocument(vehicle.vehicleNumber, type);
      setDocs((d) => ({ ...d, [type]: emptyDoc() }));
      onChanged();
    } catch (e) {
      setError(e.message);
    }
  }

  function validate() {
    if (!form.vehicleNumber.trim()) return "Vehicle number is required";
    if (!form.ownerName.trim()) return "Owner name is required";
    if (!form.mobile.trim()) return "Mobile number is required";

    for (const type of DOC_TYPES) {
      const d = docs[type];
      const used = d.documentNumber.trim() || d.expiryDate || d.file || d.fileName;
      if (used && EXPIRY_DOC_TYPES.includes(type) && !d.expiryDate) {
        return type + ": expiry date is required";
      }
    }
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const problem = validate();
    if (problem) { setError(problem); return; }

    setSaving(true);
    try {
      const documents = [];

      for (const type of DOC_TYPES) {
        const d = docs[type];
        if (!d.documentNumber.trim() && !d.expiryDate && !d.file) continue;

        const item = {
          documentType: type,
          documentNumber: d.documentNumber.trim(),
          expiryDate: EXPIRY_DOC_TYPES.includes(type) ? d.expiryDate : "",
        };

        if (d.file) {
          item.fileName = d.file.name;
          item.mimeType = d.file.type;
          item.base64 = await fileToBase64(d.file);
        }
        documents.push(item);
      }

      const result = isEdit
        ? await updateVehicle(form, documents)
        : await addVehicle(form, documents);

      onSaved(result.message);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h4>Vehicle and Owner</h4>
      <div className="form-grid">
        <label>Vehicle Number *
          <input value={form.vehicleNumber} onChange={setField("vehicleNumber")}
                 disabled={isEdit} placeholder="MH12AB1234" />
        </label>
        <label>Owner Name *
          <input value={form.ownerName} onChange={setField("ownerName")} />
        </label>
        <label>Mobile Number *
          <input value={form.mobile} onChange={setField("mobile")}
                 inputMode="numeric" placeholder="9876543210" />
        </label>
        <label>Email
          <input type="email" value={form.email} onChange={setField("email")} />
        </label>
      </div>

      <h4>Bank Details</h4>
      <div className="form-grid">
        <label>Account Holder Name
          <input value={form.bankAccountName} onChange={setField("bankAccountName")} />
        </label>
        <label>Account Number
          <input value={form.bankAccountNumber} onChange={setField("bankAccountNumber")} inputMode="numeric" />
        </label>
        <label>Bank Name
          <input value={form.bankName} onChange={setField("bankName")} />
        </label>
        <label>IFSC
          <input value={form.ifsc} onChange={setField("ifsc")} />
        </label>
      </div>

      <h4>Documents</h4>
      <p className="muted small">
        Fill only the documents you have. For RC, Insurance, Tax, Passing and PUC the
        expiry date is required. PDF, JPG or PNG, up to {MAX_FILE_MB} MB each.
        Photos are shrunk automatically so saving is faster.
      </p>

      <div className="doc-list">
        {DOC_TYPES.map((type) => {
          const d = docs[type];
          const hasExpiry = EXPIRY_DOC_TYPES.includes(type);
          const saved = d.fileName || d.documentNumber || d.expiryDate;

          return (
            <div className="doc-row" key={type}>
              <div className="doc-name">{type}</div>

              <input
                placeholder="Document number"
                value={d.documentNumber}
                onChange={(e) => setDocField(type, "documentNumber", e.target.value)}
              />

              {hasExpiry ? (
                <input
                  type="date"
                  value={d.expiryDate}
                  onChange={(e) => setDocField(type, "expiryDate", e.target.value)}
                />
              ) : (
                <span className="muted small">No expiry</span>
              )}

              <div className="doc-file">
/*                {d.fileUrl && (
                  <a href={d.fileUrl} target="_blank" rel="noreferrer">{d.fileName}</a>
                )}
                <input type="file" accept=".pdf,.jpg,.jpeg,.png"
                       onChange={(e) => onFileChange(type, e)} />
              </div>

              {isEdit && saved ? (
                <button type="button" className="btn-danger btn-sm" onClick={() => removeDoc(type)}>
                  Remove
                </button>
              ) : <span />}
            </div>
          );
        })}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="form-actions">
        <button type="button" className="btn-light" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" disabled={saving}>
          {saving ? "Saving... please wait" : isEdit ? "Update Vehicle" : "Save Vehicle"}
        </button>
      </div>
    </form>
  );
}