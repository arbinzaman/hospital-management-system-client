import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaEdit } from "react-icons/fa";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import formatDate, { formatCurrency } from "../../../../utils/formatDate";
import Invoices from "./Invoices";
import { apiFetch } from "../../../../services/api";

const PcDetails = () => {
  const [pc, setPc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refetch, setRefetch] = useState(true);
  const { id } = useParams();

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiFetch(`/pc/${id}`).then((data) => {
      if (active) {
        setPc(data?.data || null);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [id, refetch]);

  if (loading) return <Spinner label="Loading partner details..." />;
  if (!pc) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={pc.name}
        subtitle={`PC #${pc.serialId} • ${pc.organization || "Referral Partner"}`}
        backTo="/pc"
        backLabel="Back to Referral Partners"
        actions={
          <Link to={`/pc/update/${id}`} className="hms-btn-primary text-xs">
            <FaEdit className="w-3.5 h-3.5" />
            Edit Partner
          </Link>
        }
      />

      {/* Commission KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="hms-card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Commission Earned
          </p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {formatCurrency(pc.totalCommission)}
          </p>
        </div>
        <div className="hms-card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Commission Paid
          </p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">
            {formatCurrency(pc.paidCommission)}
          </p>
        </div>
        <div className="hms-card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Pending Payout
          </p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">
            {formatCurrency(pc.unpaidCommission)}
          </p>
        </div>
      </div>

      {/* Partner Info Card */}
      <div className="hms-card p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">Phone</p>
          <p className="font-bold text-slate-800 mt-0.5">{pc.phone}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">Location</p>
          <p className="font-bold text-slate-800 mt-0.5">{pc.location}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">Added By</p>
          <p className="font-medium text-slate-700 mt-0.5">
            {pc.addedBy
              ? `${pc.addedBy.firstName} ${pc.addedBy.lastName}`
              : "Admin"}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">Registered</p>
          <p className="font-medium text-slate-700 mt-0.5">
            {formatDate(pc.createdAt)}
          </p>
        </div>
      </div>

      <Invoices
        expense={pc}
        refetch={refetch}
        setRefetch={setRefetch}
      />
    </div>
  );
};

export default PcDetails;
