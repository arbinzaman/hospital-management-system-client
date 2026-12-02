import React from "react";
import StatusBadge from "../../../Shared/StatusBadge";

const MainTestDetails = ({ test }) => {
  if (test?.file_url) {
    return (
      <div className="rounded-xl overflow-hidden border border-slate-200">
        <iframe
          title="Uploaded Lab Report"
          className="w-full h-[520px] sm:h-[640px]"
          src={test.file_url}
        />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
            <th className="py-3 px-4">Parameter</th>
            <th className="py-3 px-4 text-center">Observed Result</th>
            <th className="py-3 px-4 text-right">Reference Range</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {(test?.results || []).map((row) => (
            <tr key={row._id} className="hover:bg-slate-50/70">
              <td className="py-3 px-4 font-semibold text-slate-800">
                {row?.test?.name}
              </td>
              <td className="py-3 px-4 text-center">
                {row?.result ? (
                  <span className="font-bold text-slate-900">{row.result}</span>
                ) : (
                  <StatusBadge variant="warning">Pending</StatusBadge>
                )}
              </td>
              <td className="py-3 px-4 text-right text-xs text-slate-500 font-mono">
                {row?.test?.normalValue || "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MainTestDetails;
