import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaFilePrescription, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import formatDate, { formatCurrency } from "../../../../utils/formatDate";
import StatusBadge from "../../../Shared/StatusBadge";
import { apiFetch } from "../../../../services/api";

const AppointmentsRow = ({ appointment, index, isAdmin, setRefetch }) => {
  const [delLoading, setDelLoading] = useState(false);

  const hasPrescription =
    (appointment?.diagnosis?.length || 0) > 0 ||
    (appointment?.medicines?.length || 0) > 0;

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete Appointment?",
      text: "This process cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    }).then(async (results) => {
      if (results.isConfirmed) {
        setDelLoading(true);
        try {
          const result = await apiFetch(`/appointment/${id}`, {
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
      <td className="py-3 px-3 text-xs font-semibold text-slate-400 hidden xl:table-cell">
        {index + 1}
      </td>
      <td className="py-3 px-3 whitespace-nowrap hidden md:table-cell">
        <p className="font-mono text-xs font-semibold text-slate-700">
          {appointment?.serialId}
        </p>
        <p className="text-[11px] text-slate-400">
          {formatDate(appointment?.createdAt)}
        </p>
      </td>
      <td className="py-3 px-3 min-w-0">
        <Link
          to={`/patient/newpatientprofile/${appointment?.patient?._id}`}
          className="font-semibold text-slate-900 hover:text-emerald-600 transition block truncate max-w-[175px] sm:max-w-[210px]"
        >
          {appointment?.patient?.name}
        </Link>
        <p className="text-xs text-slate-500 truncate max-w-[175px] sm:max-w-[210px]">
          <span className="lg:hidden">
            {appointment?.appointed_to
              ? `${appointment.appointed_to.firstName} ${appointment.appointed_to.lastName}`
              : "Unassigned"}
            {" • "}
          </span>
          <span className="hidden sm:inline">{appointment?.reason || appointment?.patient?.phone}</span>
          <span className="sm:hidden">{formatDate(appointment?.createdAt)}</span>
        </p>
        <div className="flex items-center gap-1.5 mt-1 sm:hidden">
          <StatusBadge
            variant={appointment?.paymentCompleted ? "success" : "danger"}
            dot
          >
            {appointment?.paymentCompleted ? "Paid" : "Unpaid"}
          </StatusBadge>
          <StatusBadge variant={hasPrescription ? "info" : "warning"}>
            {hasPrescription ? "Rx" : "Pending"}
          </StatusBadge>
        </div>
      </td>
      <td className="py-3 px-3 hidden lg:table-cell whitespace-nowrap text-xs text-slate-700">
        {appointment?.appointed_to
          ? `${appointment.appointed_to.firstName} ${appointment.appointed_to.lastName}`
          : "Unassigned"}
      </td>
      <td className="py-3 px-3 hidden 2xl:table-cell text-xs text-slate-600 max-w-[200px] truncate">
        {appointment?.reason}
      </td>
      <td className="py-3 px-3 whitespace-nowrap hidden sm:table-cell">
        <StatusBadge
          variant={appointment?.paymentCompleted ? "success" : "danger"}
          dot
        >
          {appointment?.paymentCompleted
            ? `Paid (${formatCurrency(appointment?.amount)})`
            : `Unpaid (${formatCurrency(appointment?.amount)})`}
        </StatusBadge>
      </td>
      <td className="py-3 px-3 whitespace-nowrap hidden sm:table-cell">
        <StatusBadge variant={hasPrescription ? "info" : "warning"}>
          {hasPrescription ? "Prescribed" : "Pending"}
        </StatusBadge>
      </td>
      <td className="py-3 px-3 whitespace-nowrap">
        <div className="flex items-center justify-end gap-1">
          <Link
            to={`/updatepresciption/${appointment?._id}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
          >
            <FaFilePrescription className="w-3.5 h-3.5" />
            <span>{hasPrescription ? "Edit Rx" : "Prescribe"}</span>
          </Link>
          {isAdmin && (
            <button
              type="button"
              disabled={delLoading}
              onClick={() => handleDelete(appointment?._id)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
              title="Delete Appointment"
            >
              <FaTrash className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
};

export default AppointmentsRow;
