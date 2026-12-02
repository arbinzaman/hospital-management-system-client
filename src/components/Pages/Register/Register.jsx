import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiUserPlus } from "react-icons/fi";
import PageHeader from "../../Shared/PageHeader";
import { apiFetch } from "../../../services/api";

const Register = () => {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordChecks, setPasswordChecks] = useState({
    length: false,
    upper: false,
    lower: false,
    digit: false,
    char: false,
  });
  const [touchedPassword, setTouchedPassword] = useState(false);
  const navigate = useNavigate();

  const handlePasswordChange = (event) => {
    const val = event.target.value;
    setTouchedPassword(true);
    setPasswordChecks({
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
    const firstName = form.firstName.value.trim();
    const lastName = form.lastName.value.trim();
    const email = form.email.value.trim();
    const phone = form.phone.value.trim();
    const role = form.role.value;
    const specialty = form.specialty.value.trim();
    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;

    if (!firstName || !lastName || !email || !phone || !role) {
      setError("Please fill in all required fields.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    const allPassed = Object.values(passwordChecks).every(Boolean);
    if (!allPassed) {
      setError("Please use a strong password meeting all security requirements.");
      return;
    }

    setLoading(true);
    try {
      const result = await apiFetch("/user/signup", {
        method: "POST",
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          role,
          specialty,
          password,
        }),
      });
      if (result?.status === "success") {
        toast.success(result.message);
        navigate("/alluser");
      } else {
        setError(result?.error || "Registration failed.");
      }
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title="Register Staff Member"
        subtitle="Create a role-scoped user account for doctors, receptionists, lab technologists, or accountants"
        backTo="/alluser"
        backLabel="Back to Staff"
      />

      <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="firstName" className="hms-label">
              First Name *
            </label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              required
              placeholder="e.g., Dr. Imran"
              className="hms-input"
            />
          </div>
          <div>
            <label htmlFor="lastName" className="hms-label">
              Last Name *
            </label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              required
              placeholder="e.g., Mahmud"
              className="hms-input"
            />
          </div>
          <div>
            <label htmlFor="email" className="hms-label">
              Email Address *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="staff@uniechhms.demo"
              className="hms-input"
            />
          </div>
          <div>
            <label htmlFor="phone" className="hms-label">
              Phone Number *
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              placeholder="+880 17XX-XXXXXX"
              className="hms-input"
            />
          </div>
          <div>
            <label htmlFor="role" className="hms-label">
              System Role *
            </label>
            <select id="role" name="role" required defaultValue="" className="hms-select">
              <option value="" disabled>
                Choose Role
              </option>
              <option value="admin">Admin</option>
              <option value="doctor">Doctor</option>
              <option value="receptionist">Receptionist</option>
              <option value="labaratorist">Laboratorist</option>
              <option value="accountant">Accountant</option>
            </select>
          </div>
          <div>
            <label htmlFor="specialty" className="hms-label">
              Department / Specialty (Optional)
            </label>
            <input
              id="specialty"
              name="specialty"
              type="text"
              placeholder="e.g., Cardiology (FCPS)"
              className="hms-input"
            />
          </div>
          <div>
            <label htmlFor="password" className="hms-label">
              Password *
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              onChange={handlePasswordChange}
              placeholder="Min 8 chars, mixed case, number & symbol"
              className="hms-input"
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="hms-label">
              Confirm Password *
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              placeholder="Re-enter password"
              className="hms-input"
            />
          </div>
        </div>

        {touchedPassword && (
          <div className="flex flex-wrap gap-2 text-[11px]">
            {[
              { ok: passwordChecks.length, label: "8+ chars" },
              { ok: passwordChecks.upper, label: "Uppercase" },
              { ok: passwordChecks.lower, label: "Lowercase" },
              { ok: passwordChecks.digit, label: "Number" },
              { ok: passwordChecks.char, label: "Symbol" },
            ].map((rule) => (
              <span
                key={rule.label}
                className={`px-2.5 py-0.5 rounded-full font-semibold ${
                  rule.ok
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {rule.ok ? "✓" : "•"} {rule.label}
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
            onClick={() => navigate("/alluser")}
            className="hms-btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} className="hms-btn-primary">
            <FiUserPlus className="w-4 h-4" />
            {loading ? "Registering..." : "Create Staff Account"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Register;
