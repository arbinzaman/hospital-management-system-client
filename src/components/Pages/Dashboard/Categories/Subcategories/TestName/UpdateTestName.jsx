import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaSave } from "react-icons/fa";
import Spinner from "../../../../../Shared/Spinner";
import PageHeader from "../../../../../Shared/PageHeader";
import { apiFetch } from "../../../../../../services/api";

const UpdateTestName = () => {
  const [loading, setLoading] = useState(true);
  const [param, setParam] = useState(null);
  const [saving, setSaving] = useState(false);

  const { categoryId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    apiFetch(`/test_name/${categoryId}`).then((data) => {
      if (active) {
        setParam(data?.data || null);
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
    const normalValue = form.normalValue.value.trim();
    if (!name) return toast.error("Parameter name is required.");

    setSaving(true);
    try {
      const result = await apiFetch(`/test_name/${categoryId}`, {
        method: "PATCH",
        body: JSON.stringify({ name, normalValue }),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate(
          param?.subCategory?._id
            ? `/subCategory/${param.subCategory._id}`
            : "/categories"
        );
      } else {
        toast.error(result.error || "Update failed");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  const backTo = param?.subCategory?._id
    ? `/subCategory/${param.subCategory._id}`
    : "/categories";

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Update Lab Parameter"
        backTo={backTo}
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
            defaultValue={param?.name || ""}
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
            defaultValue={param?.normalValue || ""}
            className="hms-input"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(backTo)}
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

export default UpdateTestName;
