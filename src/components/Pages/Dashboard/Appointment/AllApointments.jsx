import React, { useEffect, useReducer } from "react";
import { Link } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import Spinner from "../../../Shared/Spinner";
import useUserData from "../../../Hooks/useUserData";
import AppointmentsRow from "./AppointmentsRow";
import PageHeader from "../../../Shared/PageHeader";
import SearchFilterBar from "../../../Shared/SearchFilterBar";
import Pagination from "../../../Shared/Pagination";
import EmptyState from "../../../Shared/EmptyState";
import { apiFetch } from "../../../../services/api";

const initialState = {
  loading: true,
  refetch: true,
  appointments: [],
  key: "",
  value: "",
  count: 0,
  pageNumber: 1,
  size: 10,
  search: false,
};

const reducer = (state, action) => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_REFETCH":
      return { ...state, refetch: !state.refetch };
    case "SET_DATA":
      return {
        ...state,
        appointments: action.payload.data || [],
        count: action.payload.total || 0,
        loading: false,
      };
    case "SET_KEY":
      return { ...state, key: action.payload };
    case "SET_VALUE":
      return { ...state, value: action.payload };
    case "SET_PAGE_NUMBER":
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
  { value: "serialId", label: "Appt ID" },
  { value: "patientName", label: "Patient Name" },
  { value: "reason", label: "Reason" },
];

const AllApointments = () => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { role } = useUserData();
  const isAdmin = role === "super-admin" || role === "admin";

  useEffect(() => {
    let active = true;
    const load = async () => {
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
      const data = await apiFetch(`/appointment/all-appointments?${qs.toString()}`);
      if (active) dispatch({ type: "SET_DATA", payload: data || {} });
    };
    load();
    return () => {
      active = false;
    };
  }, [state.pageNumber, state.size, state.refetch]);

  if (state.loading) return <Spinner label="Loading appointments..." />;

  return (
    <div>
      <PageHeader
        title="Appointments"
        count={state.count}
        subtitle="Manage patient consultations, assigned physicians, and prescriptions"
        actions={
          <Link to="/patients" className="hms-btn-primary">
            <FiPlus className="w-4 h-4" />
            Book via Patient
          </Link>
        }
      />

      <div className="hms-card overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <SearchFilterBar
            options={FILTER_OPTIONS}
            selectedKey={state.key}
            value={state.value}
            onKeyChange={(val) => dispatch({ type: "SET_KEY", payload: val })}
            onValueChange={(val) => dispatch({ type: "SET_VALUE", payload: val })}
            onSearch={() => {
              dispatch({ type: "SET_PAGE_NUMBER", payload: 1 });
              dispatch({ type: "SET_REFETCH" });
            }}
            onClear={() => dispatch({ type: "CLEAR_SEARCH" })}
            isActiveSearch={state.search}
            placeholder="Search appointments..."
          />
        </div>

        {state.appointments.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No Appointments Found"
              description={
                state.search
                  ? "No appointments matched your search query."
                  : "Select any patient profile to book a consultation."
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
                  <Link to="/patients" className="hms-btn-primary">
                    Browse Patients
                  </Link>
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
                    <th className="py-3 px-3 hidden xl:table-cell">#</th>
                    <th className="py-3 px-3 hidden md:table-cell">Appt ID</th>
                    <th className="py-3 px-3">Patient</th>
                    <th className="py-3 px-3 hidden lg:table-cell">Doctor</th>
                    <th className="py-3 px-3 hidden 2xl:table-cell">Reason</th>
                    <th className="py-3 px-3 hidden sm:table-cell">Payment</th>
                    <th className="py-3 px-3 hidden sm:table-cell">Rx Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {state.appointments.map((appointment, i) => (
                    <AppointmentsRow
                      key={appointment._id}
                      isAdmin={isAdmin}
                      role={role}
                      setRefetch={() => dispatch({ type: "SET_REFETCH" })}
                      index={(state.pageNumber - 1) * state.size + i}
                      appointment={appointment}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={state.pageNumber}
              totalCount={state.count}
              pageSize={state.size}
              onPageChange={(p) => dispatch({ type: "SET_PAGE_NUMBER", payload: p })}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default AllApointments;
