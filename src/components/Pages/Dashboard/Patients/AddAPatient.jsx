import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { FiUserPlus } from "react-icons/fi";
import PageHeader from "../../../Shared/PageHeader";
import { apiFetch } from "../../../../services/api";

const AddAPatient = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const form = event.target;
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const address = form.address.value.trim();
    const age = form.age.value;
    const bloodGroup = form.bloodGroup.value;
    const gender = form.gender.value;
    const emergencyContactName = form.emergencyContactName.value.trim();
    const emergencyContactPhone = form.emergencyContactPhone.value.trim();
    const relation = form.relation.value.trim();

    if (!name || !phone || !age || !gender) {
      setError("Please fill in full name, phone, age, and gender.");
      return;
    }

    setLoading(true);
    try {
      const result = await apiFetch("/patient/add-new-patient", {
        method: "POST",
        body: JSON.stringify({
          name,
          phone,
          address,
          age: Number(age),
          bloodGroup,
          gender,
          emergency_contact: {
            name: emergencyContactName,
            phone: emergencyContactPhone,
            relation,
          },
        }),
      });
      if (result.status === "success") {
        Swal.fire({
          title: "Patient Registered!",
          text: `Would you like to book an appointment for ${name} now?`,
          icon: "success",
          showCancelButton: true,
          confirmButtonColor: "#00CC99",
          cancelButtonText: "View Patient List",
          confirmButtonText: "Book Appointment",
        }).then((res) => {
          if (res.isConfirmed) {
            navigate(`/appointment/${result?.data?._id}`);
          } else {
            navigate("/patients");
          }
        });
      } else {
        setError(result.error || "Unable to register patient.");
      }
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title="Register New Patient"
        subtitle="Create a patient profile with automatic serial ID and QR medical card"
        backTo="/patients"
        backLabel="Back to Patients"
      />

      <form onSubmit={handleSubmit} className="hms-card p-5 sm:p-8 space-y-6">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-700 mb-4">
            Patient Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="hms-label">
                Full Name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                placeholder="e.g., Tanvir Hossain"
                className="hms-input"
              />
            </div>

            <div>
              <label htmlFor="phone" className="hms-label">
                Phone Number *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                placeholder="+880 17XX-XXXXXX"
                className="hms-input"
              />
            </div>

            <div>
              <label htmlFor="age" className="hms-label">
                Age (Years) *
              </label>
              <input
                id="age"
                name="age"
                type="number"
                min="0"
                max="130"
                required
                placeholder="e.g., 34"
                className="hms-input"
              />
            </div>

            <div>
              <label htmlFor="gender" className="hms-label">
                Gender *
              </label>
              <select
                id="gender"
                name="gender"
                required
                defaultValue=""
                className="hms-select"
              >
                <option value="" disabled>
                  Select Gender
                </option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Others">Others</option>
              </select>
            </div>

            <div>
              <label htmlFor="bloodGroup" className="hms-label">
                Blood Group
              </label>
              <select
                id="bloodGroup"
                name="bloodGroup"
                defaultValue="O+"
                className="hms-select"
              >
                {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="address" className="hms-label">
                Address
              </label>
              <input
                id="address"
                name="address"
                type="text"
                placeholder="House, Road, Area, City"
                className="hms-input"
              />
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-100">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-700 mb-4">
            Emergency Contact
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="emergencyContactName" className="hms-label">
                Contact Name
              </label>
              <input
                id="emergencyContactName"
                name="emergencyContactName"
                type="text"
                placeholder="Full name"
                className="hms-input"
              />
            </div>

            <div>
              <label htmlFor="emergencyContactPhone" className="hms-label">
                Contact Phone
              </label>
              <input
                id="emergencyContactPhone"
                name="emergencyContactPhone"
                type="tel"
                placeholder="+880 18XX-XXXXXX"
                className="hms-input"
              />
            </div>

            <div>
              <label htmlFor="relation" className="hms-label">
                Relation
              </label>
              <input
                id="relation"
                name="relation"
                type="text"
                placeholder="Spouse / Parent / Sibling"
                className="hms-input"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/patients")}
            className="hms-btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} className="hms-btn-primary">
            <FiUserPlus className="w-4 h-4" />
            {loading ? "Registering..." : "Register Patient"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddAPatient;
