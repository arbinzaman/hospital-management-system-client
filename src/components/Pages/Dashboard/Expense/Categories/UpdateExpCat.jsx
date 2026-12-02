import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaSave } from "react-icons/fa";
import Spinner from "../../../../Shared/Spinner";
import PageHeader from "../../../../Shared/PageHeader";
import { apiFetch } from "../../../../../services/api";

const UpdateExpCat = () => {
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(null);
  const [saving, setSaving] = useState(false);

  const { categoryId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    apiFetch(`/expense/category/${categoryId}`).then((data) => {
      if (active) {
        setCategory(data?.data || null);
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
    const name = form.name.value.trim();
    const description = form.description.value.trim();
    if (!name) return toast.error("Category name is required.");

    setSaving(true);
    try {
      const result = await apiFetch(`/expense/category/${categoryId}`, {
        method: "POST",
        body: JSON.stringify({ name, description }),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate(`/expense/category/${categoryId}`);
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
        title="Update Expense Category"
        backTo={`/expense/category/${categoryId}`}
        backLabel="Back to Category"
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
            defaultValue={category?.name || ""}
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
            defaultValue={category?.description || ""}
            className="hms-input"
          />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(`/expense/category/${categoryId}`)}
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

export default UpdateExpCat;
