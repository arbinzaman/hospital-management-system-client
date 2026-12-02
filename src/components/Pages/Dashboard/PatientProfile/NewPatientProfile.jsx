import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import QRCode from "react-qr-code";
import { useReactToPrint } from "react-to-print";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import {
  FaBed,
  FaCalendarPlus,
  FaFileInvoiceDollar,
  FaHeartbeat,
  FaPhoneAlt,
  FaPrint,
  FaQrcode,
  FaUserShield,
} from "react-icons/fa";
import { FiArrowLeft, FiExternalLink, FiMapPin } from "react-icons/fi";
import PatientReports from "./PatientReports";
import PatientPresciption from "./PatientPresciption";
import Spinner from "../../../Shared/Spinner";
import Avatar from "../../../Shared/Avatar";
import StatusBadge from "../../../Shared/StatusBadge";
import formatDate from "../../../../utils/formatDate";
import { apiFetch } from "../../../../services/api";

const NewPatientProfile = ({ qr = false }) => {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("reports");
  const [discharging, setDischarging] = useState(false);

  const printCardRef = useRef(null);
  const handlePrint = useReactToPrint({
    content: () => printCardRef.current,
    documentTitle: `UNIECH-HMS-PatientCard-${patient?.serialId || id}`,
  });

  const loadPatient = useCallback(async () => {
    setLoading(true);
    try {
      const endpoint = qr ? `/patient/qr/${id}` : `/patient/${id}`;
      const res = await apiFetch(endpoint);
      if (res?.status === "success") {
        setPatient(res.data);
      } else {
        toast.error(res?.error || "Patient not found");
      }
    } catch (err) {
      toast.error(err.message || "Failed to load patient profile");
    } finally {
      setLoading(false);
    }
  }, [id, qr]);

  useEffect(() => {
    loadPatient();
  }, [loadPatient]);

  const handleDischarge = (bedObj) => {
    const bedId = typeof bedObj === "string" ? bedObj : bedObj?._id;
    Swal.fire({
      title: "Discharge Patient?",
      text: `Release ${patient?.name} from ${bedObj?.name || "current bed"}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#00CC99",
      confirmButtonText: "Confirm Discharge",
    }).then(async (res) => {
      if (!res.isConfirmed) return;
      setDischarging(true);
      try {
        const result = await apiFetch(`/bed/unassign/${bedId}`, {
          method: "PATCH",
          body: JSON.stringify({ patient: id }),
        });
        if (result.status === "success") {
          toast.success(result.message);
          loadPatient();
        } else {
          toast.error(result.error || "Discharge failed");
        }
      } finally {
        setDischarging(false);
      }
    });
  };

  if (loading) return <Spinner fullScreen bg label="Loading patient profile..." />;

  if (!patient) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-slate-800">Patient Record Not Found</h2>
        <Link to="/patients" className="hms-btn-dark mt-4">
          <FiArrowLeft className="w-4 h-4" /> Back to Patients
        </Link>
      </div>
    );
  }

  const qrUrl = `${window.location.origin}/qr/newpatientprofile/${patient._id}`;
  const appointments = patient.appointments || [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-tahiti-darkGreen via-[#19382e] to-slate-900 py-5 px-3 sm:px-6 lg:px-10">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          {!qr ? (
            <Link
              to="/patients"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-200 hover:text-white transition"
            >
              <FiArrowLeft className="w-4 h-4" />
              Back to Patients
            </Link>
          ) : (
            <div className="inline-flex items-center gap-2.5 text-white">
              <div className="w-8 h-8 rounded-lg bg-emerald-400 text-tahiti-darkGreen flex items-center justify-center">
                <FaHeartbeat className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-extrabold leading-none">
                  <span className="text-emerald-400">UNIECH</span> HMS
                </p>
                <p className="text-[11px] text-emerald-200/80">
                  Public QR Patient Portal
                </p>
              </div>
            </div>
          )}

          {!qr && (
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to={`/appointment/${patient._id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-tahiti-darkGreen font-bold text-xs transition"
              >
                <FaCalendarPlus className="w-3.5 h-3.5" />
                Book Appointment
              </Link>
              <Link
                to={`/createinvoice/${patient._id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 font-semibold text-xs transition"
              >
                <FaFileInvoiceDollar className="w-3.5 h-3.5" />
                New Invoice
              </Link>
              {patient.admitted ? (
                <button
                  type="button"
                  disabled={discharging}
                  onClick={() => handleDischarge(patient.bed)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs transition"
                >
                  <FaBed className="w-3.5 h-3.5" />
                  {discharging ? "Discharging..." : "Discharge"}
                </button>
              ) : (
                <Link
                  to={`/admit/${patient._id}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold text-xs transition"
                >
                  <FaBed className="w-3.5 h-3.5" />
                  Admit Bed
                </Link>
              )}
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 font-semibold text-xs transition"
              >
                <FaPrint className="w-3.5 h-3.5" />
                Print QR Card
              </button>
            </div>
          )}
        </div>

        {/* Main Content Card Grid */}
        <div className="bg-slate-50 rounded-3xl p-4 sm:p-6 lg:p-8 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Patient Identity + Emergency + QR */}
          <div className="lg:col-span-5 space-y-5">
            {/* Identity Card */}
            <div className="hms-card p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <Avatar name={patient.name} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 capitalize truncate">
                      {patient.name}
                    </h1>
                    <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      {patient.bloodGroup || "N/A"}
                    </span>
                  </div>
                  <p className="font-mono text-xs font-semibold text-emerald-700 mt-1">
                    ID: {patient.serialId}
                  </p>
                  <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                    <StatusBadge
                      variant={patient.admitted ? "info" : "success"}
                      dot
                    >
                      {patient.admitted
                        ? `Admitted • ${patient.bed?.name || "Ward"}`
                        : "Outpatient"}
                    </StatusBadge>
                    <StatusBadge variant="neutral">
                      {patient.age} yrs • {patient.gender}
                    </StatusBadge>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5 text-sm">
                <div className="flex items-center gap-2.5 text-slate-700">
                  <FaPhoneAlt className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="font-medium">{patient.phone}</span>
                </div>
                {patient.address && (
                  <div className="flex items-start gap-2.5 text-slate-600">
                    <FiMapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{patient.address}</span>
                  </div>
                )}
                {patient.admitted && patient.bed && (
                  <div className="p-3 rounded-xl bg-sky-50 border border-sky-200/70 text-xs text-sky-900 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold">{patient.bed.name}</p>
                      <p className="text-sky-700">
                        {patient.bed.category?.name} • {patient.bed.category?.charge}৳/day
                      </p>
                    </div>
                    <FaBed className="w-5 h-5 text-sky-500 shrink-0" />
                  </div>
                )}
              </div>
            </div>

            {/* Emergency Contact + QR Code Card */}
            <div className="hms-card p-5 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-5 flex flex-col items-center">
                  <div className="p-3 bg-white rounded-2xl border-2 border-emerald-100 shadow-sm">
                    <QRCode value={qrUrl} size={126} />
                  </div>
                  <p className="mt-2 text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                    <FaQrcode className="w-3 h-3 text-emerald-500" />
                    Scan for Mobile Portal
                  </p>
                </div>

                <div className="sm:col-span-7 space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                    <FaUserShield className="w-3.5 h-3.5" />
                    Emergency Contact
                  </div>
                  <p className="text-lg font-bold text-slate-900">
                    {patient.emergency_contact?.name || "Not specified"}
                  </p>
                  <p className="text-sm text-slate-600">
                    <span className="font-semibold text-slate-800">Phone:</span>{" "}
                    {patient.emergency_contact?.phone || "N/A"}
                  </p>
                  <p className="text-sm text-slate-600">
                    <span className="font-semibold text-slate-800">Relation:</span>{" "}
                    {patient.emergency_contact?.relation || "N/A"}
                  </p>

                  {!qr && (
                    <div className="pt-2">
                      <Link
                        to={`/qr/newpatientprofile/${patient._id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline"
                      >
                        <span>Open Public QR View</span>
                        <FiExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Tabbed Clinical Records */}
          <div className="lg:col-span-7 hms-card overflow-hidden flex flex-col">
            <div className="px-2 sm:px-6 pt-3 sm:pt-4 border-b border-slate-100 grid grid-cols-3 sm:flex sm:items-center sm:gap-2">
              {[
                { key: "reports", label: "Lab Reports", mobileLabel: "Reports", count: patient.tests?.length || 0 },
                { key: "invoices", label: "Invoices", mobileLabel: "Invoices", count: patient.invoices?.length || 0 },
                { key: "prescriptions", label: "Prescriptions", mobileLabel: "Rx", count: appointments.length },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-2 sm:px-4 py-2.5 text-xs sm:text-sm font-bold border-b-2 transition whitespace-nowrap flex items-center justify-center sm:justify-start gap-1.5 ${
                    activeTab === tab.key
                      ? "border-emerald-500 text-emerald-700"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <span className="sm:hidden">{tab.mobileLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      activeTab === tab.key
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-6 flex-1">
              {activeTab === "reports" && (
                <PatientReports qr={qr} reports={patient.tests || []} />
              )}

              {activeTab === "invoices" && (
                <PatientPresciption qr={qr} invoices={patient.invoices || []} />
              )}

              {activeTab === "prescriptions" && (
                <div className="space-y-4">
                  {appointments.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-8">
                      No consultations or prescriptions recorded yet.
                    </p>
                  ) : (
                    appointments.map((appt) => (
                      <div
                        key={appt._id}
                        className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-mono text-xs font-bold text-emerald-700">
                              {appt.serialId}
                            </p>
                            <p className="text-sm font-bold text-slate-900">
                              {appt.reason}
                            </p>
                            {appt.appointed_to && (
                              <p className="text-xs text-slate-500">
                                {appt.appointed_to.firstName} {appt.appointed_to.lastName}
                                {appt.appointed_to.specialty ? ` • ${appt.appointed_to.specialty}` : ""}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-slate-500">
                              {formatDate(appt.createdAt)}
                            </p>
                            <StatusBadge
                              variant={appt.diagnosis?.length ? "success" : "warning"}
                            >
                              {appt.diagnosis?.length ? "Prescribed" : "Pending Review"}
                            </StatusBadge>
                          </div>
                        </div>

                        {appt.diagnosis?.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              Diagnosis
                            </p>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {appt.diagnosis.map((d, idx) => (
                                <span
                                  key={idx}
                                  className="px-2.5 py-0.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700"
                                >
                                  {d}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {appt.medicines?.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              Rx Medicines
                            </p>
                            <ul className="mt-1 space-y-1">
                              {appt.medicines.map((m, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-center justify-between text-xs bg-white px-3 py-1.5 rounded-lg border border-slate-100"
                                >
                                  <span className="font-semibold text-slate-800">{m.name}</span>
                                  <span className="font-mono text-emerald-700 font-bold">
                                    {m.dosage}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {appt.followUp && (
                          <p className="text-xs text-slate-500">
                            Follow-up Date:{" "}
                            <strong className="text-slate-800">
                              {formatDate(appt.followUp)}
                            </strong>
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Off-screen Printable Patient ID & QR Card */}
      <div className="hidden">
        <div
          ref={printCardRef}
          className="bg-white w-[360px] mx-auto my-6 border-2 border-slate-200 rounded-2xl p-6 text-slate-900"
        >
          <div className="text-center border-b border-dashed border-slate-300 pb-3">
            <h1 className="font-extrabold text-xl text-emerald-700">UNIECH HMS</h1>
            <p className="text-xs text-slate-500">
              Multi-Specialty Hospital & Diagnostic Center
            </p>
            <p className="text-xs text-slate-500">Hotline: +880 1711-000101</p>
          </div>
          <div className="py-4 text-center space-y-1">
            <p className="text-xs uppercase font-bold tracking-wider text-slate-400">
              Patient Medical Identity Card
            </p>
            <h2 className="text-xl font-extrabold capitalize">{patient.name}</h2>
            <p className="font-mono text-sm font-bold text-emerald-700">
              ID: {patient.serialId}
            </p>
            <p className="text-xs text-slate-600">
              {patient.age} yrs • {patient.gender} • Blood: {patient.bloodGroup}
            </p>
            <p className="text-xs text-slate-600">Phone: {patient.phone}</p>
            <div className="flex justify-center pt-3">
              <div className="p-2 border rounded-xl">
                <QRCode value={qrUrl} size={132} />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 pt-2">
              Scan to access lab reports & billing receipts
            </p>
          </div>
          <div className="border-t border-dashed border-slate-300 pt-3 text-center">
            <p className="font-bold text-xs text-slate-700">
              Thank You For Trusting UNIECH HMS
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewPatientProfile;
