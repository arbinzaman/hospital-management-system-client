import React from "react";
import { Link } from "react-router-dom";
import { FaReceipt } from "react-icons/fa";
import formatDate, { formatCurrency } from "../../../../utils/formatDate";
import StatusBadge from "../../../Shared/StatusBadge";

const PatientPresciption = ({ invoices = [], reports, qr = false }) => {
  const list = invoices.length ? invoices : reports || [];

  if (!list.length) {
    return (
      <p className="text-sm text-slate-500 text-center py-8">
        No billing invoices recorded for this patient yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <th className="py-2.5 px-2.5 sm:px-3">Invoice</th>
            <th className="py-2.5 px-2.5 sm:px-3 hidden sm:table-cell">Total</th>
            <th className="py-2.5 px-2.5 sm:px-3 hidden md:table-cell">Date</th>
            <th className="py-2.5 px-2.5 sm:px-3 hidden sm:table-cell">Status</th>
            <th className="py-2.5 px-2.5 sm:px-3 text-right">Receipt</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
          {list.map((inv) => {
            const isPaid = inv.paymentCompleted || inv.dueAmount === 0;
            const linkPath = qr
              ? `/qr/payment/invoice/${inv._id}`
              : `/payment/invoice/${inv._id}`;
            return (
              <tr key={inv._id} className="hover:bg-slate-50/70">
                <td className="py-3 px-2.5 sm:px-3 min-w-0">
                  <p className="font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {inv.serialId}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1 sm:hidden">
                    <span className="font-bold text-slate-900">
                      {formatCurrency(inv.grand_total)}
                    </span>
                    <StatusBadge variant={isPaid ? "success" : "danger"} dot>
                      {isPaid ? "Paid" : "Due"}
                    </StatusBadge>
                  </div>
                </td>
                <td className="py-3 px-2.5 sm:px-3 font-bold text-slate-900 hidden sm:table-cell whitespace-nowrap">
                  {formatCurrency(inv.grand_total)}
                </td>
                <td className="py-3 px-2.5 sm:px-3 text-xs text-slate-500 hidden md:table-cell whitespace-nowrap">
                  {formatDate(inv.createdAt)}
                </td>
                <td className="py-3 px-2.5 sm:px-3 hidden sm:table-cell whitespace-nowrap">
                  <StatusBadge variant={isPaid ? "success" : "danger"} dot>
                    {isPaid ? "Paid" : "Due"}
                  </StatusBadge>
                </td>
                <td className="py-3 px-2.5 sm:px-3 text-right whitespace-nowrap">
                  <Link
                    to={linkPath}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white text-xs font-semibold transition"
                  >
                    <FaReceipt className="w-3.5 h-3.5" />
                    View
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default PatientPresciption;
