import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiPlus } from "react-icons/fi";
import PageHeader from "../../../../Shared/PageHeader";
import { apiFetch } from "../../../../../services/api";

const CreateBedCategory = () => {
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const name = form.name.value.trim();
    const charge = Number(form.charge.value);
    const description = form.description.value.trim();
    if (!name || !charge) return toast.error("Category name and daily charge are required.");

    setCreating(true);
    try {
      const result = await apiFetch("/bed/category/create", {
        method: "POST",
        body: JSON.stringify({ name, charge, description }),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate("/beds/category");
      } else {
        toast.error(result.error || "Creation failed");
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Create Bed Category"
        backTo="/beds/category"
        backLabel="Back to Bed Categories"
      />

      <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-5">
        <div>
          <label htmlFor="name" className="hms-label">
            Category Name *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder="e.g., VIP Suite"
            className="hms-input"
          />
        </div>

        <div>
          <label htmlFor="charge" className="hms-label">
            Daily Charge (৳) *
          </label>
          <input
            id="charge"
            name="charge"
            type="number"
            min="0"
            required
            placeholder="e.g., 5500"
            className="hms-input"
          />
        </div>

        <div>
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

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/beds/category")}
            className="hms-btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={creating} className="hms-btn-primary">
            <FiPlus className="w-4 h-4" />
            {creating ? "Creating..." : "Create Category"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBedCategory;
