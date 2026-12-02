import React, { useEffect, useReducer } from "react";
import { Link } from "react-router-dom";
import { FiLayers } from "react-icons/fi";
import useUserData from "../../../Hooks/useUserData";
import Spinner from "../../../Shared/Spinner";
import TestRow from "./TestRow";
import PageHeader from "../../../Shared/PageHeader";
import SearchFilterBar from "../../../Shared/SearchFilterBar";
import Pagination from "../../../Shared/Pagination";
import EmptyState from "../../../Shared/EmptyState";
import { apiFetch } from "../../../../services/api";

const initialState = {
  loading: true,
  tests: [],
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
        tests: action.payload.data || [],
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
  { value: "serialId", label: "Serial ID" },
  { value: "patientName", label: "Patient Name" },
  { value: "testName", label: "Test Name" },
  { value: "available", label: "Report Status" },
];

const DROPDOWN_MAP = {
  available: [
    { value: "true", label: "Ready / Available" },
    { value: "false", label: "Pending" },
  ],
};

const AllTest = () => {
  const { role, loading: authLoading } = useUserData();
  const [state, dispatch] = useReducer(reducer, initialState);

  const canUpdate =
    role === "labaratorist" || role === "super-admin" || role === "admin";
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
      const data = await apiFetch(`/test/all?${qs.toString()}`);
      if (active) dispatch({ type: "SET_DATA", payload: data || {} });
    };
    load();
    return () => {
      active = false;
    };
  }, [state.pageNumber, state.size, state.refetch]);

  if (state.loading || authLoading) return <Spinner label="Loading lab queue..." />;

  return (
    <div>
      <PageHeader
        title="Diagnostic Lab Tests"
        count={state.count}
        subtitle="Manage structured lab panels, rich-text radiology reports, and PDF uploads"
        actions={
          <Link to="/categories" className="hms-btn-dark">
            <FiLayers className="w-4 h-4" />
            Test Catalog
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
              dispatch({ type: "SET_PAGE_NUMBER", payload: 1 });
              dispatch({ type: "SET_REFETCH" });
            }}
            onClear={() => dispatch({ type: "CLEAR_SEARCH" })}
            isActiveSearch={state.search}
            placeholder="Search lab tests..."
          />
        </div>

        {state.tests.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No Lab Tests Found"
              description={
                state.search
                  ? "No lab tests matched your filter."
                  : "Lab tests are automatically created when generating a patient invoice."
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
                  <Link to="/categories" className="hms-btn-primary">
                    Browse Test Catalog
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
                    <th className="py-3 px-2.5 sm:px-3 hidden sm:table-cell">Serial</th>
                    <th className="py-3 px-2.5 sm:px-3">Patient</th>
                    <th className="py-3 px-2.5 sm:px-3 hidden lg:table-cell">Test Name</th>
                    <th className="py-3 px-2.5 sm:px-3 hidden 2xl:table-cell">Type</th>
                    <th className="py-3 px-2.5 sm:px-3 hidden md:table-cell">Date</th>
                    <th className="py-3 px-2.5 sm:px-3 hidden sm:table-cell">Status</th>
                    <th className="py-3 px-2.5 sm:px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {state.tests.map((test) => (
                    <TestRow
                      key={test._id}
                      test={test}
                      canUpdate={canUpdate}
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

export default AllTest;
