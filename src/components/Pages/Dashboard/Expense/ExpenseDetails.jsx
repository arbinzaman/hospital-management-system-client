import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaEdit } from "react-icons/fa";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import useUserData from "../../../Hooks/useUserData";
import formatDate, { formatCurrency } from "../../../../utils/formatDate";
import { apiFetch } from "../../../../services/api";

const ExpenseDetails = () => {
  const [expense, setExpense] = useState(null);
  const [loading, setLoading] = useState(true);
  const { expenseId } = useParams();
  const { role } = useUserData();
  const isAdmin = role === "admin" || role === "super-admin";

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

  if (loading) return <Spinner />;
  if (!expense) return null;

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title={`Expense #${expense.serialId}`}
        subtitle={expense?.category?.name || "Operating Expense"}
        backTo="/expense/all"
        backLabel="Back to Expenses"
        actions={
          isAdmin && (
            <Link to={`/expense/update/${expenseId}`} className="hms-btn-primary text-xs">
              <FaEdit className="w-3.5 h-3.5" />
              Update Expense
            </Link>
          )
        }
      />

      <div className="hms-card p-6 space-y-5">
        <div className="pb-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Category
            </p>
            <p className="text-lg font-extrabold text-slate-900 mt-0.5">
              {expense?.category?.name}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Amount
            </p>
            <p className="text-2xl font-extrabold text-rose-600">
              {formatCurrency(expense.amount)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Created Date</p>
            <p className="font-medium text-slate-700 mt-0.5">{formatDate(expense.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Last Updated</p>
            <p className="font-medium text-slate-700 mt-0.5">{formatDate(expense.updatedAt)}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs font-semibold uppercase text-slate-400">Description</p>
            <p className="text-slate-700 mt-0.5">{expense.description || "N/A"}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseDetails;
