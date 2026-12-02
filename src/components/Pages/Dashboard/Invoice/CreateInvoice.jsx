import React, { useEffect, useReducer, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaPlus, FaReceipt, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import { initialState, reducer } from "./reducer";
import { apiFetch } from "../../../../services/api";
import { formatCurrency } from "../../../../utils/formatDate";

const CreateInvoice = () => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { patientId: routePatientId } = useParams();
  const [selectedPatientId, setSelectedPatientId] = useState(routePatientId || "");
  const [selectedMainCat, setSelectedMainCat] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const loadBase = async () => {
      dispatch({ type: "SET_LOADING", payload: true });
      try {
        const requests = [
          apiFetch("/category/all"),
          apiFetch("/user/all-doctors?limit=200"),
          apiFetch("/pc/all?limit=200"),
          routePatientId
            ? apiFetch(`/patient/${routePatientId}`)
            : apiFetch("/patient/all-patient?limit=200"),
        ];
        const [cats, docs, pcs, patRes] = await Promise.all(requests);
        if (!active) return;
        dispatch({ type: "SET_MAIN_CATEGORIES", payload: cats?.data || [] });
        dispatch({ type: "SET_DOCTORS", payload: docs?.data || [] });
        dispatch({ type: "SET_PCS", payload: pcs?.data || [] });
        if (routePatientId) {
          dispatch({ type: "SET_PATIENT", payload: patRes?.data || null });
          setSelectedPatientId(routePatientId);
        } else {
          const list = patRes?.data || [];
          dispatch({ type: "SET_PATIENTS_LIST", payload: list });
        }
      } finally {
        if (active) dispatch({ type: "SET_LOADING", payload: false });
      }
    };
    loadBase();
    return () => {
      active = false;
    };
  }, [routePatientId]);

  const handlePatientSelect = async (pid) => {
    setSelectedPatientId(pid);
    if (!pid) {
      dispatch({ type: "SET_PATIENT", payload: null });
      return;
    }
    const res = await apiFetch(`/patient/${pid}`);
    dispatch({ type: "SET_PATIENT", payload: res?.data || null });
  };

  const fetchSubCategories = async (id) => {
    setSelectedMainCat(id);
    dispatch({ type: "SET_SUB_CATEGORIES", payload: [] });
    if (!id) return;
    dispatch({ type: "SET_SUB_CAT_LOADING", payload: true });
    try {
      const data = await apiFetch(`/category/${id}`);
      const subs = (data?.data?.subCategories || []).filter(
        (cat) => !state.tests.some((t) => t._id === cat._id)
      );
      dispatch({ type: "SET_SUB_CATEGORIES", payload: subs });
    } finally {
      dispatch({ type: "SET_SUB_CAT_LOADING", payload: false });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const pid = routePatientId || selectedPatientId;
    if (!pid) {
      toast.error("Please select a patient first.");
      return;
    }
    if (state.total <= 0) {
      toast.error("Please add at least one lab test or charge.");
      return;
    }

    dispatch({ type: "SET_CREATING", payload: true });
    const payload = {
      patient: pid,
      tests: state.tests,
      bedding: {
        bed: state.patient?.bed?._id || null,
        charge: state.beddingCharge,
        days: state.admittedDays,
      },
      medicineCharge: state.medicineCharge,
      serviceCharge: state.serviceCharge,
      otherCharges: state.customFields
        .filter((f) => f.name.trim() && Number(f.amount) > 0)
        .map((f) => ({ name: f.name.trim(), amount: Number(f.amount) })),
      sub_total: state.total,
      discount: state.discount,
      VAT: {
        vatPercentage: state.vatPercentage,
        vatAmount: state.vatAmount,
      },
      paidAmount: state.paidAmount,
      dueAmount: state.due,
      referredBy: state.refferedBy || null,
      appointedTo: state.selectedDoctor || null,
      total_PC_Commission: state.total_PC_commision,
      grand_total: state.grandTotal,
    };

    try {
      const result = await apiFetch(`/invoice/create/${pid}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (result.status === "success") {
        toast.success(result.message);
        if (result?.data?._id) {
          navigate(`/payment/invoice/${result.data._id}`);
        } else {
          navigate("/allinvoice");
        }
      } else {
        toast.error(result.error || "Could not create invoice.");
      }
    } catch (err) {
      toast.error(err.message || "Invoice creation failed.");
    } finally {
      dispatch({ type: "SET_CREATING", payload: false });
    }
  };

  if (state.loading) return <Spinner label="Preparing billing workspace..." />;

  const hasItems =
    state.tests.length > 0 ||
    state.beddingCharge > 0 ||
    state.medicineCharge > 0 ||
    state.serviceCharge > 0 ||
    state.customFields.some((f) => f.name.trim() && Number(f.amount) > 0);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        title="Create Invoice"
        subtitle="Select diagnostic tests, ward bedding, and charges — lab orders generate automatically"
        backTo="/allinvoice"
        backLabel="Back to Invoices"
      />

      {/* Patient & Referral Row */}
      <div className="hms-card p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-5">
          {routePatientId && state.patient ? (
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/70">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Billing Patient
              </p>
              <p className="text-base font-extrabold text-slate-900">
                {state.patient.name}
              </p>
              <p className="text-xs text-slate-600">
                ID: <span className="font-mono font-semibold">{state.patient.serialId}</span> •{" "}
                {state.patient.phone}
              </p>
            </div>
          ) : (
            <div>
              <label className="hms-label">Select Patient *</label>
              <select
                value={selectedPatientId}
                onChange={(e) => handlePatientSelect(e.target.value)}
                required
                className="hms-select"
              >
                <option value="">Choose a registered patient...</option>
                {state.patientsList.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.serialId})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="md:col-span-4">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Referred By (PC Partner)
            </label>
            <Link
              to="/pc/new"
              className="text-[11px] font-bold text-emerald-600 hover:underline"
            >
              + New PC
            </Link>
          </div>
          <select
            value={state.refferedBy}
            onChange={(e) =>
              dispatch({ type: "SET_REFFERED_BY", payload: e.target.value })
            }
            className="hms-select"
          >
            <option value="">Self / Walk-in</option>
            {state.pcs.map((pc) => (
              <option value={pc._id} key={pc._id}>
                {pc.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label className="hms-label">Appointed Doctor</label>
          <select
            value={state.selectedDoctor}
            onChange={(e) =>
              dispatch({ type: "SET_SELECTED_DOCTOR", payload: e.target.value })
            }
            className="hms-select"
          >
            <option value="">Optional...</option>
            {state.doctors.map((doctor) => (
              <option value={doctor._id} key={doctor._id}>
                {doctor.firstName} {doctor.lastName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Split: Item Builder (Left) + Live Line-Item Summary (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 hms-card p-5 space-y-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-700">
            Add Diagnostic Tests & Charges
          </h2>

          {/* Test Picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="hms-label">Department</label>
              <select
                value={selectedMainCat}
                onChange={(e) => fetchSubCategories(e.target.value)}
                className="hms-select"
              >
                <option value="">Select Department</option>
                {state.mainCategories.map((cat) => (
                  <option value={cat._id} key={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="hms-label">Add Test</label>
              <select
                disabled={!selectedMainCat || state.subCatLoading}
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    dispatch({ type: "ADD_TEST", payload: e.target.value });
                  }
                }}
                className="hms-select disabled:bg-slate-100"
              >
                <option value="">
                  {state.subCatLoading
                    ? "Loading tests..."
                    : state.subCategories.length
                    ? "Choose Test to Add..."
                    : "Select department first"}
                </option>
                {state.subCategories.map((cat) => (
                  <option value={cat._id} key={cat._id}>
                    {cat.name} — {formatCurrency(cat.charge)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Bedding Charge */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="hms-label">Admitted Bed</label>
              <input
                disabled
                type="text"
                value={
                  state.patient?.bed?.name
                    ? `${state.patient.bed.name} (${state.patient.bed.category?.charge || 0}৳/day)`
                    : "Not Admitted"
                }
                className="hms-input bg-slate-50 text-slate-600"
              />
            </div>
            <div>
              <label className="hms-label">Bedding Days</label>
              <input
                type="number"
                min="0"
                disabled={!state.patient?.bed?.name}
                value={state.admittedDays || ""}
                onChange={(e) =>
                  dispatch({
                    type: "SET_ADMITTED_DAYS",
                    payload: Number(e.target.value) || 0,
                  })
                }
                placeholder="0 days"
                className="hms-input disabled:bg-slate-100"
              />
            </div>
          </div>

          {/* Medicine & Service Charges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="hms-label">Medicine Charge (৳)</label>
              <input
                type="number"
                min="0"
                value={state.medicineCharge || ""}
                onChange={(e) =>
                  dispatch({
                    type: "SET_MEDICINE_CHARGE",
                    payload: Number(e.target.value) || 0,
                  })
                }
                placeholder="0"
                className="hms-input"
              />
            </div>
            <div>
              <label className="hms-label">Service Charge (৳)</label>
              <input
                type="number"
                min="0"
                value={state.serviceCharge || ""}
                onChange={(e) =>
                  dispatch({
                    type: "SET_SERVICE_CHARGE",
                    payload: Number(e.target.value) || 0,
                  })
                }
                placeholder="0"
                className="hms-input"
              />
            </div>
          </div>

          {/* Custom Extra Charges */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Additional Charges
              </p>
              <button
                type="button"
                onClick={() => dispatch({ type: "ADD_CUSTOM_FIELD" })}
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700"
              >
                <FaPlus className="w-3 h-3" /> Add Custom Item
              </button>
            </div>
            {state.customFields.map((field) => (
              <div key={field.id} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={field.name}
                  onChange={(e) =>
                    dispatch({
                      type: "UPDATE_CUSTOM_FIELD",
                      payload: { id: field.id, patch: { name: e.target.value } },
                    })
                  }
                  placeholder="Charge label (e.g., Oxygen)"
                  className="hms-input col-span-7 py-2 text-xs"
                />
                <input
                  type="number"
                  min="0"
                  value={field.amount || ""}
                  onChange={(e) =>
                    dispatch({
                      type: "UPDATE_CUSTOM_FIELD",
                      payload: {
                        id: field.id,
                        patch: { amount: Number(e.target.value) || 0 },
                      },
                    })
                  }
                  placeholder="Amount"
                  className="hms-input col-span-4 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    dispatch({ type: "REMOVE_CUSTOM_FIELD", payload: field.id })
                  }
                  className="col-span-1 text-rose-500 hover:text-rose-700 flex justify-center"
                >
                  <FaTrash className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Line Items & Live Payment Summary */}
        <div className="lg:col-span-6 space-y-5">
          <div className="hms-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                Bill Breakdown
              </h2>
              <span className="text-xs font-bold text-emerald-700">
                Sub-Total: {formatCurrency(state.total)}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold uppercase text-slate-500">
                    <th className="py-2.5 px-4">Item</th>
                    <th className="py-2.5 px-3 text-center">PC Comm.</th>
                    <th className="py-2.5 px-4 text-right">Amount</th>
                    <th className="py-2.5 px-3 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {!hasItems && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-xs text-slate-400">
                        Select diagnostic tests or enter charges on the left to build this invoice.
                      </td>
                    </tr>
                  )}
                  {state.tests.map((test) => (
                    <tr key={test._id}>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">
                        {test.name}
                      </td>
                      <td className="py-2.5 px-3 text-center text-xs text-slate-500">
                        {formatCurrency(Math.ceil((test.charge * test.pcRate) / 100))} ({test.pcRate}%)
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-slate-900">
                        {formatCurrency(test.charge)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({ type: "REMOVE_TEST", payload: test._id })
                          }
                          className="text-rose-500 hover:text-rose-700"
                        >
                          <FaTrash className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {state.beddingCharge > 0 && (
                    <tr>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">
                        {state.patient?.bed?.name} ({state.admittedDays} days)
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-400">—</td>
                      <td className="py-2.5 px-4 text-right font-bold text-slate-900">
                        {formatCurrency(state.beddingCharge)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({ type: "SET_ADMITTED_DAYS", payload: 0 })
                          }
                          className="text-rose-500 hover:text-rose-700"
                        >
                          <FaTrash className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  )}
                  {state.medicineCharge > 0 && (
                    <tr>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">
                        Medicine Charge
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-400">—</td>
                      <td className="py-2.5 px-4 text-right font-bold text-slate-900">
                        {formatCurrency(state.medicineCharge)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({ type: "SET_MEDICINE_CHARGE", payload: 0 })
                          }
                          className="text-rose-500 hover:text-rose-700"
                        >
                          <FaTrash className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  )}
                  {state.serviceCharge > 0 && (
                    <tr>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">
                        Service Charge
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-400">—</td>
                      <td className="py-2.5 px-4 text-right font-bold text-slate-900">
                        {formatCurrency(state.serviceCharge)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({ type: "SET_SERVICE_CHARGE", payload: 0 })
                          }
                          className="text-rose-500 hover:text-rose-700"
                        >
                          <FaTrash className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  )}
                  {state.customFields
                    .filter((f) => f.name.trim() && Number(f.amount) > 0)
                    .map((f) => (
                      <tr key={f.id}>
                        <td className="py-2.5 px-4 font-semibold text-slate-800">
                          {f.name}
                        </td>
                        <td className="py-2.5 px-3 text-center text-slate-400">—</td>
                        <td className="py-2.5 px-4 text-right font-bold text-slate-900">
                          {formatCurrency(f.amount)}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              dispatch({ type: "REMOVE_CUSTOM_FIELD", payload: f.id })
                            }
                            className="text-rose-500 hover:text-rose-700"
                          >
                            <FaTrash className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tax / Discount / Payment Totals */}
          <div className="hms-card p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="hms-label">VAT (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  disabled={!state.total}
                  value={state.vatPercentage || ""}
                  onChange={(e) =>
                    dispatch({
                      type: "SET_VAT_PERCENTAGE",
                      payload: Number(e.target.value) || 0,
                    })
                  }
                  placeholder="0%"
                  className="hms-input disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="hms-label">Discount (৳)</label>
                <input
                  type="number"
                  min="0"
                  disabled={!state.total}
                  value={state.discount || ""}
                  onChange={(e) =>
                    dispatch({
                      type: "SET_DISCOUNT",
                      payload: Number(e.target.value) || 0,
                    })
                  }
                  placeholder="0"
                  className="hms-input disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="hms-label">Paid Now (৳)</label>
                <input
                  type="number"
                  min="0"
                  max={state.grandTotal}
                  disabled={!state.total}
                  value={state.paidAmount || ""}
                  onChange={(e) =>
                    dispatch({
                      type: "SET_PAID_AMOUNT",
                      payload: Number(e.target.value) || 0,
                    })
                  }
                  placeholder="0"
                  className="hms-input disabled:bg-slate-100"
                />
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Sub-Total</span>
                <span className="font-semibold">{formatCurrency(state.total)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>VAT ({state.vatPercentage}%)</span>
                <span className="font-semibold">+{formatCurrency(state.vatAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Discount</span>
                <span className="font-semibold text-rose-600">
                  -{formatCurrency(state.discount)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total PC Commission</span>
                <span className="font-semibold">
                  {formatCurrency(state.total_PC_commision)}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-extrabold text-slate-900">
                <span>Grand Total</span>
                <span className="text-emerald-700">{formatCurrency(state.grandTotal)}</span>
              </div>
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-500">Remaining Due</span>
                <span className={state.due > 0 ? "text-amber-600" : "text-emerald-600"}>
                  {formatCurrency(state.due)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              {state.grandTotal > 0 && state.paidAmount < state.grandTotal && (
                <button
                  type="button"
                  onClick={() =>
                    dispatch({ type: "SET_PAID_AMOUNT", payload: state.grandTotal })
                  }
                  className="hms-btn-outline text-xs"
                >
                  Mark Full Paid
                </button>
              )}
              <button
                type="submit"
                disabled={state.creating || state.total <= 0}
                className="hms-btn-primary"
              >
                <FaReceipt className="w-4 h-4" />
                {state.creating ? "Generating..." : "Generate Invoice"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default CreateInvoice;
