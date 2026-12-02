import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaBed } from "react-icons/fa";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import EmptyState from "../../../Shared/EmptyState";
import { formatCurrency } from "../../../../utils/formatDate";
import { apiFetch } from "../../../../services/api";

const AdmitPatient = () => {
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [availableBeds, setAvailableBeds] = useState([]);
  const [patient, setPatient] = useState(null);

  const navigate = useNavigate();
  const { patientId } = useParams();

  useEffect(() => {
    let active = true;
    Promise.all([apiFetch("/bed/available"), apiFetch(`/patient/${patientId}`)]).then(
      ([bedsRes, patRes]) => {
        if (active) {
          setAvailableBeds(bedsRes?.data || []);
          setPatient(patRes?.data || null);
          setLoading(false);
        }
      }
    );
    return () => {
      active = false;
    };
  }, [patientId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const bedId = event.target.bedId.value;
    if (!bedId) {
      toast.error("Please select an available bed.");
      return;
    }

    setCreating(true);
    try {
      const result = await apiFetch(`/bed/assign/${bedId}`, {
        method: "PATCH",
        body: JSON.stringify({ patient: patientId }),
      });
      if (result.status === "success") {
        toast.success(result.message);
        navigate(`/patient/newpatientprofile/${patientId}`);
      } else {
        toast.error(result.error || "Admission failed");
      }
    } catch (err) {
      toast.error(err.message || "Admission failed");
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <Spinner label="Checking available beds..." />;

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Admit Patient to Bed"
        subtitle={
          patient
            ? `Assigning inpatient bed for ${patient.name} (${patient.serialId})`
            : "Select an available bed"
        }
        backTo={`/patient/newpatientprofile/${patientId}`}
        backLabel="Back to Patient Profile"
      />

      {availableBeds.length === 0 ? (
        <EmptyState
          title="No Available Beds Right Now"
          description="All hospital beds are currently occupied. Discharge an inpatient or add a new bed."
        />
      ) : (
        <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-5">
          <div>
            <label htmlFor="bedId" className="hms-label">
              Available Hospital Beds ({availableBeds.length}) *
            </label>
            <select
              id="bedId"
              name="bedId"
              required
              defaultValue=""
              className="hms-select"
            >
              <option value="" disabled>
                Choose a bed...
              </option>
              {availableBeds.map((bed) => (
                <option key={bed._id} value={bed._id}>
                  {bed.name} — {bed?.category?.name} ({formatCurrency(bed?.category?.charge)}/day)
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(`/patient/newpatientprofile/${patientId}`)}
              className="hms-btn-outline"
            >
              Cancel
            </button>
            <button type="submit" disabled={creating} className="hms-btn-primary">
              <FaBed className="w-4 h-4" />
              {creating ? "Admitting..." : "Confirm Admission"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AdmitPatient;
