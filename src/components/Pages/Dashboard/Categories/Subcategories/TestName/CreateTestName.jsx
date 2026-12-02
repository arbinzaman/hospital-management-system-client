import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiPlus } from "react-icons/fi";
import PageHeader from "../../../../../Shared/PageHeader";
import { apiFetch } from "../../../../../../services/api";

const CreateTestName = () => {
  const [loading, setLoading] = useState(false);
  const { categoryId } = useParams();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const name = form.name.value.trim();
    const normalValue = form.normalValue.value.trim();
    if (!name) return toast.error("Please enter a parameter name.");

    setLoading(true);
    try {
      const result = await apiFetch("/test_name/create", {
        method: "POST",
        body: JSON.stringify({ name, normalValue, subCategory: categoryId }),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate(`/subCategory/${categoryId}`);
      } else {
        toast.error(result.error || "Failed to add parameter");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Add Lab Parameter"
        backTo={`/subCategory/${categoryId}`}
        backLabel="Back to Sub-Category"
      />

      <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-5">
        <div>
          <label htmlFor="name" className="hms-label">
            Parameter Name *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder="e.g., Serum Ferritin"
            className="hms-input"
          />
        </div>

        <div>
          <label htmlFor="normalValue" className="hms-label">
            Reference Normal Range
          </label>
          <input
            id="normalValue"
            name="normalValue"
            type="text"
            placeholder="e.g., 24 - 336 ng/mL"
            className="hms-input"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(`/subCategory/${categoryId}`)}
            className="hms-btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} className="hms-btn-primary">
            <FiPlus className="w-4 h-4" />
            {loading ? "Adding..." : "Add Parameter"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateTestName;
