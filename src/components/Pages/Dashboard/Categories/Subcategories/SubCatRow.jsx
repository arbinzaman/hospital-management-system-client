import React, { useState } from "react";
import { FaEye, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";
import StatusBadge from "../../../../Shared/StatusBadge";
import { formatCurrency } from "../../../../../utils/formatDate";
import { apiFetch } from "../../../../../services/api";

const SubCatRow = ({ category, i, refetch, setRefetch }) => {
  const [delLoading, setDelLoading] = useState(false);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete Test Sub-Category?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    }).then(async (results) => {
      if (results.isConfirmed) {
        setDelLoading(true);
        try {
          const result = await apiFetch(`/sub_category/${id}`, { method: "DELETE" });
          if (result.status === "success") toast.success(result.message);
          else toast.error(result.error || "Delete failed");
          setRefetch(!refetch);
        } finally {
          setDelLoading(false);
        }
      }
    });
  };

  return (
    <tr className="hover:bg-emerald-50/30 transition-colors">
      <td className="py-3 px-4 text-xs font-semibold text-slate-400">{i + 1}</td>
      <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
        {category?.name}
      </td>
      <td className="py-3 px-4 font-bold text-slate-800 whitespace-nowrap">
        {formatCurrency(category?.charge)}
      </td>
      <td className="py-3 px-4 text-xs text-slate-600 hidden sm:table-cell whitespace-nowrap">
        {category?.pcRate}%
      </td>
      <td className="py-3 px-4 whitespace-nowrap">
        <StatusBadge
          variant={
            category?.type === "main"
              ? "success"
              : category?.type === "description"
              ? "info"
              : "warning"
          }
        >
          {category?.type}
        </StatusBadge>
      </td>
      <td className="py-3 px-4 text-xs text-slate-600 capitalize hidden md:table-cell whitespace-nowrap">
        {category?.nature}
      </td>
      <td className="py-3 px-4 whitespace-nowrap">
        <div className="flex items-center justify-end gap-1.5">
          <Link
            to={`/subCategory/${category?._id}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
          >
            <FaEye className="w-3.5 h-3.5" />
            Details
          </Link>
          <button
            type="button"
            disabled={delLoading}
            onClick={() => handleDelete(category?._id)}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
          >
            <FaTrash className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default SubCatRow;
