import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaSave } from "react-icons/fa";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import { apiFetch } from "../../../../services/api";

const UpdatePc = () => {
  const [loading, setLoading] = useState(true);
  const [pc, setPc] = useState(null);
  const [saving, setSaving] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    apiFetch(`/pc/${id}`).then((data) => {
      if (active) {
        setPc(data?.data || null);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [id]);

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

    setSaving(true);
    try {
      const result = await apiFetch(`/pc/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate(`/pc/details/${id}`);
      } else {
        toast.error(result.error || "Update failed");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Update Partner Information"
        backTo={`/pc/details/${id}`}
        backLabel="Back to Partner Details"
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
              defaultValue={pc?.name || ""}
              className="hms-input"
            />
          </div>
          <div>
            <label htmlFor="phone" className="hms-label">
              Phone *
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              defaultValue={pc?.phone || ""}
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
              defaultValue={pc?.location || ""}
              className="hms-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="organization" className="hms-label">
              Organization
            </label>
            <input
              id="organization"
              name="organization"
              type="text"
              defaultValue={pc?.organization || ""}
              className="hms-input"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(`/pc/details/${id}`)}
            className="hms-btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={saving} className="hms-btn-primary">
            <FaSave className="w-4 h-4" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdatePc;
