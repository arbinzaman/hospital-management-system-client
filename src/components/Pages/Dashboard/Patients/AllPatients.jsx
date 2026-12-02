import React, { useEffect, useReducer } from "react";
import { Link } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import useUserData from "../../../Hooks/useUserData";
import Spinner from "../../../Shared/Spinner";
import PatientsRow from "./PatientsRow";
import PageHeader from "../../../Shared/PageHeader";
import SearchFilterBar from "../../../Shared/SearchFilterBar";
import Pagination from "../../../Shared/Pagination";
import EmptyState from "../../../Shared/EmptyState";
import { apiFetch } from "../../../../services/api";

const initialState = {
  key: "",
  value: "",
  loading: true,
  patients: [],
  refetch: true,
  count: 0,
  pageNumber: 1,
  size: 10,
  search: false,
};

const reducer = (state, action) => {
  switch (action.type) {
    case "SET_KEY":
      return { ...state, key: action.payload };
    case "SET_VALUE":
      return { ...state, value: action.payload };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_DATA":
      return {
        ...state,
        patients: action.payload.data || [],
        count: action.payload.total || 0,
        loading: false,
      };
    case "SET_REFETCH":
      return { ...state, refetch: !state.refetch };
    case "SET_PAGENUMBER":
      return { ...state, pageNumber: action.payload };
    case "SET_SEARCH":
      return { ...state, search: action.payload };
    case "CLEAR_SEARCH":
      return { ...state, key: "", value: "", pageNumber: 1, search: false, refetch: !state.refetch };
    default:
      return state;
  }
};

const FILTER_OPTIONS = [
  { value: "serialId", label: "Patient ID" },
  { value: "name", label: "Full Name" },
  { value: "phone", label: "Phone" },
  { value: "bloodGroup", label: "Blood Group" },
  { value: "gender", label: "Gender" },
  { value: "age", label: "Age" },
];

const DROPDOWN_MAP = {
  gender: [
    { value: "Male", label: "Male" },
    { value: "Female", label: "Female" },
    { value: "Others", label: "Others" },
  ],
  bloodGroup: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => ({
    value: g,
    label: g,
  })),
};

const AllPatients = () => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { role } = useUserData();
  const canAdd =
    role === "receptionist" || role === "super-admin" || role === "admin";
  const canBill = canAdd || role === "accountant";
  const isAdmin = role === "super-admin" || role === "admin";

  useEffect(() => {
    let active = true;
    const loadPatients = async () => {
      dispatch({ type: "SET_LOADING", payload: true });
      dispatch({
        type: "SET_SEARCH",
        payload: Boolean(state.key && state.value),
      });
      const qs = new URLSearchParams({
        page: state.pageNumber,
        limit: state.size,
        key: state.key,
        value: state.value,
      });
      const data = await apiFetch(`/patient/all-patient?${qs.toString()}`);
      if (active) {
        dispatch({ type: "SET_DATA", payload: data || {} });
      }
    };
    loadPatients();
    return () => {
      active = false;
    };
  }, [state.pageNumber, state.size, state.refetch]);

  if (state.loading) return <Spinner label="Loading patients..." />;

  return (
    <div>
      <PageHeader
        title="Patients"
        count={state.count}
        subtitle="View medical profiles, QR portals, admissions, and billing records"
        actions={
          canAdd && (
            <Link to="/addapatient" className="hms-btn-primary">
              <FiPlus className="w-4 h-4" />
              Add New Patient
            </Link>
          )
        }
      />

      <div className="hms-card overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <SearchFilterBar
            options={FILTER_OPTIONS}
            dropdownMap={DROPDOWN_MAP}
            selectedKey={state.key}
            value={state.value}
            onKeyChange={(val) => dispatch({ type: "SET_KEY", payload: val })}
            onValueChange={(val) => dispatch({ type: "SET_VALUE", payload: val })}
            onSearch={() => {
              dispatch({ type: "SET_PAGENUMBER", payload: 1 });
              dispatch({ type: "SET_REFETCH" });
            }}
            onClear={() => dispatch({ type: "CLEAR_SEARCH" })}
            isActiveSearch={state.search}
            placeholder="Search patients..."
          />
        </div>

        {state.patients.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No Patients Found"
              description={
                state.search
                  ? "No patient records match your filter criteria."
                  : "Start by registering your first patient profile."
              }
              action={
                state.search ? (
                  <button
                    onClick={() => dispatch({ type: "CLEAR_SEARCH" })}
                    className="hms-btn-dark"
                  >
                    Clear Filter
                  </button>
                ) : (
                  canAdd && (
                    <Link to="/addapatient" className="hms-btn-primary">
                      <FiPlus className="w-4 h-4" />
                      Register Patient
                    </Link>
                  )
                )
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-3 hidden lg:table-cell">#</th>
                    <th className="py-3 px-3 hidden sm:table-cell">Patient ID</th>
                    <th className="py-3 px-3">Patient</th>
                    <th className="py-3 px-3 hidden xl:table-cell">Registered</th>
                    <th className="py-3 px-3 hidden md:table-cell">Age / Sex</th>
                    <th className="py-3 px-3 hidden lg:table-cell">Blood</th>
                    <th className="py-3 px-3 hidden sm:table-cell">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {state.patients.map((patient, i) => (
                    <PatientsRow
                      key={patient._id}
                      patient={patient}
                      i={i}
                      canBill={canBill}
                      isAdmin={isAdmin}
                      pageNumber={state.pageNumber}
                      pageSize={state.size}
                      setRefetch={() => dispatch({ type: "SET_REFETCH" })}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={state.pageNumber}
              totalCount={state.count}
              pageSize={state.size}
              onPageChange={(p) => dispatch({ type: "SET_PAGENUMBER", payload: p })}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default AllPatients;
