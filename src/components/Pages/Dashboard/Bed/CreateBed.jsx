import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiPlus } from "react-icons/fi";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import EmptyState from "../../../Shared/EmptyState";
import { formatCurrency } from "../../../../utils/formatDate";
import { apiFetch } from "../../../../services/api";

const CreateBed = () => {
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    apiFetch("/bed/category").then((data) => {
      if (active) {
        setCategories(data?.data || []);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const category = form.category.value;
    const name = form.name.value.trim();
    const description = form.description.value.trim();

    if (!category || !name) {
      return toast.error("Please select a category and enter bed name.");
    }

    setCreating(true);
    try {
      const result = await apiFetch("/bed/create", {
        method: "POST",
        body: JSON.stringify({ category, name, description }),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate("/beds");
      } else {
        toast.error(result.error || "Failed to create bed");
      }
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <Spinner />;

  if (!categories.length) {
    return (
      <EmptyState
        title="No Bed Categories Found"
        description="Please create at least one bed category (e.g., ICU, Private Cabin) before adding beds."
        action={
          <Link to="/bed/createbedcategory" className="hms-btn-primary">
            Add Bed Category
          </Link>
        }
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Add New Bed"
        subtitle="Register a new inpatient bed into a hospital ward"
        backTo="/beds"
        backLabel="Back to Beds"
      />

      <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-5">
        <div>
          <label htmlFor="category" className="hms-label">
            Ward / Bed Category *
          </label>
          <select id="category" name="category" required defaultValue="" className="hms-select">
            <option value="" disabled>
              Select Bed Category
            </option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name} ({formatCurrency(cat.charge)}/day)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="name" className="hms-label">
            Bed Number / Label *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder="e.g., Cabin-205 or ICU-03"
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
            placeholder="Location, wing, equipment details"
            className="hms-input"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/beds")}
            className="hms-btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={creating} className="hms-btn-primary">
            <FiPlus className="w-4 h-4" />
            {creating ? "Creating..." : "Create Bed"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBed;
