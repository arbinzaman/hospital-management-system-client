import React from "react";
import { Link } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import TestNameRow from "./TestNameRow";
import EmptyState from "../../../../../Shared/EmptyState";

const TestNames = ({ expense, setRefetch, refetch }) => {
  if (expense?.type !== "main") return null;
  const list = expense?.tests || [];

  return (
    <div className="hms-card overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Lab Parameters ({list.length})
          </h2>
          <p className="text-xs text-slate-500">
            Clinical analytes & reference ranges included when this test is ordered
          </p>
        </div>
        <Link to={`/testName/new/${expense._id}`} className="hms-btn-primary py-2 text-xs">
          <FiPlus className="w-3.5 h-3.5" />
          Add Parameter
        </Link>
      </div>

      {list.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="No Parameters Defined"
            description="Add lab test parameters (e.g., Hemoglobin, WBC Count) with reference ranges."
            action={
              <Link to={`/testName/new/${expense._id}`} className="hms-btn-primary text-xs">
                <FiPlus className="w-3.5 h-3.5" /> Add Parameter
              </Link>
            }
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Parameter Name</th>
                <th className="py-3 px-4">Reference Range</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {list.map((category, i) => (
                <TestNameRow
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
      )}
    </div>
  );
};

export default TestNames;
