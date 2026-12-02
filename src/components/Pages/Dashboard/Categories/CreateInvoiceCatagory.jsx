import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiPlus } from "react-icons/fi";
import PageHeader from "../../../Shared/PageHeader";
import { apiFetch } from "../../../../services/api";

const CreateInvoiceCategory = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const name = form.name.value.trim();
    const description = form.description.value.trim();
    if (!name) return toast.error("Please enter a category name.");

    setLoading(true);
    try {
      const result = await apiFetch("/category/create", {
        method: "POST",
        body: JSON.stringify({ name, description }),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate("/categories");
      } else {
        toast.error(result.error || "Failed to create category");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Create Test Category"
        subtitle="Add a new top-level diagnostic department"
        backTo="/categories"
        backLabel="Back to Test Catalog"
      />

      <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-5">
        <div>
          <label htmlFor="name" className="hms-label">
            Department Name *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder="e.g., Microbiology & Immunology"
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
            placeholder="Brief overview of tests in this department"
            className="hms-input"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/categories")}
            className="hms-btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} className="hms-btn-primary">
            <FiPlus className="w-4 h-4" />
            {loading ? "Creating..." : "Create Category"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateInvoiceCategory;
