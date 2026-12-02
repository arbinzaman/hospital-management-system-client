import React, { useEffect, useReducer, useState } from "react";
import { Link } from "react-router-dom";
import { FiDownload, FiLayers, FiPlus } from "react-icons/fi";
import { toast } from "react-toastify";
import useUserData from "../../../Hooks/useUserData";
import Spinner from "../../../Shared/Spinner";
import ExpenseRow from "./ExpenseRow";
import PageHeader from "../../../Shared/PageHeader";
import SearchFilterBar from "../../../Shared/SearchFilterBar";
import Pagination from "../../../Shared/Pagination";
import EmptyState from "../../../Shared/EmptyState";
import { apiDownload, apiFetch } from "../../../../services/api";

const initialState = {
  loading: true,
  expenses: [],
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
        expenses: action.payload.data || [],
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
  { value: "serialId", label: "Expense ID" },
  { value: "category", label: "Category Name" },
  { value: "description", label: "Description" },
];

const AllExpense = () => {
  const { role, loading: authLoading } = useUserData();
  const [state, dispatch] = useReducer(reducer, initialState);
  const [exporting, setExporting] = useState(false);

  const isAdmin = role === "super-admin" || role === "admin";
  const canExport = isAdmin || role === "accountant";

  const handleExport = async (statement) => {
    setExporting(true);
    try {
      const formatter = new Intl.DateTimeFormat("en", {
        month: "long",
        year: "numeric",
      });
      const filename = `${statement}_${formatter.format(new Date()).replace(/\s+/g, "_")}.xlsx`;
      await apiDownload(`/expense/${statement}`, filename);
      toast.success("Financial statement exported!");
    } catch (error) {
      toast.error(error.message || "Export failed");
    } finally {
      setExporting(false);
    }
  };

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
      const data = await apiFetch(`/expense/all?${qs.toString()}`);
      if (active) dispatch({ type: "SET_DATA", payload: data || {} });
    };
    load();
    return () => {
      active = false;
    };
  }, [state.pageNumber, state.size, state.refetch]);

  if (state.loading || authLoading) return <Spinner label="Loading expenses..." />;

  return (
    <div>
      <PageHeader
        title="Hospital Expenses"
        count={state.count}
        subtitle="Track operational costs, supplies, maintenance, and export income statements"
        actions={
          <>
            {canExport && (
              <>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleExport("monthly-expense")}
                  className="hms-btn-outline text-xs"
                >
                  <FiDownload className="w-3.5 h-3.5" />
                  Expense Report
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleExport("income-statement")}
                  className="hms-btn-outline text-xs"
                >
                  <FiDownload className="w-3.5 h-3.5" />
                  Income Statement
                </button>
              </>
            )}
            {isAdmin && (
              <Link to="/expense/category/all" className="hms-btn-dark text-xs">
                <FiLayers className="w-3.5 h-3.5" />
                Categories
              </Link>
            )}
            <Link to="/expense/new" className="hms-btn-primary text-xs">
              <FiPlus className="w-4 h-4" />
              Add Expense
            </Link>
          </>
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
            placeholder="Search expenses..."
          />
        </div>

        {state.expenses.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No Expenses Found"
              description={
                state.search
                  ? "No expense entries matched your filter."
                  : "Record your first hospital operational expense."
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
                  <Link to="/expense/new" className="hms-btn-primary">
                    Record Expense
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
                    <th className="py-3 px-3 hidden sm:table-cell">ID</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3 hidden xl:table-cell">Description</th>
                    <th className="py-3 px-3 hidden md:table-cell">Date</th>
                    <th className="py-3 px-3">Amount</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {state.expenses.map((expense) => (
                    <ExpenseRow
                      key={expense._id}
                      expense={expense}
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

export default AllExpense;
