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
      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-600 whitespace-nowrap">
        #{test?.serialId}
      </td>
      <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
        {test?.patient?.name || "N/A"}
      </td>
      <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
        {test?.category?.name || "Lab Test"}
      </td>
      <td className="py-3 px-4 hidden md:table-cell whitespace-nowrap">
        <StatusBadge variant="neutral">{typeLabel}</StatusBadge>
      </td>
      <td className="py-3 px-4 text-xs text-slate-500 hidden sm:table-cell whitespace-nowrap">
        {formatDate(test?.createdAt)}
      </td>
      <td className="py-3 px-4 whitespace-nowrap">
        <StatusBadge variant={test?.available ? "success" : "warning"} dot>
          {test?.available ? "Available" : "Pending"}
        </StatusBadge>
      </td>
      <td className="py-3 px-4 whitespace-nowrap">
        <div className="flex items-center justify-end gap-1.5">
          {canUpdate && (
            <Link
              to={`/test/${test?._id}`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 text-sky-700 hover:bg-sky-500 hover:text-white transition"
            >
              <FaEdit className="w-3.5 h-3.5" />
              <span>Update</span>
            </Link>
          )}
          <Link
            to={`/testDetails/${test?._id}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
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
