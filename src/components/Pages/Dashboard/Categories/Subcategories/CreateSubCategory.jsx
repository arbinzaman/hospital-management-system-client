import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiPlus } from "react-icons/fi";
import PageHeader from "../../../../Shared/PageHeader";
import { apiFetch } from "../../../../../services/api";

const CreateSubCategory = () => {
  const [loading, setLoading] = useState(false);
  const { categoryId } = useParams();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const payload = {
      name: form.name.value.trim(),
      nature: form.nature.value.trim(),
      type: form.type.value,
      charge: Number(form.charge.value),
      pcRate: Number(form.pcRate.value || 0),
      roomNo: form.roomNo.value.trim() || "Lab-101",
      description: form.description.value.trim(),
      mainCategory: categoryId,
    };

    if (!payload.name || !payload.nature || !payload.type || !payload.charge) {
      return toast.error("Please fill in all required fields.");
    }

    setLoading(true);
    try {
      const result = await apiFetch("/sub_category/create", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate(`/category/${categoryId}`);
      } else {
        toast.error(result.error || "Failed to create test");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Add Diagnostic Test"
        subtitle="Create a billable test sub-category under this department"
        backTo={`/category/${categoryId}`}
        backLabel="Back to Category"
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
              placeholder="e.g., Thyroid Profile (TSH, T3, T4)"
              className="hms-input"
            />
          </div>

          <div>
            <label htmlFor="nature" className="hms-label">
              Specimen / Nature *
            </label>
            <input
              id="nature"
              name="nature"
              type="text"
              required
              placeholder="Blood, Serum, Ultrasound, etc."
              className="hms-input"
            />
          </div>

          <div>
            <label htmlFor="type" className="hms-label">
              Report Format Type *
            </label>
            <select id="type" name="type" required defaultValue="main" className="hms-select">
              <option value="main">Main (Parameter Table)</option>
              <option value="description">Descriptive (Rich Text + Scan)</option>
              <option value="file">File (Upload PDF Report)</option>
            </select>
          </div>

          <div>
            <label htmlFor="charge" className="hms-label">
              Charge (৳) *
            </label>
            <input
              id="charge"
              name="charge"
              type="number"
              min="0"
              required
              placeholder="e.g., 1200"
              className="hms-input"
            />
          </div>

          <div>
            <label htmlFor="pcRate" className="hms-label">
              PC Commission Rate (%)
            </label>
            <input
              id="pcRate"
              name="pcRate"
              type="number"
              min="0"
              max="100"
              defaultValue="15"
              className="hms-input"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="roomNo" className="hms-label">
              Lab / Room Number
            </label>
            <input
              id="roomNo"
              name="roomNo"
              type="text"
              defaultValue="Lab-102"
              className="hms-input"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="description" className="hms-label">
              Description (Optional)
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              className="hms-input"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(`/category/${categoryId}`)}
            className="hms-btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} className="hms-btn-primary">
            <FiPlus className="w-4 h-4" />
            {loading ? "Creating..." : "Create Test"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateSubCategory;
