import React, { useEffect, useState } from "react";
import { FiDownload, FiExternalLink, FiFileText } from "react-icons/fi";

const FileTestDetails = ({ test }) => {
  const [blobUrl, setBlobUrl] = useState("");

  useEffect(() => {
    let created = "";
    const raw = test?.file_url || "";
    if (!raw) {
      setBlobUrl("");
      return;
    }

    if (raw.startsWith("data:application/pdf")) {
      try {
        const base64 = raw.split(",")[1];
        const binStr = atob(base64);
        const bytes = new Uint8Array(binStr.length);
        for (let i = 0; i < binStr.length; i += 1) {
          bytes[i] = binStr.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: "application/pdf" });
        created = URL.createObjectURL(blob);
        setBlobUrl(created);
      } catch {
        setBlobUrl(raw);
      }
    } else {
      setBlobUrl(raw);
    }

    return () => {
      if (created) URL.revokeObjectURL(created);
    };
  }, [test?.file_url]);

  if (!test?.file_url) {
    return (
      <p className="text-center text-sm text-slate-500 py-8">
        PDF report has not been uploaded yet. Click &ldquo;Update Results&rdquo; to attach a PDF report.
      </p>
    );
  }

  const iframeSrc = blobUrl
    ? `${blobUrl}#toolbar=0&navpanes=0&view=FitH`
    : `${test.file_url}#toolbar=0&navpanes=0&view=FitH`;

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
      <div className="px-4 py-2.5 bg-slate-100/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 no-print">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <FiFileText className="w-4 h-4 text-emerald-600" />
          <span>Attached Clinical PDF Report</span>
        </div>
        <div className="flex items-center gap-2">
          {blobUrl && (
            <a
              href={blobUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700 transition"
            >
              <FiExternalLink className="w-3.5 h-3.5" />
              Open Full PDF
            </a>
          )}
          <a
            href={blobUrl || test.file_url}
            download={`Report-${test?.serialId || "lab"}.pdf`}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
          >
            <FiDownload className="w-3.5 h-3.5" />
            Save PDF
          </a>
        </div>
      </div>
      <iframe
        title="Diagnostic PDF Report"
        className="w-full h-[520px] sm:h-[680px] bg-slate-100"
        src={iframeSrc}
      />
    </div>
  );
};

export default FileTestDetails;
