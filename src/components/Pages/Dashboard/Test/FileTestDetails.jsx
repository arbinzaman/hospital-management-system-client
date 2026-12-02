import React from "react";

const FileTestDetails = ({ test }) => {
  if (!test?.file_url) {
    return (
      <p className="text-center text-sm text-slate-500 py-8">
        PDF report has not been uploaded yet. Click &ldquo;Update Results&rdquo; to attach a PDF report.
      </p>
    );
  }

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
      <iframe
        title="Diagnostic PDF Report"
        className="w-full h-[520px] sm:h-[680px]"
        src={test.file_url}
      />
    </div>
  );
};

export default FileTestDetails;
