import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import CategoryRow from "./CategoryRow";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import EmptyState from "../../../Shared/EmptyState";
import { apiFetch } from "../../../../services/api";

const AllCategories = () => {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [refetch, setRefetch] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiFetch("/category/all").then((data) => {
      if (active) {
        setCategories(data?.data || []);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [refetch]);

  if (loading) return <Spinner label="Loading test catalog..." />;

  return (
    <div>
      <PageHeader
        title="Diagnostic Test Catalog"
        count={categories.length}
        subtitle="Manage top-level diagnostic departments, subcategories, pricing, and lab parameters"
        actions={
          <Link to="/category/new" className="hms-btn-primary">
            <FiPlus className="w-4 h-4" />
            New Category
          </Link>
        }
      />

      {categories.length === 0 ? (
        <EmptyState
          title="No Test Categories Found"
          description="Create a diagnostic department (e.g., Hematology, Radiology) to organize tests."
          action={
            <Link to="/category/new" className="hms-btn-primary">
              Add Category
            </Link>
          }
        />
      ) : (
        <div className="hms-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-3 hidden sm:table-cell">#</th>
                  <th className="py-3 px-3">Department / Category</th>
                  <th className="py-3 px-3 hidden lg:table-cell">Description</th>
                  <th className="py-3 px-3 hidden sm:table-cell">Tests</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {categories.map((category, i) => (
                  <CategoryRow
                    key={category._id}
                    category={category}
                    i={i}
                    refetch={refetch}
                    setRefetch={setRefetch}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllCategories;
