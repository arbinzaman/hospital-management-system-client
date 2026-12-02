import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiPlus } from "react-icons/fi";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import { apiFetch } from "../../../../services/api";

const CreateExpense = () => {
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    apiFetch("/expense/category/all?limit=100").then((data) => {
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
    const amount = Number(form.amount.value);
    const description = form.description.value.trim();

    if (!category || !amount) {
      return toast.error("Please select a category and enter an amount.");
    }

    setCreating(true);
    try {
      const result = await apiFetch("/expense/create", {
        method: "POST",
        body: JSON.stringify({ category, amount, description }),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate("/expense/all");
      } else {
        toast.error(result.error || "Could not create expense");
      }
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Record New Expense"
        subtitle="Log a hospital operational expenditure"
        backTo="/expense/all"
        backLabel="Back to Expenses"
      />

      <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-5">
        <div>
          <label htmlFor="category" className="hms-label">
            Expense Category *
          </label>
          <select id="category" name="category" required defaultValue="" className="hms-select">
            <option value="" disabled>
              Select Category
            </option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="amount" className="hms-label">
            Amount (৳) *
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            min="1"
            required
            placeholder="e.g., 12500"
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
            placeholder="Invoice reference, vendor, or purpose"
            className="hms-input"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/expense/all")}
            className="hms-btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={creating} className="hms-btn-primary">
            <FiPlus className="w-4 h-4" />
            {creating ? "Recording..." : "Save Expense"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateExpense;
