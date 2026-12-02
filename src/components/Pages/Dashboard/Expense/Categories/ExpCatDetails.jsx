import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaEdit } from "react-icons/fa";
import Spinner from "../../../../Shared/Spinner";
import PageHeader from "../../../../Shared/PageHeader";
import useUserData from "../../../../Hooks/useUserData";
import { apiFetch } from "../../../../../services/api";

const ExpCatDetails = () => {
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const { categoryId } = useParams();
  const { role } = useUserData();
  const isAdmin = role === "admin" || role === "super-admin";

  useEffect(() => {
    let active = true;
    apiFetch(`/expense/category/${categoryId}`).then((data) => {
      if (active) {
        setCategory(data?.data || null);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [categoryId]);

  if (loading) return <Spinner />;
  if (!category) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title={category.name}
        subtitle="Expense category profile"
        backTo="/expense/category/all"
        backLabel="Back to Expense Categories"
        actions={
          isAdmin && (
            <Link to={`/expense/category/update/${categoryId}`} className="hms-btn-primary text-xs">
              <FaEdit className="w-3.5 h-3.5" />
              Edit Category
            </Link>
          )
        }
      />
      <div className="hms-card p-6 space-y-3 text-sm">
        <div>
          <p className="text-xs font-bold uppercase text-slate-400">Name</p>
          <p className="text-lg font-bold text-slate-900 mt-0.5">{category.name}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase text-slate-400">Description</p>
          <p className="text-slate-700 mt-0.5">{category.description || "N/A"}</p>
        </div>
      </div>
    </div>
  );
};

export default ExpCatDetails;
