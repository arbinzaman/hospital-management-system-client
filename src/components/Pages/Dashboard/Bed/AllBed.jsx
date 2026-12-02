import React, { useEffect, useReducer } from "react";
import { Link } from "react-router-dom";
import { FiLayers, FiPlus } from "react-icons/fi";
import useUserData from "../../../Hooks/useUserData";
import Spinner from "../../../Shared/Spinner";
import BedsRow from "./BedsRow";
import PageHeader from "../../../Shared/PageHeader";
import SearchFilterBar from "../../../Shared/SearchFilterBar";
import Pagination from "../../../Shared/Pagination";
import EmptyState from "../../../Shared/EmptyState";
import { apiFetch } from "../../../../services/api";

const initialState = {
  loading: true,
  beds: [],
  key: "",
  value: "",
  refetch: true,
  count: 0,
  pageNumber: 1,
  size: 10,
  search: false,
};

const reducer = (state, action) => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_DATA":
      return {
        ...state,
        beds: action.payload.data || [],
        count: action.payload.total || 0,
        loading: false,
      };
    case "SET_PAGE_NUMBER":
      return { ...state, pageNumber: action.payload };
    case "SET_KEY":
      return { ...state, key: action.payload };
    case "SET_VALUE":
      return { ...state, value: action.payload };
    case "SET_REFETCH":
      return { ...state, refetch: !state.refetch };
    case "SET_SEARCH":
      return { ...state, search: action.payload };
    case "CLEAR_SEARCH":
      return { ...state, key: "", value: "", pageNumber: 1, search: false, refetch: !state.refetch };
    default:
      return state;
  }
};

const FILTER_OPTIONS = [
  { value: "serialId", label: "Bed Serial" },
  { value: "name", label: "Bed Name" },
  { value: "status", label: "Availability" },
];

const DROPDOWN_MAP = {
  status: [
    { value: "true", label: "Available" },
    { value: "false", label: "Occupied" },
  ],
};

const AllBed = () => {
  const { role, loading: authLoading } = useUserData();
  const [state, dispatch] = useReducer(reducer, initialState);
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
      const data = await apiFetch(`/bed?${qs.toString()}`);
      if (active) dispatch({ type: "SET_DATA", payload: data || {} });
    };
    load();
    return () => {
      active = false;
    };
  }, [state.pageNumber, state.size, state.refetch]);

  if (state.loading || authLoading) return <Spinner label="Loading ward beds..." />;

  return (
    <div>
      <PageHeader
        title="Beds & Wards"
        count={state.count}
        subtitle="Track ICU, CCU, Private Cabins, and General Ward availability"
        actions={
          isAdmin && (
            <>
              <Link to="/beds/category" className="hms-btn-outline text-xs">
                <FiLayers className="w-4 h-4" />
                Bed Categories
              </Link>
              <Link to="/bed/new" className="hms-btn-primary text-xs">
                <FiPlus className="w-4 h-4" />
                Add New Bed
              </Link>
            </>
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
              dispatch({ type: "SET_PAGE_NUMBER", payload: 1 });
              dispatch({ type: "SET_REFETCH" });
            }}
            onClear={() => dispatch({ type: "CLEAR_SEARCH" })}
            isActiveSearch={state.search}
            placeholder="Search beds..."
          />
        </div>

        {state.beds.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No Beds Found"
              description={
                state.search
                  ? "No beds matched your search criteria."
                  : "Create hospital wards and beds to admit patients."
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
                  isAdmin && (
                    <Link to="/bed/new" className="hms-btn-primary">
                      Add New Bed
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
                    <th className="py-3 px-3 hidden sm:table-cell">ID</th>
                    <th className="py-3 px-3">Bed</th>
                    <th className="py-3 px-3 hidden sm:table-cell">Category</th>
                    <th className="py-3 px-3 hidden lg:table-cell">Rate / Day</th>
                    <th className="py-3 px-2.5 sm:px-3 hidden md:table-cell">Assigned Patient</th>
                    <th className="py-3 px-2.5 sm:px-3 hidden sm:table-cell">Status</th>
                    <th className="py-3 px-2.5 sm:px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {state.beds.map((bed) => (
                    <BedsRow
                      key={bed._id}
                      bed={bed}
                      isAdmin={isAdmin}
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
              onPageChange={(p) => dispatch({ type: "SET_PAGE_NUMBER", payload: p })}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default AllBed;
