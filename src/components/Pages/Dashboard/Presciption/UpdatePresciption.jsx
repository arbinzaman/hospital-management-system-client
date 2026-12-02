import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useReactToPrint } from "react-to-print";
import { FaPlus, FaPrint, FaSave } from "react-icons/fa";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import formatDate from "../../../../utils/formatDate";
import { apiFetch } from "../../../../services/api";
import { useAuth } from "../../../../context/AuthContext";

const DOSAGE_OPTIONS = ["1-0-1", "1-1-1", "1-0-0", "0-1-0", "0-0-1", "1-1-0", "0-1-1"];

const UpdatePresciption = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useAuth();
  const printRef = useRef(null);

  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [appointment, setAppointment] = useState(null);

  const [diagnosis, setDiagnosis] = useState([]);
  const [diagnosisInput, setDiagnosisInput] = useState("");
  const [tests, setTests] = useState([]);
  const [testInput, setTestInput] = useState("");
  const [medicines, setMedicines] = useState([]);
  const [medName, setMedName] = useState("");
  const [medDosage, setMedDosage] = useState("1-0-1");
  const [followUp, setFollowUp] = useState("");
  const [medError, setMedError] = useState("");

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: `UNIECH-HMS-Prescription-${appointment?.serialId || id}`,
  });

  useEffect(() => {
    let active = true;
    const loadAppt = async () => {
      setFetching(true);
      try {
        const res = await apiFetch(`/appointment/${id}`);
        if (active && res?.status === "success" && res?.data) {
          const data = res.data;
          setAppointment(data);
          setDiagnosis(data.diagnosis || []);
          setTests(data.tests || []);
          setMedicines(data.medicines || []);
          if (data.followUp) {
            setFollowUp(new Date(data.followUp).toISOString().split("T")[0]);
          }
        }
      } finally {
        if (active) setFetching(false);
      }
    };
    loadAppt();
    return () => {
      active = false;
    };
  }, [id]);

  const addDiagnosis = () => {
    const v = diagnosisInput.trim();
    if (!v) return;
    setDiagnosis((prev) => [...prev, v]);
    setDiagnosisInput("");
  };

  const addTest = () => {
    const v = testInput.trim();
    if (!v) return;
    setTests((prev) => [...prev, v]);
    setTestInput("");
  };

  const addMedicine = () => {
    setMedError("");
    const name = medName.trim();
    if (!name) return setMedError("Please enter a medicine name.");
    if (!medDosage) return setMedError("Please select a dosage schedule.");
    setMedicines((prev) => [...prev, { name, dosage: medDosage }]);
    setMedName("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    Swal.fire({
      title: "Save Prescription?",
      text: "This updates the patient's digital prescription record immediately.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#00CC99",
      confirmButtonText: "Save Prescription",
    }).then(async (res) => {
      if (!res.isConfirmed) return;
      setSaving(true);
      try {
        const result = await apiFetch(`/appointment/${id}`, {
          method: "POST",
          body: JSON.stringify({ diagnosis, tests, medicines, followUp }),
        });
        if (result.status === "success") {
          toast.success(result.message);
          setAppointment(result.data || appointment);
        } else {
          toast.error(result.error || "Failed to save prescription.");
        }
      } catch (err) {
        toast.error(err.message || "Error saving prescription.");
      } finally {
        setSaving(false);
      }
    });
  };

  if (fetching) return <Spinner label="Loading prescription..." />;

  const backPath = role === "doctor" ? "/myappointment" : "/appointment";

  return (
    <div className="max-w-5xl mx-auto">
      <PageHeader
        title="Digital Prescription"
        subtitle={
          appointment
            ? `${appointment.serialId} • ${appointment.patient?.name} (${appointment.patient?.age}y, ${appointment.patient?.gender})`
            : "Update clinical diagnosis, tests, and medications"
        }
        backTo={backPath}
        backLabel="Back to Appointments"
        actions={
          <button type="button" onClick={handlePrint} className="hms-btn-dark">
            <FaPrint className="w-3.5 h-3.5" />
            Print Rx
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editor Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 hms-card p-5 sm:p-6 space-y-6"
        >
          {/* Diagnosis */}
          <div>
            <label htmlFor="diagnosis" className="hms-label">
              Clinical Diagnosis
            </label>
            <div className="flex gap-2">
              <input
                id="diagnosis"
                type="text"
                value={diagnosisInput}
                onChange={(e) => setDiagnosisInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addDiagnosis();
                  }
                }}
                placeholder="e.g., Essential Hypertension (Stage 1)"
                className="hms-input flex-1"
              />
              <button
                type="button"
                onClick={addDiagnosis}
                className="hms-btn-dark px-3.5 shrink-0"
              >
                <FaPlus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Add</span>
              </button>
            </div>
            {diagnosis.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {diagnosis.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tahiti-darkGreen text-white text-xs font-medium"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() =>
                        setDiagnosis((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-emerald-300 hover:text-rose-300 font-bold"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Recommended Lab Tests */}
          <div>
            <label htmlFor="test" className="hms-label">
              Recommended Diagnostic Tests
            </label>
            <div className="flex gap-2">
              <input
                id="test"
                type="text"
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTest();
                  }
                }}
                placeholder="e.g., Complete Blood Count (CBC)"
                className="hms-input flex-1"
              />
              <button
                type="button"
                onClick={addTest}
                className="hms-btn-dark px-3.5 shrink-0"
              >
                <FaPlus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Add</span>
              </button>
            </div>
            {tests.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {tests.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-sky-900 text-xs font-semibold"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() =>
                        setTests((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-sky-600 hover:text-rose-600 font-bold"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Medicines & Dosage */}
          <div>
            <label htmlFor="medicine" className="hms-label">
              Rx Medications & Dosage
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                id="medicine"
                type="text"
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addMedicine();
                  }
                }}
                placeholder="e.g., Tab. Amlodipine 5mg"
                className="hms-input sm:col-span-6"
              />
              <select
                value={medDosage}
                onChange={(e) => setMedDosage(e.target.value)}
                className="hms-select sm:col-span-3"
              >
                {DOSAGE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addMedicine}
                className="hms-btn-dark sm:col-span-3"
              >
                <FaPlus className="w-3.5 h-3.5" /> Add Rx
              </button>
            </div>
            {medError && (
              <p className="mt-1.5 text-xs text-rose-600 font-medium">{medError}</p>
            )}
            {medicines.length > 0 && (
              <div className="mt-3 space-y-2">
                {medicines.map((m, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm"
                  >
                    <span className="font-semibold text-slate-800">{m.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        {m.dosage}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setMedicines((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-rose-500 hover:text-rose-700 font-bold"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Follow-up Date */}
          <div>
            <label htmlFor="followUp" className="hms-label">
              Next Follow-Up Date
            </label>
            <input
              id="followUp"
              name="followUp"
              type="date"
              value={followUp}
              onChange={(e) => setFollowUp(e.target.value)}
              className="hms-input sm:w-64"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate(backPath)}
              className="hms-btn-outline"
            >
              Back
            </button>
            <button type="submit" disabled={saving} className="hms-btn-primary">
              <FaSave className="w-4 h-4" />
              {saving ? "Saving..." : "Save Prescription"}
            </button>
          </div>
        </form>

        {/* Live Printable Rx Sheet Preview */}
        <div className="lg:col-span-5">
          <div ref={printRef} className="hms-card p-6 bg-white space-y-4">
            <div className="border-b-2 border-emerald-500 pb-3 flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-tahiti-darkGreen">
                  <span className="text-emerald-600">UNIECH</span> HMS
                </h2>
                <p className="text-xs text-slate-500">Digital Clinical Prescription</p>
              </div>
              <div className="text-right text-xs">
                <p className="font-bold text-slate-800">
                  {appointment?.appointed_to
                    ? `${appointment.appointed_to.firstName} ${appointment.appointed_to.lastName}`
                    : "Attending Physician"}
                </p>
                <p className="text-slate-500">
                  {appointment?.appointed_to?.specialty || "Consultant"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl">
              <p>
                <span className="text-slate-400">Patient:</span>{" "}
                <strong className="text-slate-800">{appointment?.patient?.name}</strong>
              </p>
              <p>
                <span className="text-slate-400">Date:</span>{" "}
                <strong className="text-slate-800">
                  {formatDate(appointment?.createdAt)}
                </strong>
              </p>
              <p>
                <span className="text-slate-400">Age/Sex:</span>{" "}
                <strong className="text-slate-800">
                  {appointment?.patient?.age}y / {appointment?.patient?.gender}
                </strong>
              </p>
              <p>
                <span className="text-slate-400">Appt ID:</span>{" "}
                <strong className="font-mono text-slate-800">
                  {appointment?.serialId}
                </strong>
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <p className="font-bold uppercase tracking-wider text-emerald-700 mb-1">
                  Diagnosis
                </p>
                {diagnosis.length ? (
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                    {diagnosis.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="italic text-slate-400">None added yet</p>
                )}
              </div>

              <div>
                <p className="font-bold uppercase tracking-wider text-emerald-700 mb-1">
                  Rx Medications
                </p>
                {medicines.length ? (
                  <ol className="list-decimal pl-4 space-y-1 text-slate-800">
                    {medicines.map((m, i) => (
                      <li key={i} className="flex justify-between gap-2">
                        <span className="font-semibold">{m.name}</span>
                        <span className="font-mono text-emerald-700">{m.dosage}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="italic text-slate-400">No medicines prescribed yet</p>
                )}
              </div>

              {tests.length > 0 && (
                <div>
                  <p className="font-bold uppercase tracking-wider text-emerald-700 mb-1">
                    Investigations / Lab Tests
                  </p>
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                    {tests.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}

              {followUp && (
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-slate-600">
                    Follow-up Visit:{" "}
                    <strong className="text-slate-900">{formatDate(followUp)}</strong>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpdatePresciption;
