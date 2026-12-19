import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { getAuthHeaders } from "../utils/authHeaders";
import { API_BASE_URL } from "../utils/apiBase";

const AUTH_URL = `${API_BASE_URL}/api/auth`;

export default function AccountTools({ user }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  const changePassword = async (event) => {
    event.preventDefault(); setNotice(""); setBusy(true);
    try {
      const response = await fetch(`${AUTH_URL}/change-password`, {
        method: "POST", headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to change password");
      setCurrentPassword(""); setNewPassword(""); setNotice("Password changed successfully.");
    } catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  };

  const createUser = async (event) => {
    event.preventDefault(); setNotice(""); setBusy(true);
    try {
      const response = await fetch(`${AUTH_URL}/users`, {
        method: "POST", headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ name, email, password: temporaryPassword }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to create user");
      setName(""); setEmail(""); setTemporaryPassword(""); setNotice(data.message);
    } catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  };

  const field = "w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500";
  return <>
    <button onClick={() => { setOpen(true); setNotice(""); }} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300">Account</button>
    {open && createPortal(
      <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-labelledby="account-title">
        <div className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 id="account-title" className="text-xl font-bold text-slate-900">Account settings</h2>
              <p className="mt-1 text-sm text-slate-500">{user?.email}</p>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-lg px-2 py-1 text-xl leading-none text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close">&times;</button>
          </div>
          <p className="mb-4 text-sm text-slate-500">Change your password whenever you’re ready.</p>
          <form onSubmit={changePassword} className="space-y-3">
            <input className={field} type="password" placeholder="Current password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required />
            <input className={field} type="password" placeholder="New password (at least 8 characters)" minLength={8} value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
            <button disabled={busy} className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Change password</button>
          </form>
          {user?.role === "admin" && <form onSubmit={createUser} className="mt-6 space-y-3 border-t border-slate-100 pt-5">
            <h3 className="font-semibold text-slate-900">Create user</h3>
            <input className={field} placeholder="Full name" value={name} onChange={e => setName(e.target.value)} required />
            <input className={field} type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} required />
            <input className={field} type="password" placeholder="Temporary password (at least 8 characters)" minLength={8} value={temporaryPassword} onChange={e => setTemporaryPassword(e.target.value)} required />
            <button disabled={busy} className="w-full rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 disabled:opacity-50">Create operator account</button>
          </form>}
          {notice && <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700" role="status">{notice}</p>}
        </div>
      </div>,
      document.body
    )}
  </>;
}
