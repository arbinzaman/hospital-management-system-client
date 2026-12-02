import React, { useState } from "react";
import { FaEdit, FaEye, FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import formatDate from "../../../../utils/formatDate";
import StatusBadge from "../../../Shared/StatusBadge";
import { apiFetch } from "../../../../services/api";

const TestRow = ({ test, canUpdate, isAdmin, setRefetch }) => {
  const [delLoading, setDelLoading] = useState(false);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete Lab Test?",
      text: "This process cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    }).then(async (results) => {
      if (results.isConfirmed) {
        setDelLoading(true);
        try {
          const result = await apiFetch(`/test/${id}`, { method: "DELETE" });
          if (result.status === "success") toast.success(result.message);
          else toast.error(result.error || "Delete failed");
          setRefetch();
        } finally {
          setDelLoading(false);
        }
      }
    });
  };

  const typeLabel =
    test?.category?.type === "description"
      ? "Rich Text"
      : test?.category?.type === "file"
      ? "PDF Report"
      : "Lab Panel";

  return (
    <tr className="hover:bg-emerald-50/30 transition-colors">
      <td className="py-3 px-2.5 sm:px-3 font-mono text-xs font-semibold text-slate-600 whitespace-nowrap hidden sm:table-cell">
        #{test?.serialId}
      </td>
      <td className="py-3 px-2.5 sm:px-3 min-w-0">
        <p className="font-semibold text-slate-900 truncate max-w-[145px] sm:max-w-[185px]">
          {test?.patient?.name || "N/A"}
        </p>
        <p className="text-xs text-slate-500 truncate max-w-[145px] sm:max-w-[200px] lg:hidden">
          {test?.category?.name || "Lab Test"}
        </p>
        <div className="flex items-center gap-1.5 mt-1 sm:hidden">
          <span className="font-mono text-[11px] text-slate-400">#{test?.serialId}</span>
          <StatusBadge variant={test?.available ? "success" : "warning"} dot>
            {test?.available ? "Available" : "Pending"}
          </StatusBadge>
        </div>
      </td>
      <td className="py-3 px-2.5 sm:px-3 text-slate-700 hidden lg:table-cell max-w-[220px]">
        <p className="truncate font-medium">{test?.category?.name || "Lab Test"}</p>
        <p className="text-[11px] text-slate-400 2xl:hidden">{typeLabel}</p>
      </td>
      <td className="py-3 px-2.5 sm:px-3 hidden 2xl:table-cell whitespace-nowrap">
        <StatusBadge variant="neutral">{typeLabel}</StatusBadge>
      </td>
      <td className="py-3 px-2.5 sm:px-3 text-xs text-slate-500 hidden md:table-cell whitespace-nowrap">
        {formatDate(test?.createdAt)}
      </td>
      <td className="py-3 px-2.5 sm:px-3 whitespace-nowrap hidden sm:table-cell">
        <StatusBadge variant={test?.available ? "success" : "warning"} dot>
          {test?.available ? "Available" : "Pending"}
        </StatusBadge>
      </td>
      <td className="py-3 px-2.5 sm:px-3 whitespace-nowrap">
        <div className="flex items-center justify-end gap-1">
          {canUpdate && (
            <Link
              to={`/test/${test?._id}`}
              title="Update Results"
              className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 text-sky-700 hover:bg-sky-500 hover:text-white transition"
            >
              <FaEdit className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Update</span>
            </Link>
          )}
          <Link
            to={`/testDetails/${test?._id}`}
            title="View Report"
            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
          >
            <FaEye className="w-3.5 h-3.5" />
            <span>Report</span>
          </Link>
          {isAdmin && (
            <button
              type="button"
              disabled={delLoading}
              onClick={() => handleDelete(test?._id)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
              title="Delete Test"
            >
              <FaTrash className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
};

export default TestRow;
