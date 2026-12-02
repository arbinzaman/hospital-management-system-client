import React, { useEffect, useRef, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useReactToPrint } from "react-to-print";
import { FaDownload, FaEdit, FaPrint } from "react-icons/fa";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import formatDate from "../../../../utils/formatDate";
import MainTestDetails from "./MainTestDetails";
import DescDetails from "./DescDetails";
import FileTestDetails from "./FileTestDetails";
import { apiFetch } from "../../../../services/api";

const TestDetails = () => {
  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const { testId } = useParams();
  const reportRef = useRef(null);

  const handlePrint = useReactToPrint({
    content: () => reportRef.current,
    documentTitle: `UNIECH-HMS-LabReport-${test?.serialId || testId}`,
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const result = await apiFetch(`/test/${testId}`);
        if (active) {
          if (result.status === "success") {
            setTest(result.data);
          } else {
            toast.error(result.error || "Test not found");
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [testId]);

  const handleDownload = async () => {
    setDownloading(true);
    const patientName = (test?.patient?.name || "Patient").replace(/\s+/g, "-");
    const testName = (test?.category?.name || "Report").replace(/\s+/g, "-");

    try {
      if (test?.file_url) {
        const response = await fetch(test.file_url);
        const fileBlob = await response.blob();
        saveAs(fileBlob, `${patientName}-${testName}-report.pdf`);
      } else if (reportRef.current) {
        const canvas = await html2canvas(reportRef.current, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
        });
        const imgData = canvas.toDataURL("image/png");
        const doc = new jsPDF("p", "mm", "a4");
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 10;
        const imgWidth = pageWidth - margin * 2;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        doc.addImage(imgData, "PNG", margin, margin, imgWidth, imgHeight);
        doc.save(`${patientName}-${testName}-report.pdf`);
      }
    } catch {
      toast.error("Unable to generate PDF report.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <Spinner label="Loading clinical report..." />;
  if (!test) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Laboratory Report"
        subtitle={`Serial #${test.serialId} • ${test?.category?.name}`}
        backTo="/tests"
        backLabel="Back to Lab Tests"
        actions={
          <>
            <NavLink to={`/test/${testId}`} className="hms-btn-primary text-xs">
              <FaEdit className="w-3.5 h-3.5" />
              Update Results
            </NavLink>
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownload}
              className="hms-btn-dark text-xs"
            >
              <FaDownload className="w-3.5 h-3.5" />
              {downloading ? "Exporting..." : "Download PDF"}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="hms-btn-outline text-xs"
            >
              <FaPrint className="w-3.5 h-3.5" />
              Print
            </button>
          </>
        }
      />

      <div className="hms-card p-5 sm:p-8 bg-white" id="report" ref={reportRef}>
        {/* Clinical Letterhead */}
        <div className="border-b-2 border-emerald-500 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-tahiti-darkGreen">
              <span className="text-emerald-600">UNIECH</span> HMS Diagnostics
            </h2>
            <p className="text-xs text-slate-500">
              Accredited Clinical Pathology & Imaging Division
            </p>
          </div>
          <div className="sm:text-right text-xs text-slate-500">
            <p className="font-mono font-bold text-slate-800">
              Report #{test.serialId}
            </p>
            <p>Receiving Date: {formatDate(test.createdAt)}</p>
          </div>
        </div>

        {/* Patient & Specimen Meta */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80 mb-6 text-xs sm:text-sm">
          <div className="space-y-1">
            <p className="text-slate-500">
              Patient:{" "}
              <strong className="text-slate-900">{test?.patient?.name}</strong>
            </p>
            <p className="text-slate-500">
              Patient ID:{" "}
              <strong className="font-mono text-slate-800">
                {test?.patient?.serialId}
              </strong>
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-slate-500">
              Specimen:{" "}
              <strong className="capitalize text-slate-900">
                {test?.category?.nature || "N/A"}
              </strong>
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
              Age:{" "}
              <strong className="text-slate-900">
                {test?.patient?.age} years
              </strong>
            </p>
            <p className="text-slate-500">
              Gender:{" "}
              <strong className="text-slate-900">{test?.patient?.gender}</strong>
            </p>
          </div>
        </div>

        <h3 className="text-lg sm:text-xl font-extrabold text-center text-tahiti-darkGreen mb-5 pb-2 border-b border-slate-100">
          {test?.category?.name}
        </h3>

        {test?.category?.type === "main" && <MainTestDetails test={test} />}
        {test?.category?.type === "description" && <DescDetails test={test} />}
        {test?.category?.type === "file" && <FileTestDetails test={test} />}
      </div>
    </div>
  );
};

export default TestDetails;
