import React from "react";
import { FiInbox } from "react-icons/fi";

const EmptyState = ({ title = "No Records Found", description, icon, action }) => {
  return (
    <div className="hms-card p-8 sm:p-12 text-center my-6">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
        {icon || <FiInbox className="w-7 h-7" />}
      </div>
      <h3 className="text-lg font-bold text-slate-800">{title}</h3>
      {description && (
        <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex justify-center gap-3 flex-wrap">{action}</div>}
    </div>
  );
};

export default EmptyState;
