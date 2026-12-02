import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaSave } from "react-icons/fa";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import { apiFetch } from "../../../../services/api";

const UpdateBed = () => {
  const [loading, setLoading] = useState(true);
  const [bed, setBed] = useState(null);
  const [saving, setSaving] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    apiFetch(`/bed/${id}`).then((data) => {
      if (active) {
        setBed(data?.data || null);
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
    const name = form.name.value.trim();
    const description = form.description.value.trim();
    if (!name) return toast.error("Bed name is required.");

    setSaving(true);
    try {
      const result = await apiFetch(`/bed/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ name, description }),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate(`/bed/details/${id}`);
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
        title="Update Bed"
        subtitle={`Bed Serial #${bed?.serialId}`}
        backTo={`/bed/details/${id}`}
        backLabel="Back to Bed Details"
      />

      <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-5">
        <div>
          <label htmlFor="name" className="hms-label">
            Bed Name *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            defaultValue={bed?.name || ""}
            className="hms-input"
          />
        </div>

        <div>
          <label htmlFor="description" className="hms-label">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            defaultValue={bed?.description || ""}
            className="hms-input"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(`/bed/details/${id}`)}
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

export default UpdateBed;
