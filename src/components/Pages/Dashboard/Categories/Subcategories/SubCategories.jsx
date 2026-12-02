import React from "react";
import { Link } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import SubCatRow from "./SubCatRow";
import EmptyState from "../../../../Shared/EmptyState";

const SubCategories = ({ expense, setRefetch, refetch }) => {
  const list = expense?.subCategories || [];

  return (
    <div className="hms-card overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Diagnostic Tests / Sub-Categories ({list.length})
          </h2>
          <p className="text-xs text-slate-500">
            Configure test pricing, PC referral rate, specimen type, and report format
          </p>
        </div>
        <Link to={`/subCategory/new/${expense?._id}`} className="hms-btn-primary py-2 text-xs">
          <FiPlus className="w-3.5 h-3.5" />
          Add Test
        </Link>
      </div>

      {list.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="No Sub-Categories Yet"
            description="Add a diagnostic test under this department."
            action={
              <Link to={`/subCategory/new/${expense?._id}`} className="hms-btn-primary text-xs">
                <FiPlus className="w-3.5 h-3.5" /> Add Test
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
                <th className="py-3 px-4">Test Name</th>
                <th className="py-3 px-4">Charge</th>
                <th className="py-3 px-4 hidden sm:table-cell">PC Rate</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4 hidden md:table-cell">Specimen / Nature</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {list.map((category, i) => (
                <SubCatRow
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

export default SubCategories;
