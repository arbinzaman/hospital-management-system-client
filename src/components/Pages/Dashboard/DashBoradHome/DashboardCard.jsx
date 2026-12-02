import React from "react";
import { Link } from "react-router-dom";

const ACCENT_MAP = {
  emerald: "bg-emerald-50 text-emerald-600 ring-emerald-500/20",
  teal: "bg-teal-50 text-teal-600 ring-teal-500/20",
  blue: "bg-sky-50 text-sky-600 ring-sky-500/20",
  amber: "bg-amber-50 text-amber-600 ring-amber-500/20",
  slate: "bg-tahiti-darkGreen text-emerald-300 ring-emerald-900/20",
};

const DashboardCard = ({ data }) => {
  const content = (
    <div className="hms-card p-5 flex items-center gap-4 hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 h-full">
      <div
        className={`w-14 h-14 rounded-2xl flex items-center justify-center ring-1 shrink-0 ${
          ACCENT_MAP[data?.accent] || ACCENT_MAP.emerald
        }`}
      >
        {data?.icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate">
          {data?.title}
        </p>
        <p className="text-3xl font-extrabold text-slate-900 mt-0.5 leading-none">
          {data?.count ?? 0}
        </p>
        {data?.subtitle && (
          <p className="text-xs text-slate-400 mt-1.5 truncate">{data.subtitle}</p>
        )}
      </div>
    </div>
  );

  if (data?.to) {
    return (
      <Link to={data.to} className="block">
        {content}
      </Link>
    );
  }
  return content;
};

export default DashboardCard;
