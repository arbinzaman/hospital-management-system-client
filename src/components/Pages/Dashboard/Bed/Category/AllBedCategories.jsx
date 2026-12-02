import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import BedCategoryRow from "./BedCategoryRow";
import Spinner from "../../../../Shared/Spinner";
import PageHeader from "../../../../Shared/PageHeader";
import EmptyState from "../../../../Shared/EmptyState";
import { apiFetch } from "../../../../../services/api";

const AllBedCategories = () => {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [refetch, setRefetch] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiFetch("/bed/category").then((data) => {
      if (active) {
        setCategories(data?.data || []);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [refetch]);

  if (loading) return <Spinner label="Loading bed categories..." />;

  return (
    <div>
      <PageHeader
        title="Bed Categories"
        count={categories.length}
        subtitle="Configure inpatient ward tiers and daily tariff rates"
        backTo="/beds"
        backLabel="Back to Beds"
        actions={
          <Link to="/bed/createbedcategory" className="hms-btn-primary text-xs">
            <FiPlus className="w-4 h-4" />
            Add Bed Category
          </Link>
        }
      />

      {categories.length === 0 ? (
        <EmptyState
          title="No Bed Categories Found"
          description="Create ward categories such as ICU, CCU, Private Cabin, or General Ward."
          action={
            <Link to="/bed/createbedcategory" className="hms-btn-primary">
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
                  <th className="py-3 px-3">Category Name</th>
                  <th className="py-3 px-3 hidden lg:table-cell">Description</th>
                  <th className="py-3 px-3 hidden sm:table-cell">Daily Tariff</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {categories.map((category, i) => (
                  <BedCategoryRow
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

export default AllBedCategories;
