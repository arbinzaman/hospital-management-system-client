import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaFileDownload, FaEye } from "react-icons/fa";
import { saveAs } from "file-saver";
import { toast } from "react-toastify";
import formatDate from "../../../../utils/formatDate";
import StatusBadge from "../../../Shared/StatusBadge";

const PatientReports = ({ reports = [], qr = false }) => {
  const [downloadingId, setDownloadingId] = useState(null);

  const handleDownload = async (report) => {
    if (!report?.file_url) return;
    setDownloadingId(report._id);
    try {
      const response = await fetch(report.file_url);
      const blob = await response.blob();
      const safeName = (report?.category?.name || "lab-report").replace(/\s+/g, "-");
      saveAs(blob, `${safeName}-${report.serialId}.pdf`);
    } catch {
      toast.error("Unable to download report PDF.");
    } finally {
      setDownloadingId(null);
    }
  };

  if (!reports.length) {
    return (
      <p className="text-sm text-slate-500 text-center py-8">
        No diagnostic lab reports recorded for this patient yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <th className="py-2.5 px-2.5 sm:px-3 hidden sm:table-cell">Serial</th>
            <th className="py-2.5 px-2.5 sm:px-3">Test Name</th>
            <th className="py-2.5 px-2.5 sm:px-3 hidden md:table-cell">Date</th>
            <th className="py-2.5 px-2.5 sm:px-3 hidden sm:table-cell">Status</th>
            <th className="py-2.5 px-2.5 sm:px-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
          {reports.map((report) => (
            <tr key={report._id} className="hover:bg-slate-50/70">
              <td className="py-3 px-2.5 sm:px-3 font-mono text-xs font-semibold text-slate-600 hidden sm:table-cell whitespace-nowrap">
                #{report.serialId}
              </td>
              <td className="py-3 px-2.5 sm:px-3 min-w-0">
                <p className="font-semibold text-slate-800">
                  {report?.category?.name || "Diagnostic Test"}
                </p>
                <div className="flex items-center gap-1.5 mt-1 sm:hidden">
                  <span className="font-mono text-[11px] text-slate-400">
                    #{report.serialId}
                  </span>
                  <StatusBadge
                    variant={report.available ? "success" : "warning"}
                    dot
                  >
                    {report.available ? "Ready" : "Pending"}
                  </StatusBadge>
                </div>
              </td>
              <td className="py-3 px-2.5 sm:px-3 text-xs text-slate-500 hidden md:table-cell whitespace-nowrap">
                {formatDate(report.createdAt)}
              </td>
              <td className="py-3 px-2.5 sm:px-3 hidden sm:table-cell whitespace-nowrap">
                <StatusBadge
                  variant={report.available ? "success" : "warning"}
                  dot
                >
                  {report.available ? "Ready" : "Pending"}
                </StatusBadge>
              </td>
              <td className="py-3 px-2.5 sm:px-3 text-right whitespace-nowrap">
                {qr ? (
                  report.file_url ? (
                    <button
                      type="button"
                      disabled={downloadingId === report._id}
                      onClick={() => handleDownload(report)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white text-xs font-semibold transition"
                    >
                      <FaFileDownload className="w-3.5 h-3.5" />
                      {downloadingId === report._id ? "..." : "PDF"}
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">
                      {report.available ? "Ready at Desk" : "In Lab"}
                    </span>
                  )
                ) : (
                  <Link
                    to={`/testDetails/${report._id}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white text-xs font-semibold transition"
                  >
                    <FaEye className="w-3.5 h-3.5" />
                    View
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PatientReports;
