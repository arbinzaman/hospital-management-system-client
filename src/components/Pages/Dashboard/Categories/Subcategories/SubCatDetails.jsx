import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaEdit } from "react-icons/fa";
import Spinner from "../../../../Shared/Spinner";
import PageHeader from "../../../../Shared/PageHeader";
import StatusBadge from "../../../../Shared/StatusBadge";
import TestNames from "./TestName/TestNames";
import { formatCurrency } from "../../../../../utils/formatDate";
import { apiFetch } from "../../../../../services/api";

const SubCatDetails = () => {
  const [subCat, setSubCat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refetch, setRefetch] = useState(true);
  const { categoryId } = useParams();

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiFetch(`/sub_category/${categoryId}`).then((data) => {
      if (active) {
        setSubCat(data?.data || null);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [categoryId, refetch]);

  if (loading) return <Spinner label="Loading test details..." />;
  if (!subCat) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={subCat.name}
        subtitle={subCat.description || "Diagnostic test configuration & lab parameters"}
        backTo={subCat?.mainCategory?._id ? `/category/${subCat.mainCategory._id}` : "/categories"}
        backLabel={`Back to ${subCat?.mainCategory?.name || "Categories"}`}
        actions={
          <Link to={`/subCategory/update/${categoryId}`} className="hms-btn-primary text-xs">
            <FaEdit className="w-3.5 h-3.5" />
            Edit Test
          </Link>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="hms-card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Test Charge
          </p>
          <p className="text-xl font-extrabold text-emerald-700 mt-1">
            {formatCurrency(subCat.charge)}
          </p>
        </div>
        <div className="hms-card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            PC Commission
          </p>
          <p className="text-xl font-extrabold text-slate-900 mt-1">
            {subCat.pcRate}%
          </p>
        </div>
        <div className="hms-card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Report Type
          </p>
          <div className="mt-1.5">
            <StatusBadge variant="info">{subCat.type}</StatusBadge>
          </div>
        </div>
        <div className="hms-card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Specimen / Nature
          </p>
          <p className="text-sm font-bold text-slate-800 mt-1.5 capitalize">
            {subCat.nature || "N/A"}
          </p>
        </div>
      </div>

      <TestNames expense={subCat} refetch={refetch} setRefetch={setRefetch} />
    </div>
  );
};

export default SubCatDetails;
