import React, { useState } from "react";
import { FaEdit, FaEye, FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { apiFetch } from "../../../../../services/api";

const ExpCatRow = ({ expense, isAdmin, setRefetch, i }) => {
  const [delLoading, setDelLoading] = useState(false);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete Expense Category?",
      text: "This process cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    }).then(async (results) => {
      if (results.isConfirmed) {
        setDelLoading(true);
        try {
          const result = await apiFetch(`/expense/category/${id}`, {
            method: "DELETE",
          });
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
      <td className="py-3 px-3 text-xs font-semibold text-slate-400 hidden sm:table-cell">
        {i + 1}
      </td>
      <td className="py-3 px-3 min-w-0">
        <p className="font-bold text-slate-900 truncate max-w-[160px] sm:max-w-none">
          {expense?.name}
        </p>
        <p className="text-xs text-slate-500 truncate max-w-[160px] sm:max-w-[260px] lg:hidden">
          {expense?.description || "—"}
        </p>
      </td>
      <td className="py-3 px-3 text-xs text-slate-500 hidden lg:table-cell max-w-md truncate">
        {expense?.description || "—"}
      </td>
      <td className="py-3 px-3 whitespace-nowrap">
        <div className="flex items-center justify-end gap-1">
          <Link
            to={`/expense/category/${expense._id}`}
            title="Details"
            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
          >
            <FaEye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Details</span>
          </Link>
          {isAdmin && (
            <>
              <Link
                to={`/expense/category/update/${expense._id}`}
                title="Edit"
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 text-sky-700 hover:bg-sky-500 hover:text-white transition"
              >
                <FaEdit className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Edit</span>
              </Link>
              <button
                type="button"
                disabled={delLoading}
                onClick={() => handleDelete(expense._id)}
                title="Delete Category"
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

export default ExpCatRow;
