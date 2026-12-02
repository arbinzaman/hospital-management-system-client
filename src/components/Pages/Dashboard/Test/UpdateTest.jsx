import React, { useEffect, useState } from "react";
import { FaFileUpload, FaSave, FaUndo } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import formatDate from "../../../../utils/formatDate";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import RichTextUpdate from "./RichTextUpdate";
import { apiFetch } from "../../../../services/api";

const UpdateTest = () => {
  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resultsMap, setResultsMap] = useState({});
  const [fileUpToggle, setFileUpToggle] = useState(false);
  const [pdfFile, setPdfFile] = useState(null);
  const [fileUrl, setFileUrl] = useState("");

  const navigate = useNavigate();
  const { testId } = useParams();

  useEffect(() => {
    let active = true;
    const loadTest = async () => {
      setLoading(true);
      try {
        const res = await apiFetch(`/test/${testId}`);
        if (active && res?.status === "success" && res?.data) {
          setTest(res.data);
          const initialMap = {};
          (res.data.results || []).forEach((r) => {
            initialMap[r._id] = r.result || "";
          });
          setResultsMap(initialMap);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadTest();
    return () => {
      active = false;
    };
  }, [testId]);

  useEffect(() => {
    return () => {
      if (fileUrl) URL.revokeObjectURL(fileUrl);
    };
  }, [fileUrl]);

  const selectFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setPdfFile(file);
    setFileUrl(URL.createObjectURL(file));
  };

  const handleMainSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const results = Object.entries(resultsMap).map(([id, value]) => ({
      testId: id,
      value,
    }));

    try {
      const result = await apiFetch(`/test/${testId}`, {
        method: "PATCH",
        body: JSON.stringify({
          type: test?.category?.type || "main",
          results,
        }),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate(`/testDetails/${testId}`);
      } else {
        toast.error(result.error || "Unable to save results");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async () => {
    if (!pdfFile) {
      toast.error("Please select a PDF report file first.");
      return;
    }
    Swal.fire({
      title: "Uploading Report PDF...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const formData = new FormData();
    formData.append("pdf", pdfFile, pdfFile.name);

    try {
      const result = await apiFetch(`/test/upload/${testId}`, {
        method: "POST",
        body: formData,
      });
      Swal.close();
      if (result.status === "success") {
        toast.success(result.message);
        navigate(`/testDetails/${testId}`);
      } else {
        toast.error(result.error || "File upload failed.");
      }
    } catch (err) {
      Swal.close();
      toast.error(err.message || "File upload failed.");
    }
  };

  if (loading) return <Spinner label="Loading test sheet..." />;
  if (!test) return null;

  const isFileMode = test?.category?.type === "file" || fileUpToggle;

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Update Lab Results"
        subtitle={`Report #${test.serialId} • ${test?.category?.name}`}
        backTo={`/testDetails/${testId}`}
        backLabel="Back to Report"
      />

      <div className="hms-card p-5 sm:p-8 space-y-6">
        {/* Patient Metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm">
          <div className="space-y-1">
            <p className="text-slate-500">
              Patient: <strong className="text-slate-900">{test?.patient?.name}</strong>
            </p>
            <p className="text-slate-500">
              Referred By:{" "}
              <strong className="text-slate-800">
                {test?.invoiceId?.referredBy?.name || "Self"}
              </strong>
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-slate-500">
              Nature:{" "}
              <strong className="capitalize text-slate-900">
                {test?.category?.nature || "N/A"}
              </strong>
            </p>
            <p className="text-slate-500">
              Receiving Date:{" "}
              <strong className="text-slate-800">{formatDate(test?.createdAt)}</strong>
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-slate-500">
              Age / Sex:{" "}
              <strong className="text-slate-900">
                {test?.patient?.age} yrs • {test?.patient?.gender}
              </strong>
            </p>
          </div>
        </div>

        {/* Rich Text Mode */}
        {test?.category?.type === "description" && !fileUpToggle && (
          <div className="space-y-4">
            <RichTextUpdate id={testId} initialTest={test} />
            <div className="pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setFileUpToggle(true)}
                className="hms-btn-outline text-xs"
              >
                <FaFileUpload className="w-3.5 h-3.5" />
                Upload PDF Report Instead
              </button>
            </div>
          </div>
        )}

        {/* Structured Parameter Table Mode */}
        {test?.category?.type === "main" && !fileUpToggle && (
          <form onSubmit={handleMainSubmit} className="space-y-5">
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
                    <th className="py-3 px-4">Test Parameter</th>
                    <th className="py-3 px-4">Observed Result</th>
                    <th className="py-3 px-4 text-right">Reference Range</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {(test?.results || []).map((row) => (
                    <tr key={row._id}>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {row?.test?.name}
                      </td>
                      <td className="py-2.5 px-4">
                        <input
                          type="text"
                          value={resultsMap[row._id] ?? ""}
                          onChange={(e) =>
                            setResultsMap((prev) => ({
                              ...prev,
                              [row._id]: e.target.value,
                            }))
                          }
                          placeholder="Enter clinical result..."
                          className="hms-input py-1.5 text-sm"
                        />
                      </td>
                      <td className="py-3 px-4 text-right text-xs font-mono text-slate-500">
                        {row?.test?.normalValue || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setFileUpToggle(true)}
                className="hms-btn-outline text-xs"
              >
                <FaFileUpload className="w-3.5 h-3.5" />
                Upload PDF Instead
              </button>
              <button type="submit" disabled={saving} className="hms-btn-primary">
                <FaSave className="w-4 h-4" />
                {saving ? "Publishing..." : "Publish Results"}
              </button>
            </div>
          </form>
        )}

        {/* PDF File Upload Mode */}
        {isFileMode && (
          <div className="space-y-5">
            {fileUrl ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm">
                  <span className="font-semibold text-emerald-900 truncate">
                    Preview: {pdfFile?.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(fileUrl);
                      setFileUrl("");
                      setPdfFile(null);
                    }}
                    className="text-rose-600 font-bold hover:underline"
                  >
                    Remove File
                  </button>
                </div>
                <iframe
                  title="PDF Preview"
                  className="w-full h-[460px] rounded-xl border border-slate-200"
                  src={fileUrl}
                />
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleFileUpload}
                    className="hms-btn-primary"
                  >
                    <FaFileUpload className="w-4 h-4" />
                    Confirm & Publish PDF
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center bg-slate-50/50 space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <FaFileUpload className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Upload Diagnostic Report (PDF)
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Select a PDF file from your device to attach to Report #{test.serialId}
                  </p>
                </div>
                <div className="flex justify-center gap-3 flex-wrap">
                  {test?.category?.type !== "file" && (
                    <button
                      type="button"
                      onClick={() => setFileUpToggle(false)}
                      className="hms-btn-outline text-xs"
                    >
                      <FaUndo className="w-3.5 h-3.5" />
                      Back to Editor
                    </button>
                  )}
                  <label htmlFor="file-upload" className="hms-btn-primary text-xs">
                    <FaFileUpload className="w-3.5 h-3.5" />
                    Choose PDF File
                  </label>
                  <input
                    id="file-upload"
                    type="file"
                    onChange={selectFile}
                    className="hidden"
                    accept="application/pdf"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UpdateTest;
