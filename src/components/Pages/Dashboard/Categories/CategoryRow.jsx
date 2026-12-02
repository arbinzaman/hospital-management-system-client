import React, { useState } from "react";
import { FaEye, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";
import StatusBadge from "../../../Shared/StatusBadge";
import { apiFetch } from "../../../../services/api";

const CategoryRow = ({ category, i, refetch, setRefetch }) => {
  const [delLoading, setDelLoading] = useState(false);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete Test Category?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    }).then(async (results) => {
      if (results.isConfirmed) {
        setDelLoading(true);
        try {
          const result = await apiFetch(`/category/${id}`, { method: "DELETE" });
          if (result.status === "success") toast.success(result.message);
          else toast.error(result.error || "Delete failed");
          setRefetch(!refetch);
        } finally {
          setDelLoading(false);
        }
      }
    });
  };

  const subCount = category?.subCategories?.length || 0;

  return (
    <tr className="hover:bg-emerald-50/30 transition-colors">
      <td className="py-3 px-3 text-xs font-semibold text-slate-400 hidden sm:table-cell">
        {i + 1}
      </td>
      <td className="py-3 px-3 min-w-0">
        <p className="font-semibold text-slate-900 truncate max-w-[185px] sm:max-w-none">
          {category?.name}
        </p>
        <div className="mt-1 sm:hidden">
          <StatusBadge variant="info">
            {subCount} {subCount === 1 ? "Test" : "Tests"}
          </StatusBadge>
        </div>
      </td>
      <td className="py-3 px-3 text-xs text-slate-500 hidden lg:table-cell max-w-md truncate">
        {category?.description || "—"}
      </td>
      <td className="py-3 px-3 hidden sm:table-cell whitespace-nowrap">
        <StatusBadge variant="info">
          {subCount} {subCount === 1 ? "Test" : "Tests"}
        </StatusBadge>
      </td>
      <td className="py-3 px-3 whitespace-nowrap">
        <div className="flex items-center justify-end gap-1">
          <Link
            to={`/category/${category?._id}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
          >
            <FaEye className="w-3.5 h-3.5" />
            Manage
          </Link>
          <button
            type="button"
            disabled={delLoading}
            onClick={() => handleDelete(category?._id)}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
            title="Delete Category"
          >
            <FaTrash className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default CategoryRow;
