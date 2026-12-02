import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaCheckCircle, FaEye, FaUndo } from "react-icons/fa";
import formatDate, { formatCurrency } from "../../../../utils/formatDate";
import StatusBadge from "../../../Shared/StatusBadge";
import EmptyState from "../../../Shared/EmptyState";
import { apiFetch } from "../../../../services/api";

const Invoices = ({ expense, refetch, setRefetch }) => {
  const [togglingId, setTogglingId] = useState(null);
  const list = expense?.invoices || [];

  const togglePaid = async (entryId) => {
    setTogglingId(entryId);
    try {
      const res = await apiFetch(`/pc/${expense._id}/commission/${entryId}`, {
        method: "PATCH",
      });
      if (res.status === "success") {
        toast.success(res.message);
        setRefetch(!refetch);
      } else {
        toast.error(res.error || "Update failed");
      }
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="hms-card overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <h2 className="text-base font-bold text-slate-900">
          Referred Invoices ({list.length})
        </h2>
        <p className="text-xs text-slate-500">
          Invoices credited to this partner — toggle payout status or open invoice breakdown
        </p>
      </div>

      {list.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="No Referred Invoices Yet"
            description="Invoices assigned to this referral partner during billing will appear here."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Invoice ID</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4 hidden sm:table-cell">Date</th>
                <th className="py-3 px-4">Commission</th>
                <th className="py-3 px-4">Payout</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {list.map((entry) => (
                <tr key={entry._id} className="hover:bg-emerald-50/30">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {entry?.invoice?.serialId}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                    {entry?.invoice?.patient?.name || "N/A"}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500 hidden sm:table-cell whitespace-nowrap">
                    {formatDate(entry?.invoice?.createdAt)}
                  </td>
                  <td className="py-3 px-4 font-bold text-emerald-700 whitespace-nowrap">
                    {formatCurrency(entry?.invoice?.total_PC_Commission)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StatusBadge variant={entry.paid ? "success" : "warning"} dot>
                      {entry.paid ? "Paid" : "Unpaid"}
                    </StatusBadge>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        disabled={togglingId === entry._id}
                        onClick={() => togglePaid(entry._id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                          entry.paid
                            ? "bg-slate-100 text-slate-600 hover:bg-amber-500 hover:text-white"
                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                        }`}
                      >
                        {entry.paid ? (
                          <FaUndo className="w-3 h-3" />
                        ) : (
                          <FaCheckCircle className="w-3.5 h-3.5" />
                        )}
                        {entry.paid ? "Mark Unpaid" : "Mark Paid"}
                      </button>
                      <Link
                        to={`/pc/invoice/${entry?.invoice?._id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
                      >
                        <FaEye className="w-3.5 h-3.5" />
                        Invoice
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Invoices;
