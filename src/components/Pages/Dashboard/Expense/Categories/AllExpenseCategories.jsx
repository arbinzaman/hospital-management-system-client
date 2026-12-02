import React, { useEffect, useReducer } from "react";
import { Link } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import ExpCatRow from "./ExpCatRow";
import useUserData from "../../../../Hooks/useUserData";
import Spinner from "../../../../Shared/Spinner";
import PageHeader from "../../../../Shared/PageHeader";
import SearchFilterBar from "../../../../Shared/SearchFilterBar";
import Pagination from "../../../../Shared/Pagination";
import EmptyState from "../../../../Shared/EmptyState";
import { apiFetch } from "../../../../../services/api";

const initialState = {
  loading: true,
  categories: [],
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
        categories: action.payload.data || [],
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

const AllExpenseCategories = () => {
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
      const data = await apiFetch(`/expense/category/all?${qs.toString()}`);
      if (active) dispatch({ type: "SET_DATA", payload: data || {} });
    };
    load();
    return () => {
      active = false;
    };
  }, [state.pageNumber, state.size, state.refetch]);

  if (state.loading || authLoading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Expense Categories"
        count={state.count}
        subtitle="Organize hospital expenditures by department and cost center"
        backTo="/expense/all"
        backLabel="Back to Expenses"
        actions={
          <Link to="/expense/category/new" className="hms-btn-primary text-xs">
            <FiPlus className="w-4 h-4" />
            New Category
          </Link>
        }
      />

      <div className="hms-card overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <SearchFilterBar
            options={[{ value: "name", label: "Category Name" }]}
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
            placeholder="Search categories..."
          />
        </div>

        {state.categories.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No Expense Categories Found"
              action={
                <Link to="/expense/category/new" className="hms-btn-primary">
                  Create Category
                </Link>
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
                    <th className="py-3 px-3">Category Name</th>
                    <th className="py-3 px-3 hidden lg:table-cell">Description</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {state.categories.map((cat, i) => (
                    <ExpCatRow
                      key={cat._id}
                      i={(state.pageNumber - 1) * state.size + i}
                      expense={cat}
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

export default AllExpenseCategories;
