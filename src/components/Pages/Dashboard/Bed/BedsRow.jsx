import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaEye, FaTrash } from "react-icons/fa";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import StatusBadge from "../../../Shared/StatusBadge";
import { formatCurrency } from "../../../../utils/formatDate";
import { apiFetch } from "../../../../services/api";

const BedsRow = ({ bed, isAdmin, setRefetch }) => {
  const [delLoading, setDelLoading] = useState(false);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete Bed?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    }).then(async (results) => {
      if (results.isConfirmed) {
        setDelLoading(true);
        try {
          const result = await apiFetch(`/bed/${id}`, { method: "DELETE" });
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
        #{bed?.serialId}
      </td>
      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
        {bed?.name}
      </td>
      <td className="py-3 px-4 text-xs font-semibold text-slate-700 whitespace-nowrap">
        {bed?.category?.name || "—"}
      </td>
      <td className="py-3 px-4 text-xs font-semibold text-slate-600 hidden md:table-cell whitespace-nowrap">
        {formatCurrency(bed?.category?.charge)}
      </td>
      <td className="py-3 px-4 whitespace-nowrap">
        {bed?.patient ? (
          <Link
            to={`/patient/newpatientprofile/${bed.patient._id}`}
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            {bed.patient.name}
          </Link>
        ) : (
          <span className="text-xs text-slate-400">Unassigned</span>
        )}
      </td>
      <td className="py-3 px-4 whitespace-nowrap">
        <StatusBadge variant={bed?.status ? "success" : "warning"} dot>
          {bed?.status ? "Available" : "Occupied"}
        </StatusBadge>
      </td>
      <td className="py-3 px-4 whitespace-nowrap">
        <div className="flex items-center justify-end gap-1.5">
          <Link
            to={`/bed/details/${bed._id}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
          >
            <FaEye className="w-3.5 h-3.5" />
            Details
          </Link>
          {isAdmin && (
            <button
              type="button"
              disabled={delLoading}
              onClick={() => handleDelete(bed._id)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
              title="Delete Bed"
            >
              <FaTrash className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
};

export default BedsRow;
