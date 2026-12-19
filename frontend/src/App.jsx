import axios from "axios";
import { useState, useEffect } from "react";
import DevicePage from "./DevicePage";
import railwayLoginImg from "./assets/railway-login.jpg";
import { API_BASE_URL } from "./utils/apiBase";

const hasStoredSession = () => {
  try {
    return Boolean(localStorage.getItem("token"));
  } catch {
    return false;
  }
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(hasStoredSession);
  const [portal] = useState(() =>
    typeof window !== "undefined" &&
    window.location.pathname.replace(/\/+$/, "") === "/admin"
      ? "admin"
      : "user"
  );
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [backendReady, setBackendReady] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  // Sync logout/login across browser tabs; never auto-logout while session token exists
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === "token") {
        setIsLoggedIn(Boolean(event.newValue));
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Wake Render's free backend while the user is on the login screen.
  useEffect(() => {
    let active = true;
    let retryTimer;

    const checkBackend = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/test`, {
          timeout: 90000,
        });
        if (!response.data?.success) throw new Error("Backend is not ready");
        if (active) setBackendReady(true);
      } catch {
        if (active) {
          setBackendReady(false);
          retryTimer = window.setTimeout(checkBackend, 3000);
        }
      }
    };

    checkBackend();
    return () => {
      active = false;
      window.clearTimeout(retryTimer);
    };
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prevForm) => ({
      ...prevForm,
      [name]: value,
    }));
  };

  // Sign in
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_BASE_URL}/api/auth/login`,
        { email: form.email.trim(), password: form.password }
      );

      if (response.data.user.role !== portal) {
        throw new Error(`This account is not registered for the ${portal === "admin" ? "Admin" : "User"} Portal.`);
      }

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      setIsLoggedIn(true);
      setMessage("");
    } catch (error) {
      console.error(
        "Authentication Error:",
        error.response?.data || error.message
      );

      setMessage(
        error.response?.data?.message || error.message || "Unable to connect to server"
      );
    } finally {
      setLoading(false);
    }
  };

  // Explicit Logout
  const handleLogout = () => {
    const logoutPath = portal === "admin" ? "/admin" : "/";
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setIsLoggedIn(false);

    setForm({
      email: "",
      password: "",
    });

    setMessage("");
    if (typeof window !== "undefined" && window.location.pathname !== logoutPath) {
      window.history.replaceState(null, "", logoutPath);
    }
  };

  // Dashboard
  if (isLoggedIn) {
    return <DevicePage onLogout={handleLogout} />;
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[radial-gradient(ellipse_at_top_left,_#eef2ff_0%,_#f8fafc_42%,_#f1f5f9_100%)] p-3 sm:p-6 lg:h-dvh lg:min-h-0 lg:overflow-hidden lg:p-0">
      <div className="grid min-h-[640px] w-full max-w-3xl overflow-hidden rounded-[28px] border border-white bg-white shadow-[0_28px_80px_-28px_rgba(15,23,42,0.28)] lg:h-full lg:min-h-0 lg:max-w-6xl lg:grid-cols-2">
        {/* Left Form Section */}
        <div className="relative flex min-h-0 flex-col justify-between overflow-hidden bg-[linear-gradient(145deg,#ffffff_0%,#fbfcff_55%,#eef2ff_100%)] px-5 py-6 sm:px-10 sm:py-8 lg:px-12 lg:py-5">
          {/* Brand Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-700 text-base font-extrabold text-white shadow-lg shadow-indigo-600/30 ring-4 ring-indigo-50">
                H
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  HAHW<span className="text-indigo-600">.</span>
                </h1>
                <p className="text-[11px] font-medium text-slate-400">
                  Railway IoT Monitoring
                </p>
              </div>
            </div>

            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${backendReady ? "border-emerald-200/70 bg-emerald-50 text-emerald-700" : "border-amber-200/70 bg-amber-50 text-amber-700"}`}>
              <span className={`h-1.5 w-1.5 animate-pulse rounded-full ${backendReady ? "bg-emerald-500" : "bg-amber-500"}`} />
              {backendReady ? "System Online" : "Connecting to server..."}
            </span>
          </div>

          {/* Auth Card Body */}
          <div className="my-7 mx-auto w-full max-w-md lg:my-3">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-700">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" /> Secure access
            </div>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Welcome back<span className="text-indigo-600">.</span>
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Sign in to securely access railway monitoring.
            </p>

            <div className="mt-6 flex items-center rounded-2xl border border-indigo-100 bg-white/80 px-3.5 py-3 shadow-sm shadow-indigo-950/5">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-800">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-indigo-700 shadow-sm">{portal === "admin" ? "A" : "U"}</span>
                {portal === "admin" ? "Admin Portal" : "User Portal"}
              </span>
            </div>

            {/* Status / Error Message */}
            {message && (
              <div
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
              >
                {message}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 shadow-sm shadow-slate-900/[0.02] outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-16 text-sm text-slate-900 shadow-sm shadow-slate-900/[0.02] outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-1 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition duration-200 hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700 hover:shadow-xl disabled:translate-y-0 disabled:cursor-not-allowed disabled:from-indigo-300 disabled:to-violet-300"
              >
                {loading ? "Signing in..." : `Sign in to ${portal === "admin" ? "Admin" : "User"} Portal`}
              </button>
            </form>

          </div>

          {/* Footer */}
          <div className="border-t border-indigo-100/80 pt-4 text-xs text-slate-500">
            <span className="font-bold tracking-wide text-slate-700">Carril Solutions Pvt. Ltd.</span>
          </div>
        </div>

        {/* Right Railway Hero Section */}
        <div className="relative hidden min-h-[640px] bg-slate-950 lg:min-h-0 lg:block">
          <img
            src={railwayLoginImg}
            alt="Modern passenger train on railway tracks"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/20" />

          {/* Top Floating Badge */}
          <div className="absolute top-8 left-8 right-8 flex items-center justify-between">
            <span className="rounded-full border border-white/15 bg-slate-950/55 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              Northern Railway &bull; Moradabad Division
            </span>
          </div>

          {/* Bottom Content */}
          <div className="absolute bottom-9 left-8 right-8 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-indigo-300">
              HAHW Detection Platform
            </p>

            <h2 className="mt-2.5 text-3xl font-bold leading-snug tracking-tight">
              Smarter Monitoring.
              <br />
              Safer Railways.
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-200">
              Real-time trackside thermal telemetry for axle boxes, brake discs,
              and wheels across Passenger, LHB, Loco, and Goods rolling stock.
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 backdrop-blur-md">
                <p className="text-[11px] text-indigo-200">Stations</p>
                <p className="mt-0.5 text-sm font-bold">KNT &amp; AMRO</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 backdrop-blur-md">
                <p className="text-[11px] text-indigo-200">Detection</p>
                <p className="mt-0.5 text-sm font-bold">Hot &amp; Warm</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 backdrop-blur-md">
                <p className="text-[11px] text-indigo-200">Telemetry</p>
                <p className="mt-0.5 text-sm font-bold">24/7 Live IST</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
