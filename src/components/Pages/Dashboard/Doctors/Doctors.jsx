import React, { useEffect, useReducer } from "react";
import { Link } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import Spinner from "../../../Shared/Spinner";
import Avatar from "../../../Shared/Avatar";
import StatusBadge from "../../../Shared/StatusBadge";
import PageHeader from "../../../Shared/PageHeader";
import SearchFilterBar from "../../../Shared/SearchFilterBar";
import Pagination from "../../../Shared/Pagination";
import EmptyState from "../../../Shared/EmptyState";
import { apiFetch } from "../../../../services/api";

const initialState = {
  key: "",
  value: "",
  loading: true,
  doctors: [],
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
        doctors: action.payload.data || [],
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
  { value: "firstName", label: "First Name" },
  { value: "lastName", label: "Last Name" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "serialId", label: "Doctor ID" },
  { value: "status", label: "Status" },
];

const DROPDOWN_MAP = {
  status: [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ],
};

const Doctors = () => {
  const [state, dispatch] = useReducer(reducer, initialState);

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
      const data = await apiFetch(`/user/all-doctors?${qs.toString()}`);
      if (active) dispatch({ type: "SET_DATA", payload: data || {} });
    };
    load();
    return () => {
      active = false;
    };
  }, [state.pageNumber, state.size, state.refetch]);

  if (state.loading) return <Spinner label="Loading physicians..." />;

  return (
    <div>
      <PageHeader
        title="Doctors Directory"
        count={state.count}
        subtitle="Manage specialist physicians, credentials, and duty availability"
        actions={
          <Link to="/signup" className="hms-btn-primary text-xs">
            <FiPlus className="w-4 h-4" />
            Add Doctor
          </Link>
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
            placeholder="Search doctors..."
          />
        </div>

        {state.doctors.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No Doctors Found"
              action={
                state.search ? (
                  <button
                    onClick={() => dispatch({ type: "CLEAR_SEARCH" })}
                    className="hms-btn-dark"
                  >
                    Clear Filter
                  </button>
                ) : (
                  <Link to="/signup" className="hms-btn-primary">
                    Add Doctor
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
                    <th className="py-3 px-3 hidden sm:table-cell">#</th>
                    <th className="py-3 px-3">Physician</th>
                    <th className="py-3 px-3 hidden md:table-cell">ID</th>
                    <th className="py-3 px-3 hidden sm:table-cell">Specialty</th>
                    <th className="py-3 px-3 hidden lg:table-cell">Contact</th>
                    <th className="py-3 px-3 text-right sm:text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {state.doctors.map((doctor, i) => {
                    const name = `${doctor.firstName} ${doctor.lastName}`;
                    return (
                      <tr key={doctor._id} className="hover:bg-emerald-50/30">
                        <td className="py-3 px-3 text-xs font-semibold text-slate-400 hidden sm:table-cell">
                          {(state.pageNumber - 1) * state.size + i + 1}
                        </td>
                        <td className="py-3 px-3 min-w-0">
                          <div className="flex items-center gap-2.5 sm:gap-3">
                            <Avatar src={doctor.imageURL} name={name} size="sm" />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate max-w-[175px] sm:max-w-none">{name}</p>
                              <p className="text-xs text-slate-500 truncate max-w-[175px] sm:max-w-none">
                                <span className="sm:hidden">{doctor.specialty || "General Medicine"}</span>
                                <span className="hidden sm:inline">{doctor.email}</span>
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-slate-600 hidden md:table-cell whitespace-nowrap">
                          {doctor.serialId}
                        </td>
                        <td className="py-3 px-3 text-xs font-medium text-slate-700 hidden sm:table-cell whitespace-nowrap">
                          {doctor.specialty || "General Medicine"}
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-600 hidden lg:table-cell whitespace-nowrap">
                          {doctor.phone}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-right sm:text-left">
                          <StatusBadge
                            variant={doctor.status === "active" ? "success" : "neutral"}
                            dot
                          >
                            <span className="capitalize">{doctor.status}</span>
                          </StatusBadge>
                        </td>
                      </tr>
                    );
                  })}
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

export default Doctors;
