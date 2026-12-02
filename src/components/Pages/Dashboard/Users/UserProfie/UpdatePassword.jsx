import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaKey } from "react-icons/fa";
import PageHeader from "../../../../Shared/PageHeader";
import { apiFetch } from "../../../../../services/api";

const UpdatePassword = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checks, setChecks] = useState({
    length: false,
    upper: false,
    lower: false,
    digit: false,
    char: false,
  });
  const [touched, setTouched] = useState(false);
  const navigate = useNavigate();

  const handleNewPasswordChange = (event) => {
    const val = event.target.value;
    setTouched(true);
    setChecks({
      length: /^.{8,}$/.test(val),
      upper: /[A-Z]/.test(val),
      lower: /[a-z]/.test(val),
      digit: /\d/.test(val),
      char: /[ `!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~]/.test(val),
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const form = event.target;
    const password = form.password.value;
    const newPassword = form.newPassword.value;
    const confirmNewPassword = form.confirmNewPassword.value;

    if (!password || !newPassword) {
      setError("Please fill in all password fields.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    if (!Object.values(checks).every(Boolean)) {
      setError("New password does not meet strength requirements.");
      return;
    }

    setLoading(true);
    try {
      const result = await apiFetch("/user/update-password", {
        method: "POST",
        body: JSON.stringify({ password, newPassword }),
      });
      if (result.status === "success") {
        toast.success(result.message);
        form.reset();
        navigate("/user/profile");
      } else {
        setError(result.error || "Failed to update password.");
      }
    } catch (err) {
      setError(err.message || "Request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <PageHeader
        title="Update Password"
        subtitle="Keep your UNIECH HMS account secure"
        backTo="/user/profile"
        backLabel="Back to Profile"
      />

      <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-5">
        <div>
          <label htmlFor="password" className="hms-label">
            Current Password *
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            placeholder="Demo default: Demo@1234 or A@@a1234"
            className="hms-input"
          />
        </div>

        <div>
          <label htmlFor="newPassword" className="hms-label">
            New Password *
          </label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            required
            onChange={handleNewPasswordChange}
            className="hms-input"
          />
        </div>

        <div>
          <label htmlFor="confirmNewPassword" className="hms-label">
            Confirm New Password *
          </label>
          <input
            id="confirmNewPassword"
            name="confirmNewPassword"
            type="password"
            required
            className="hms-input"
          />
        </div>

        {touched && (
          <div className="flex flex-wrap gap-2 text-[11px]">
            {[
              { ok: checks.length, label: "8+ chars" },
              { ok: checks.upper, label: "Uppercase" },
              { ok: checks.lower, label: "Lowercase" },
              { ok: checks.digit, label: "Number" },
              { ok: checks.char, label: "Symbol" },
            ].map((r) => (
              <span
                key={r.label}
                className={`px-2.5 py-0.5 rounded-full font-semibold ${
                  r.ok ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                }`}
              >
                {r.ok ? "✓" : "•"} {r.label}
              </span>
            ))}
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/user/profile")}
            className="hms-btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} className="hms-btn-primary">
            <FaKey className="w-3.5 h-3.5" />
            {loading ? "Updating..." : "Update Password"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdatePassword;
