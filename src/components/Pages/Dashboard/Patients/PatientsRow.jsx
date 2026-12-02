import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaFileInvoiceDollar, FaQrcode, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import formatDate from "../../../../utils/formatDate";
import StatusBadge from "../../../Shared/StatusBadge";
import { apiFetch } from "../../../../services/api";

const PatientsRow = ({
  patient,
  i,
  canBill,
  isAdmin,
  setRefetch,
  pageNumber,
  pageSize = 10,
}) => {
  const [delLoading, setDelLoading] = useState(false);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete Patient Record?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    }).then(async (results) => {
      if (results.isConfirmed) {
        setDelLoading(true);
        try {
          const result = await apiFetch(`/patient/${id}`, { method: "DELETE" });
          if (result.status === "success") toast.success(result.message);
          else toast.error(result.error || "Delete failed");
          setRefetch();
        } catch (err) {
          toast.error(err.message || "Delete failed");
        } finally {
          setDelLoading(false);
        }
      }
    });
  };

  return (
    <tr className="hover:bg-emerald-50/30 transition-colors">
      <td className="py-3 px-3 text-xs font-semibold text-slate-400 hidden lg:table-cell">
        {(pageNumber - 1) * pageSize + i + 1}
      </td>
      <td className="py-3 px-3 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap hidden sm:table-cell">
        {patient?.serialId}
      </td>
      <td className="py-3 px-3 min-w-0">
        <Link
          to={`/patient/newpatientprofile/${patient._id}`}
          className="font-semibold text-slate-900 hover:text-emerald-600 transition block truncate max-w-[175px] sm:max-w-[220px]"
        >
          {patient?.name}
        </Link>
        <p className="text-xs text-slate-500 truncate max-w-[175px] sm:max-w-[220px]">
          {patient?.phone}
        </p>
        <div className="flex items-center gap-1.5 mt-1 sm:hidden">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200/70">
            {patient?.bloodGroup || "N/A"}
          </span>
          <StatusBadge variant={patient?.admitted ? "info" : "success"} dot>
            {patient?.admitted ? "Admitted" : "Outpatient"}
          </StatusBadge>
        </div>
      </td>
      <td className="py-3 px-3 text-xs text-slate-500 hidden xl:table-cell whitespace-nowrap">
        {formatDate(patient?.createdAt)}
      </td>
      <td className="py-3 px-3 text-xs text-slate-700 hidden md:table-cell whitespace-nowrap">
        {patient?.age}y • {patient?.gender}
      </td>
      <td className="py-3 px-3 hidden lg:table-cell whitespace-nowrap">
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200/70">
          {patient?.bloodGroup || "N/A"}
        </span>
      </td>
      <td className="py-3 px-3 hidden sm:table-cell whitespace-nowrap">
        <StatusBadge variant={patient?.admitted ? "info" : "success"} dot>
          {patient?.admitted ? "Admitted" : "Outpatient"}
        </StatusBadge>
      </td>
      <td className="py-3 px-3 whitespace-nowrap">
        <div className="flex items-center justify-end gap-1">
          {canBill && (
            <Link
              to={`/createinvoice/${patient._id}`}
              title="Create Invoice"
              className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 hover:bg-amber-500 hover:text-white transition"
            >
              <FaFileInvoiceDollar className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Bill</span>
            </Link>
          )}
          <Link
            to={`/patient/newpatientprofile/${patient._id}`}
            title="Patient Profile & QR"
            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
          >
            <FaQrcode className="w-3.5 h-3.5" />
            <span>Profile</span>
          </Link>
          {isAdmin && (
            <button
              type="button"
              disabled={delLoading}
              onClick={() => handleDelete(patient?._id)}
              title="Delete Patient"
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

export default PatientsRow;
