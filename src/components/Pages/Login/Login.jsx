import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaHeartbeat,
  FaQrcode,
  FaUserMd,
  FaShieldAlt,
  FaFileInvoiceDollar,
  FaFlask,
} from "react-icons/fa";
import { FiArrowRight, FiLock, FiMail } from "react-icons/fi";
import { useAuth } from "../../../context/AuthContext";

const Login = () => {
  const { login, switchDemoRole, demoAccounts, isDemoMode, isAuthenticated } = useAuth();
  const [email, setEmail] = useState(isDemoMode ? "admin@uniechhms.demo" : "");
  const [password, setPassword] = useState(isDemoMode ? "A@@a1234" : "");
  const [loading, setLoading] = useState(false);
  const [quickLoadingEmail, setQuickLoadingEmail] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from === "/user/login" ? "/" : from, { replace: true });
    }
  }, [isAuthenticated, from, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password.");
      return;
    }
    setLoading(true);
    try {
      const result = await login({ email: email.trim(), password });
      if (result?.status === "fail") {
        setError(result.error || "Invalid login credentials.");
      } else {
        toast.success(result?.message || "Login successful!");
        navigate(from === "/user/login" ? "/" : from, { replace: true });
      }
    } catch (err) {
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (accountEmail) => {
    setError("");
    setQuickLoadingEmail(accountEmail);
    try {
      const result = await switchDemoRole(accountEmail);
      if (result?.status === "success") {
        toast.success(`Signed in as ${result.data.user.firstName} (${result.data.user.role})`);
        navigate("/", { replace: true });
      } else {
        setError(result?.error || "Quick demo login failed.");
      }
    } finally {
      setQuickLoadingEmail("");
    }
  };

  const highlights = [
    { icon: <FaQrcode />, title: "QR Patient & Invoice Portals", desc: "Instant mobile scan verification for records & receipts" },
    { icon: <FaFlask />, title: "Diagnostic Lab Suite", desc: "Structured parameters, rich-text radiology & PDF reports" },
    { icon: <FaFileInvoiceDollar />, title: "Smart Billing & PC Commissions", desc: "Auto-calculated VAT, dues, referral payouts & CSV exports" },
    { icon: <FaShieldAlt />, title: "6-Role Clinical RBAC", desc: "Tailored views for Admin, Doctor, Lab, Desk & Accounts" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-tahiti-darkGreen via-[#142c24] to-slate-900 flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl bg-white border border-white/10">
        {/* Left Hero Showcase Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-tahiti-darkGreen via-[#17352b] to-slate-900 text-white p-7 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-teal-400/10 blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg">
                <FaHeartbeat className="w-5 h-5 text-tahiti-darkGreen" />
              </div>
              <div>
                <span className="text-xl font-extrabold text-emerald-400">UNIECH</span>{" "}
                <span className="text-xl font-extrabold text-white">HMS</span>
              </div>
            </div>

            {isDemoMode && (
              <div className="mt-5 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Interactive Portfolio Demo Mode
              </div>
            )}

            <h1 className="mt-5 text-2xl sm:text-3xl font-extrabold leading-tight">
              Complete Hospital & Diagnostic Operations Platform
            </h1>
            <p className="mt-3 text-sm text-emerald-100/80 leading-relaxed">
              Manage patients, clinical appointments, digital prescriptions, lab reports,
              wards, billing, expenses, and referral partners from one unified workspace.
            </p>

            <div className="mt-7 space-y-3.5 hidden sm:block">
              {highlights.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-400/15 text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-emerald-100/70">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-8 pt-5 border-t border-white/10 text-xs text-emerald-200/70">
            All changes save locally in your browser. Reset demo data anytime from the top bar.
          </div>
        </div>

        {/* Right Login + 1-Click Role Cards */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-white">
          <div className="max-w-lg w-full mx-auto">
            <div className="mb-6">
              <h2 className="text-2xl font-extrabold text-slate-900">
                Sign in to your account
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Enter your credentials or launch instantly with a demo role below.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="hms-label">
                  Email Address
                </label>
                <div className="relative">
                  <FiMail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    name="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                    placeholder="admin@uniechhms.demo"
                    className="hms-input pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="hms-label">
                  Password
                </label>
                <div className="relative">
                  <FiLock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    name="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    placeholder="Enter password"
                    className="hms-input pl-10"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="hms-btn-primary w-full py-3 text-sm"
              >
                {loading ? (
                  <span>Signing in...</span>
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <FiArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {isDemoMode && (
              <div className="mt-7 pt-6 border-t border-slate-100">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    One-Click Demo Role Access
                  </p>
                  <span className="text-[11px] text-emerald-600 font-semibold">
                    No password needed
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {demoAccounts.map((acc) => {
                    const isBusy = quickLoadingEmail === acc.email;
                    return (
                      <button
                        key={acc._id}
                        type="button"
                        disabled={Boolean(quickLoadingEmail)}
                        onClick={() => handleQuickDemo(acc.email)}
                        className="group text-left p-3 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 transition flex items-start gap-2.5 disabled:opacity-60"
                      >
                        <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-emerald-500 group-hover:text-white text-slate-600 flex items-center justify-center shrink-0 transition">
                          <FaUserMd className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {acc.label}
                            </p>
                            <span className="text-[10px] font-semibold text-emerald-600">
                              {isBusy ? "..." : "Enter →"}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {acc.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
