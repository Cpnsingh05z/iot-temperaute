import { useState } from "react";
import { createPortal } from "react-dom";
import { getAuthHeaders } from "../utils/authHeaders";

const IMPORT_URL = "http://localhost:5000/api/hahw/import";
const MAX_IMPORT_SIZE = 19 * 1024 * 1024;

export default function HahwImportDialog({ open, onClose, onImported }) {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  const handleClose = () => {
    if (busy) return;
    setFile(null);
    setMessage("");
    setError("");
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!file) {
      setError("Choose a JSON file to import.");
      return;
    }
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Your admin session is missing. Sign in again, then retry the import.");
      return;
    }
    if (file.size > MAX_IMPORT_SIZE) {
      setError("The JSON file is too large. Choose a file smaller than 19 MB.");
      return;
    }

    setBusy(true);
    try {
      let payload;
      try {
        payload = JSON.parse(await file.text());
      } catch {
        throw new Error("The selected file is not valid JSON.");
      }
      if (!payload || typeof payload !== "object" || Array.isArray(payload) || !Array.isArray(payload.temperature_arr) || payload.temperature_arr.length === 0) {
        throw new Error("The JSON must contain a non-empty temperature_arr array.");
      }

      const response = await fetch(IMPORT_URL, {
        method: "POST",
        headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        if (response.status === 401) throw new Error("Your admin session expired. Sign in again, then retry the import.");
        if (response.status === 403) throw new Error("Only an admin account can import HAHW data.");
        throw new Error(result.message || "Import failed.");
      }

      setMessage(`Imported ${result.axleCount} axles successfully.`);
      setFile(null);
      onImported?.();
    } catch (requestError) {
      setError(requestError.message || "Unable to import this file.");
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[110] grid place-items-center overflow-y-auto bg-slate-950/55 p-3 backdrop-blur-sm sm:p-5" role="dialog" aria-modal="true" aria-labelledby="hahw-import-title">
      <div className="my-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">Admin tools</p>
            <h2 id="hahw-import-title" className="mt-1 text-xl font-bold text-slate-900">Import HAHW JSON</h2>
            <p className="mt-1 text-sm text-slate-500">Choose a prepared import JSON file. Your admin session is used automatically.</p>
          </div>
          <button type="button" onClick={handleClose} disabled={busy} className="rounded-lg px-2 py-1 text-xl leading-none text-slate-400 hover:bg-slate-100 disabled:opacity-50" aria-label="Close">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label htmlFor="hahw-import-file" className="block rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:p-5">
            <span className="block text-sm font-semibold text-slate-800">Select JSON file</span>
            <span className="mt-1 block text-xs text-slate-500">Must include a non-empty <code className="rounded bg-white px-1 py-0.5">temperature_arr</code> array.</span>
            <input id="hahw-import-file" type="file" accept=".json,application/json" onChange={(event) => { setFile(event.target.files?.[0] || null); setError(""); setMessage(""); }} className="mt-3 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-200" />
          </label>
          {file && <p className="truncate text-xs text-slate-500">Selected: {file.name}</p>}
          {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{error}</p>}
          {message && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700">{message}</p>}
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={handleClose} disabled={busy} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Close</button>
            <button type="submit" disabled={busy || !file} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300">{busy ? "Importing..." : "Import data"}</button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
