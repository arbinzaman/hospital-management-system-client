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
      <td className="py-3 px-3 font-mono text-xs font-semibold text-slate-500 hidden sm:table-cell whitespace-nowrap">
        #{expense?.serialId}
      </td>
      <td className="py-3 px-3 min-w-0">
        <p className="font-bold text-slate-900 truncate max-w-[155px] sm:max-w-[220px]">
          {expense?.category?.name || "General"}
        </p>
        <p className="text-xs text-slate-500 truncate max-w-[155px] sm:max-w-[240px] xl:hidden">
          {expense?.description || formatDate(expense?.createdAt)}
        </p>
      </td>
      <td className="py-3 px-3 text-xs text-slate-500 hidden xl:table-cell max-w-[260px] truncate">
        {expense?.description || "—"}
      </td>
      <td className="py-3 px-3 text-xs text-slate-500 hidden md:table-cell whitespace-nowrap">
        {formatDate(expense?.createdAt)}
      </td>
      <td className="py-3 px-3 font-bold text-rose-600 whitespace-nowrap text-xs sm:text-sm">
        {formatCurrency(expense?.amount)}
      </td>
      <td className="py-3 px-3 whitespace-nowrap">
        <div className="flex items-center justify-end gap-1">
          <Link
            to={`/expense/${expense._id}`}
            title="View Expense"
            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
          >
            <FaEye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">View</span>
          </Link>
          {isAdmin && (
            <>
              <Link
                to={`/expense/update/${expense._id}`}
                title="Edit Expense"
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 text-sky-700 hover:bg-sky-500 hover:text-white transition"
              >
                <FaEdit className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Edit</span>
              </Link>
              <button
                type="button"
                disabled={delLoading}
                onClick={() => handleDelete(expense._id)}
                title="Delete Expense"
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
