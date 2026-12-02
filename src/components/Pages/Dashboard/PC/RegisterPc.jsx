import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiPlus } from "react-icons/fi";
import PageHeader from "../../../Shared/PageHeader";
import { apiFetch } from "../../../../services/api";

const RegisterPc = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const payload = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      location: form.location.value.trim(),
      organization: form.organization.value.trim(),
    };
    if (!payload.name || !payload.phone || !payload.location) {
      return toast.error("Name, phone, and location are required.");
    }

    setLoading(true);
    try {
      const result = await apiFetch("/pc/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate("/pc");
      } else {
        toast.error(result.error || "Registration failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Register Referral Partner (PC)"
        subtitle="Add a partner clinic, physician, or referral agent"
        backTo="/pc"
        backLabel="Back to Referral Partners"
      />

      <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="name" className="hms-label">
              Partner Name *
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              placeholder="e.g., Dhanmondi Health Chamber"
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
            <label htmlFor="location" className="hms-label">
              Location *
            </label>
            <input
              id="location"
              name="location"
              type="text"
              required
              placeholder="Area, City"
              className="hms-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="organization" className="hms-label">
              Organization / Clinic (Optional)
            </label>
            <input
              id="organization"
              name="organization"
              type="text"
              placeholder="Medical Network / Clinic Name"
              className="hms-input"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/pc")}
            className="hms-btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} className="hms-btn-primary">
            <FiPlus className="w-4 h-4" />
            {loading ? "Registering..." : "Register Partner"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RegisterPc;
