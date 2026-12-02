import React, { useState } from "react";
import { FaEdit, FaEye, FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import formatDate, { formatCurrency } from "../../../../utils/formatDate";
import { apiFetch } from "../../../../services/api";

const ExpenseRow = ({ expense, isAdmin, setRefetch }) => {
  const [delLoading, setDelLoading] = useState(false);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete Expense Entry?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    }).then(async (results) => {
      if (results.isConfirmed) {
        setDelLoading(true);
        try {
          const result = await apiFetch(`/expense/${id}`, { method: "DELETE" });
          if (result.status === "success") toast.success(result.message);
          else toast.error(result.error || "Delete failed");
          setRefetch();
        } finally {
          setDelLoading(false);
        }
      }
    });
  };

  return (
    <tr className="hover:bg-emerald-50/30 transition-colors">
      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-500">
        #{expense?.serialId}
      </td>
      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
        {expense?.category?.name || "General"}
      </td>
      <td className="py-3 px-4 text-xs text-slate-500 hidden md:table-cell max-w-xs truncate">
        {expense?.description || "—"}
      </td>
      <td className="py-3 px-4 text-xs text-slate-500 hidden sm:table-cell whitespace-nowrap">
        {formatDate(expense?.createdAt)}
      </td>
      <td className="py-3 px-4 font-bold text-rose-600 whitespace-nowrap">
        {formatCurrency(expense?.amount)}
      </td>
      <td className="py-3 px-4 whitespace-nowrap">
        <div className="flex items-center justify-end gap-1.5">
          <Link
            to={`/expense/${expense._id}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
          >
            <FaEye className="w-3.5 h-3.5" />
            View
          </Link>
          {isAdmin && (
            <>
              <Link
                to={`/expense/update/${expense._id}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 text-sky-700 hover:bg-sky-500 hover:text-white transition"
              >
                <FaEdit className="w-3.5 h-3.5" />
                Edit
              </Link>
              <button
                type="button"
                disabled={delLoading}
                onClick={() => handleDelete(expense._id)}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
              >
                <FaTrash className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
};

export default ExpenseRow;
