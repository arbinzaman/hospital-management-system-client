import React from "react";

const DescDetails = ({ test }) => {
  if (test?.file_url) {
    return (
      <div className="rounded-xl overflow-hidden border border-slate-200">
        <iframe
          title="Uploaded Radiology Report"
          className="w-full h-[520px] sm:h-[640px]"
          src={test.file_url}
        />
      </div>
    );
  }

  if (!test?.remarks && !test?.image_url) {
    return (
      <p className="text-center text-sm text-slate-500 py-8">
        Report findings are not available yet. Use &ldquo;Update Results&rdquo; to author the report.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start p-4 rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div
        className={`${
          test?.image_url ? "md:col-span-7" : "md:col-span-12"
        } prose prose-sm max-w-none text-slate-800 leading-relaxed space-y-2`}
        dangerouslySetInnerHTML={{ __html: test?.remarks || "" }}
      />
      {test?.image_url && (
        <div className="md:col-span-5">
          <img
            className="w-full rounded-xl border border-slate-200 shadow-sm object-cover"
            src={test.image_url}
            alt="Diagnostic Imaging Attachment"
          />
        </div>
      )}
    </div>
  );
};

export default DescDetails;
