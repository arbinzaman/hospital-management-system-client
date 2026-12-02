import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaSave } from "react-icons/fa";
import Spinner from "../../../../Shared/Spinner";
import PageHeader from "../../../../Shared/PageHeader";
import { apiFetch } from "../../../../../services/api";

const UpdateSubCat = () => {
  const [loading, setLoading] = useState(true);
  const [subCat, setSubCat] = useState(null);
  const [saving, setSaving] = useState(false);

  const { categoryId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    apiFetch(`/sub_category/${categoryId}`).then((data) => {
      if (active) {
        setSubCat(data?.data || null);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [categoryId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const payload = {
      name: form.name.value.trim(),
      charge: Number(form.charge.value),
      pcRate: Number(form.pcRate.value),
      nature: form.nature.value.trim(),
      description: form.description.value.trim(),
    };
    if (!payload.name) return toast.error("Name is required.");

    setSaving(true);
    try {
      const result = await apiFetch(`/sub_category/${categoryId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate(`/subCategory/${categoryId}`);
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
        title="Update Diagnostic Test"
        backTo={`/subCategory/${categoryId}`}
        backLabel="Back to Test Details"
      />

      <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="name" className="hms-label">
              Test Name *
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              defaultValue={subCat?.name || ""}
              className="hms-input"
            />
          </div>

          <div>
            <label htmlFor="charge" className="hms-label">
              Charge (৳) *
            </label>
            <input
              id="charge"
              name="charge"
              type="number"
              required
              defaultValue={subCat?.charge ?? 0}
              className="hms-input"
            />
          </div>

          <div>
            <label htmlFor="pcRate" className="hms-label">
              PC Rate (%)
            </label>
            <input
              id="pcRate"
              name="pcRate"
              type="number"
              defaultValue={subCat?.pcRate ?? 0}
              className="hms-input"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="nature" className="hms-label">
              Specimen / Nature
            </label>
            <input
              id="nature"
              name="nature"
              type="text"
              defaultValue={subCat?.nature || ""}
              className="hms-input"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="description" className="hms-label">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              defaultValue={subCat?.description || ""}
              className="hms-input"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(`/subCategory/${categoryId}`)}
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

export default UpdateSubCat;
