import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaEye, FaTrash } from "react-icons/fa";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import formatDate, { formatCurrency } from "../../../../utils/formatDate";
import StatusBadge from "../../../Shared/StatusBadge";
import { apiFetch } from "../../../../services/api";

const InvoiceRow = ({ invoice, i, isAdmin, setRefetch }) => {
  const [delLoading, setDelLoading] = useState(false);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete Invoice?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    }).then(async (results) => {
      if (results.isConfirmed) {
        setDelLoading(true);
        try {
          const result = await apiFetch(`/invoice/${id}`, { method: "DELETE" });
          if (result.status === "success") toast.success(result.message);
          else toast.error(result.error || "Delete failed");
          setRefetch();
        } finally {
          setDelLoading(false);
        }
      }
    });
  };

  const isPaid = Number(invoice?.dueAmount) === 0;

  return (
    <tr className="hover:bg-emerald-50/30 transition-colors">
      <td className="py-3 px-3 text-xs font-semibold text-slate-400 hidden lg:table-cell">
        {i + 1}
      </td>
      <td className="py-3 px-3 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap hidden sm:table-cell">
        {invoice?.serialId}
      </td>
      <td className="py-3 px-2.5 sm:px-3 min-w-0">
        <p className="font-semibold text-slate-900 truncate max-w-[115px] sm:max-w-[200px]">
          {invoice?.patient?.name || "N/A"}
        </p>
        <p className="font-mono text-[10px] text-slate-400 sm:hidden truncate max-w-[115px]">
          {invoice?.serialId}
        </p>
        <div className="mt-1 sm:hidden">
          <StatusBadge variant={isPaid ? "success" : "danger"} dot>
            {isPaid ? "Paid" : `Due ${formatCurrency(invoice?.dueAmount)}`}
          </StatusBadge>
        </div>
      </td>
      <td className="py-3 px-2.5 sm:px-3 text-xs text-slate-500 hidden lg:table-cell whitespace-nowrap">
        {formatDate(invoice?.createdAt)}
      </td>
      <td className="py-3 px-2 sm:px-3 font-bold text-slate-900 whitespace-nowrap text-xs sm:text-sm">
        {formatCurrency(invoice?.grand_total)}
      </td>
      <td className="py-3 px-2.5 sm:px-3 font-semibold whitespace-nowrap hidden md:table-cell">
        <span className={isPaid ? "text-slate-400" : "text-amber-600"}>
          {formatCurrency(invoice?.dueAmount)}
        </span>
      </td>
      <td className="py-3 px-2.5 sm:px-3 whitespace-nowrap hidden sm:table-cell">
        <StatusBadge variant={isPaid ? "success" : "danger"} dot>
          {isPaid ? "Paid" : "Due"}
        </StatusBadge>
      </td>
      <td className="py-3 px-2 sm:px-3 whitespace-nowrap">
        <div className="flex items-center justify-end gap-1">
          <Link
            to={`/payment/invoice/${invoice._id}`}
            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
          >
            <FaEye className="w-3.5 h-3.5" />
            <span>Receipt</span>
          </Link>
          {isAdmin && (
            <button
              type="button"
              disabled={delLoading}
              onClick={() => handleDelete(invoice._id)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
              title="Delete Invoice"
            >
              <FaTrash className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
};

export default InvoiceRow;
