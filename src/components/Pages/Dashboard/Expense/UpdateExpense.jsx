import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaSave } from "react-icons/fa";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import { apiFetch } from "../../../../services/api";

const UpdateExpense = () => {
  const [loading, setLoading] = useState(true);
  const [expense, setExpense] = useState(null);
  const [saving, setSaving] = useState(false);

  const { expenseId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    apiFetch(`/expense/${expenseId}`).then((data) => {
      if (active) {
        setExpense(data?.data || null);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [expenseId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const amount = Number(form.amount.value);
    const description = form.description.value.trim();
    if (!amount || amount <= 0) return toast.error("Please enter a valid amount.");

    setSaving(true);
    try {
      const result = await apiFetch(`/expense/${expenseId}`, {
        method: "POST",
        body: JSON.stringify({ amount, description }),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate(`/expense/${expenseId}`);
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
        title="Update Expense"
        subtitle={`#${expense?.serialId} • ${expense?.category?.name}`}
        backTo={`/expense/${expenseId}`}
        backLabel="Back to Expense Details"
      />

      <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-5">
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
            defaultValue={expense?.amount ?? 0}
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
            defaultValue={expense?.description || ""}
            className="hms-input"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(`/expense/${expenseId}`)}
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

export default UpdateExpense;
