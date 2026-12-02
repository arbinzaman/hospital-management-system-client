import React from "react";

const Spinner = ({ fullScreen = false, bg = false, label = "Loading..." }) => {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? "min-h-screen" : "min-h-[55vh]"
      } ${bg ? "bg-slate-50" : ""}`}
    >
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-4 border-emerald-100" />
        <div className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        {label}
      </p>
    </div>
  );
};

export default Spinner;
