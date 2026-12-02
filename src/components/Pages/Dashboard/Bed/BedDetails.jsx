import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaEdit } from "react-icons/fa";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import StatusBadge from "../../../Shared/StatusBadge";
import useUserData from "../../../Hooks/useUserData";
import formatDate, { formatCurrency } from "../../../../utils/formatDate";
import { apiFetch } from "../../../../services/api";

const BedDetails = () => {
  const [bed, setBed] = useState(null);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  const { role } = useUserData();
  const isAdmin = role === "admin" || role === "super-admin";

  useEffect(() => {
    let active = true;
    apiFetch(`/bed/${id}`).then((data) => {
      if (active) {
        setBed(data?.data || null);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Spinner />;
  if (!bed) return null;

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title={`Bed ${bed.name}`}
        subtitle={`Serial #${bed.serialId} • ${bed?.category?.name || "Hospital Ward"}`}
        backTo="/beds"
        backLabel="Back to Beds"
        actions={
          isAdmin && (
            <Link to={`/bed/update/${id}`} className="hms-btn-primary text-xs">
              <FaEdit className="w-3.5 h-3.5" />
              Update Bed
            </Link>
          )
        }
      />

      <div className="hms-card p-6 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2 pb-4 border-b border-slate-100">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Availability Status
            </p>
            <div className="mt-1">
              <StatusBadge variant={bed.status ? "success" : "warning"} dot>
                {bed.status ? "Available for Admission" : "Currently Occupied"}
              </StatusBadge>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Daily Tariff
            </p>
            <p className="text-2xl font-extrabold text-emerald-700">
              {formatCurrency(bed?.category?.charge)}
              <span className="text-xs font-normal text-slate-500">/day</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase">Category</p>
            <p className="font-bold text-slate-800 mt-0.5">{bed?.category?.name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase">Assigned Patient</p>
            {bed?.patient ? (
              <Link
                to={`/patient/newpatientprofile/${bed.patient._id}`}
                className="font-bold text-emerald-700 hover:underline mt-0.5 inline-block"
              >
                {bed.patient.name} ({bed.patient.serialId})
              </Link>
            ) : (
              <p className="text-slate-500 mt-0.5">None</p>
            )}
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase">Created</p>
            <p className="font-medium text-slate-700 mt-0.5">{formatDate(bed.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase">Last Updated</p>
            <p className="font-medium text-slate-700 mt-0.5">{formatDate(bed.updatedAt)}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs text-slate-400 font-semibold uppercase">Description</p>
            <p className="text-slate-700 mt-0.5">{bed.description || "N/A"}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BedDetails;
