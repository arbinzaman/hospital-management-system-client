import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaEye, FaTrash } from "react-icons/fa";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import StatusBadge from "../../../Shared/StatusBadge";
import { formatCurrency } from "../../../../utils/formatDate";
import { apiFetch } from "../../../../services/api";

const PcRow = ({ pc, isAdmin, setRefetch }) => {
  const [delLoading, setDelLoading] = useState(false);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete Referral Partner?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    }).then(async (results) => {
      if (results.isConfirmed) {
        setDelLoading(true);
        try {
          const result = await apiFetch(`/pc/${id}`, { method: "DELETE" });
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
        #{pc?.serialId}
      </td>
      <td className="py-3 px-3 min-w-0">
        <p className="font-bold text-slate-900 truncate max-w-[175px] sm:max-w-none">{pc?.name}</p>
        <p className="text-xs text-slate-500 truncate max-w-[175px] sm:max-w-none">
          {pc?.organization || "Independent"}
        </p>
        <div className="mt-1 sm:hidden">
          <StatusBadge variant={pc?.unpaidCommission > 0 ? "warning" : "success"}>
            {pc?.unpaidCommission > 0
              ? `${formatCurrency(pc.unpaidCommission)} Due`
              : "Settled"}
          </StatusBadge>
        </div>
      </td>
      <td className="py-3 px-3 text-xs text-slate-600 hidden md:table-cell whitespace-nowrap">
        {pc?.phone}
      </td>
      <td className="py-3 px-3 text-xs text-slate-600 hidden lg:table-cell whitespace-nowrap">
        {pc?.location}
      </td>
      <td className="py-3 px-3 hidden sm:table-cell whitespace-nowrap">
        <StatusBadge variant={pc?.unpaidCommission > 0 ? "warning" : "success"}>
          {pc?.unpaidCommission > 0
            ? `${formatCurrency(pc.unpaidCommission)} Due`
            : "Settled"}
        </StatusBadge>
      </td>
      <td className="py-3 px-3 whitespace-nowrap">
        <div className="flex items-center justify-end gap-1">
          <Link
            to={`/pc/details/${pc._id}`}
            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
          >
            <FaEye className="w-3.5 h-3.5" />
            Details
          </Link>
          {isAdmin && (
            <button
              type="button"
              disabled={delLoading}
              onClick={() => handleDelete(pc._id)}
              title="Delete Partner"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
            >
              <FaTrash className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
};

export default PcRow;
