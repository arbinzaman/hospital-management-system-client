import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaCalendarCheck } from "react-icons/fa";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import { apiFetch } from "../../../../services/api";

const Appointment = () => {
  const [doctors, setDoctors] = useState([]);
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setLoading(true);
      try {
        const [docRes, patRes] = await Promise.all([
          apiFetch("/user/all-doctors?limit=100"),
          apiFetch(`/patient/${id}`),
        ]);
        if (active) {
          setDoctors(docRes?.data || []);
          setPatient(patRes?.data || null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const reason = form.reason.value.trim();
    const appointed_to = form.appointed_to.value;
    const amount = Number(form.amount.value);
    const paymentCompleted = form.paymentCompleted.value === "true";

    if (!reason || !appointed_to || !amount) {
      toast.error("Please fill in reason, doctor, and consultation fee.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiFetch(`/appointment/add-appointment/${id}`, {
        method: "POST",
        body: JSON.stringify({ reason, appointed_to, paymentCompleted, amount }),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate("/appointment");
      } else {
        toast.error(result.error || "Could not book appointment.");
      }
    } catch (err) {
      toast.error(err.message || "Booking failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner label="Loading doctors..." />;

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Book Appointment"
        subtitle={
          patient
            ? `Scheduling consultation for ${patient.name} (${patient.serialId})`
            : "Assign a physician and consultation fee"
        }
        backTo={`/patient/newpatientprofile/${id}`}
        backLabel="Back to Patient Profile"
      />

      <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="reason" className="hms-label">
              Chief Complaint / Visit Reason *
            </label>
            <input
              id="reason"
              name="reason"
              type="text"
              required
              placeholder="e.g., Persistent chest tightness & BP evaluation"
              className="hms-input"
            />
          </div>

          <div>
            <label htmlFor="appointed_to" className="hms-label">
              Assign Doctor *
            </label>
            <select
              name="appointed_to"
              id="appointed_to"
              required
              defaultValue=""
              className="hms-select"
            >
              <option value="" disabled>
                Choose Physician
              </option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.firstName} {doctor.lastName}
                  {doctor.specialty ? ` (${doctor.specialty})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="amount" className="hms-label">
              Consultation Fee (৳) *
            </label>
            <input
              id="amount"
              name="amount"
              type="number"
              min="0"
              defaultValue="1000"
              required
              className="hms-input"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="paymentCompleted" className="hms-label">
              Payment Status *
            </label>
            <select
              name="paymentCompleted"
              id="paymentCompleted"
              defaultValue="true"
              className="hms-select"
            >
              <option value="true">Paid (Completed)</option>
              <option value="false">Unpaid (Due at Desk)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="hms-btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="hms-btn-primary">
            <FaCalendarCheck className="w-4 h-4" />
            {submitting ? "Booking..." : "Confirm Appointment"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Appointment;
