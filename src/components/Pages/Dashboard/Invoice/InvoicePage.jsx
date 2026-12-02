import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useReactToPrint } from "react-to-print";
import QRCode from "react-qr-code";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { FaCheckCircle, FaHeartbeat, FaMoneyBillWave, FaPrint } from "react-icons/fa";
import { FiExternalLink } from "react-icons/fi";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import StatusBadge from "../../../Shared/StatusBadge";
import formatDate, { formatCurrency } from "../../../../utils/formatDate";
import { apiFetch } from "../../../../services/api";

const InvoicePage = ({ qr = false, pcView = false }) => {
  const { invoiceId } = useParams();
  const [loading, setLoading] = useState(true);
  const [refetch, setRefetch] = useState(true);
  const [invoice, setInvoice] = useState(null);

  const componentRef = useRef(null);
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: `UNIECH-HMS-Invoice-${invoice?.serialId || invoiceId}`,
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await apiFetch(`/invoice/${invoiceId}`);
        if (active && res?.status === "success") {
          setInvoice(res.data);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [invoiceId, refetch]);

  const handleStatusUpdate = () => {
    Swal.fire({
      title: "Record Payment",
      html: `
        <p style="font-size:13px;color:#475569;margin-bottom:10px;">Remaining Due: <strong>${formatCurrency(
          invoice?.dueAmount
        )}</strong></p>
        <input type="number" id="numberInput" min="1" max="${
          invoice?.dueAmount || 0
        }" value="${
        invoice?.dueAmount || 0
      }" class="swal2-input" style="margin:0 auto;width:85%;border-radius:10px;">
      `,
      showCancelButton: true,
      confirmButtonColor: "#00CC99",
      confirmButtonText: "Confirm Payment",
      preConfirm: () => {
        const val = Number(document.getElementById("numberInput")?.value);
        if (!val || val <= 0) {
          Swal.showValidationMessage("Enter a valid payment amount");
          return false;
        }
        if (val > invoice?.dueAmount) {
          Swal.showValidationMessage("Amount cannot exceed remaining due");
          return false;
        }
        return val;
      },
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      const res = await apiFetch(`/invoice/status/${invoiceId}`, {
        method: "POST",
        body: JSON.stringify({ paidAmount: result.value }),
      });
      if (res.status === "success") {
        toast.success(res.message);
        setRefetch((r) => !r);
      } else {
        toast.error(res.error || "Payment failed");
      }
    });
  };

  if (loading) return <Spinner fullScreen={qr} bg={qr} label="Loading invoice..." />;
  if (!invoice) {
    return (
      <div className="p-10 text-center">
        <h2 className="text-xl font-bold text-slate-800">Invoice Not Found</h2>
      </div>
    );
  }

  const isPaid = Number(invoice.dueAmount) === 0;
  const qrUrl = `${window.location.origin}/qr/payment/invoice/${invoice._id}`;

  return (
    <div className={qr ? "min-h-screen bg-slate-100 py-6 px-3 sm:px-6" : ""}>
      <div className="max-w-4xl mx-auto space-y-5">
        {!qr ? (
          <PageHeader
            title={pcView ? "PC Commission Invoice" : "Invoice Receipt"}
            subtitle={`Invoice ${invoice.serialId} • ${formatDate(invoice.createdAt)}`}
            backTo={pcView ? "/pc" : "/allinvoice"}
            backLabel={pcView ? "Back to Referral Partners" : "Back to Invoices"}
            actions={
              <>
                {!isPaid && (
                  <button
                    type="button"
                    onClick={handleStatusUpdate}
                    className="hms-btn-primary text-xs"
                  >
                    <FaMoneyBillWave className="w-3.5 h-3.5" />
                    Record Payment
                  </button>
                )}
                <Link
                  to={`/qr/payment/invoice/${invoice._id}`}
                  className="hms-btn-outline text-xs"
                >
                  <FiExternalLink className="w-3.5 h-3.5" />
                  Public QR View
                </Link>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="hms-btn-dark text-xs"
                >
                  <FaPrint className="w-3.5 h-3.5" />
                  Print Receipt
                </button>
              </>
            }
          />
        ) : (
          <div className="flex items-center justify-between gap-2 no-print">
            <div className="inline-flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-tahiti-darkGreen text-emerald-400 flex items-center justify-center">
                <FaHeartbeat className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-tahiti-darkGreen">
                UNIECH <span className="text-emerald-600">HMS</span> — Verified Receipt
              </span>
            </div>
            <button
              type="button"
              onClick={handlePrint}
              className="hms-btn-dark text-xs py-2"
            >
              <FaPrint className="w-3.5 h-3.5" /> Print
            </button>
          </div>
        )}

        {/* Printable Invoice Card */}
        <div
          ref={componentRef}
          className="hms-card p-5 sm:p-8 bg-white space-y-6"
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-emerald-500 pb-5">
            <div>
              <h2 className="text-2xl font-extrabold text-tahiti-darkGreen">
                <span className="text-emerald-600">UNIECH</span> HMS
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Multi-Specialty Hospital & Diagnostic Center
              </p>
              <div className="mt-3">
                <StatusBadge variant={isPaid ? "success" : "danger"} dot>
                  {isPaid ? "Paid in Full" : `Balance Due: ${formatCurrency(invoice.dueAmount)}`}
                </StatusBadge>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="sm:text-right text-xs space-y-1">
                <p className="font-mono text-sm font-extrabold text-slate-900">
                  {invoice.serialId}
                </p>
                <p className="text-slate-500">
                  Issued: <strong className="text-slate-700">{formatDate(invoice.createdAt)}</strong>
                </p>
                <p className="text-slate-500">
                  Updated: <strong className="text-slate-700">{formatDate(invoice.updatedAt)}</strong>
                </p>
              </div>
              <div className="p-1.5 rounded-xl border border-slate-200 bg-white shrink-0">
                <QRCode value={qrUrl} size={68} />
              </div>
            </div>
          </div>

          {/* Billing Parties */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Billed To (Patient)
              </p>
              <p className="text-base font-bold text-slate-900">
                {invoice?.patient?.name}
              </p>
              <p className="text-slate-600">
                Patient ID:{" "}
                <strong className="font-mono">{invoice?.patient?.serialId}</strong>
              </p>
              <p className="text-slate-600">Phone: {invoice?.patient?.phone}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Issued By
              </p>
              <p className="text-base font-bold text-slate-900">
                {invoice?.createdBy?.firstName} {invoice?.createdBy?.lastName}
              </p>
              <p className="text-slate-600 capitalize">
                Role: {invoice?.createdBy?.role}
              </p>
              <p className="text-slate-600">{invoice?.createdBy?.email}</p>
            </div>
          </div>

          {/* Line Items Table (Proper thead + tbody!) */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Service / Item</th>
                  {!qr && (
                    <th className="py-3 px-4 text-center print:hidden">
                      PC Commission
                    </th>
                  )}
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(invoice?.tests || []).map((test) => (
                  <tr key={test._id}>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      {test.name}
                    </td>
                    {!qr && (
                      <td className="py-3 px-4 text-center text-slate-500 print:hidden">
                        {formatCurrency(Math.ceil((test.charge * test.pcRate) / 100))}
                      </td>
                    )}
                    <td className="py-3 px-4 text-right font-semibold text-slate-900">
                      {formatCurrency(test.charge)}
                    </td>
                  </tr>
                ))}

                {invoice?.bedding?.days > 0 && (
                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      Bedding Charge —{" "}
                      <strong>{invoice?.bedding?.bed?.name || "Ward"}</strong> (
                      {invoice.bedding.days} days)
                    </td>
                    {!qr && (
                      <td className="py-3 px-4 text-center text-slate-400 print:hidden">
                        —
                      </td>
                    )}
                    <td className="py-3 px-4 text-right font-semibold text-slate-900">
                      {formatCurrency(invoice.bedding.charge)}
                    </td>
                  </tr>
                )}

                {invoice?.medicineCharge > 0 && (
                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      Medicine Charge
                    </td>
                    {!qr && (
                      <td className="py-3 px-4 text-center text-slate-400 print:hidden">
                        —
                      </td>
                    )}
                    <td className="py-3 px-4 text-right font-semibold text-slate-900">
                      {formatCurrency(invoice.medicineCharge)}
                    </td>
                  </tr>
                )}

                {invoice?.serviceCharge > 0 && (
                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      Service Charge
                    </td>
                    {!qr && (
                      <td className="py-3 px-4 text-center text-slate-400 print:hidden">
                        —
                      </td>
                    )}
                    <td className="py-3 px-4 text-right font-semibold text-slate-900">
                      {formatCurrency(invoice.serviceCharge)}
                    </td>
                  </tr>
                )}

                {(invoice?.otherCharges || [])
                  .filter((c) => c.name && c.amount)
                  .map((charge) => (
                    <tr key={charge._id}>
                      <td className="py-3 px-4 font-medium text-slate-800">
                        {charge.name}
                      </td>
                      {!qr && (
                        <td className="py-3 px-4 text-center text-slate-400 print:hidden">
                          —
                        </td>
                      )}
                      <td className="py-3 px-4 text-right font-semibold text-slate-900">
                        {formatCurrency(charge.amount)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* Totals Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div className="text-xs text-slate-500 space-y-1">
              {invoice?.referredBy && (
                <p>
                  Referral Partner:{" "}
                  <strong className="text-slate-700">{invoice.referredBy.name}</strong>
                </p>
              )}
              {!qr && (
                <p className="print:hidden">
                  Total PC Commission:{" "}
                  <strong className="text-slate-700">
                    {formatCurrency(invoice.total_PC_Commission)}
                  </strong>
                </p>
              )}
              {isPaid && (
                <p className="inline-flex items-center gap-1.5 text-emerald-600 font-bold pt-2">
                  <FaCheckCircle /> Payment Settled — Thank You!
                </p>
              )}
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Sub-Total</span>
                <span className="font-semibold">{formatCurrency(invoice.sub_total)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>VAT (+{invoice?.VAT?.vatPercentage || 0}%)</span>
                <span className="font-semibold">
                  {formatCurrency(invoice?.VAT?.vatAmount)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Discount</span>
                <span className="font-semibold text-rose-600">
                  -{formatCurrency(invoice.discount)}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-extrabold text-slate-900">
                <span>Grand Total</span>
                <span>{formatCurrency(invoice.grand_total)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Paid Amount</span>
                <span>{formatCurrency(invoice.paidAmount)}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span className="text-slate-500">Payment Due</span>
                <span className={isPaid ? "text-emerald-600" : "text-rose-600"}>
                  {formatCurrency(invoice.dueAmount)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePage;
