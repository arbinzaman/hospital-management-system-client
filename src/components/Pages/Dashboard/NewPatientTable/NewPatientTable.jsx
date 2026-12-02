import React from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiPlus } from "react-icons/fi";
import useUserData from "../../../Hooks/useUserData";
import formatDate from "../../../../utils/formatDate";
import StatusBadge from "../../../Shared/StatusBadge";

const NewPatientTable = ({ newPatients = [] }) => {
  const { role } = useUserData();
  const canAdd =
    role === "admin" || role === "receptionist" || role === "super-admin";

  return (
    <div className="hms-card overflow-hidden">
      <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Recent Patients (Last 7 Days)
          </h2>
          <p className="text-xs text-slate-500">
            Latest registrations and clinical profiles
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/patients"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
          >
            View All <FiArrowRight className="w-3.5 h-3.5" />
          </Link>
          {canAdd && (
            <Link to="/addapatient" className="hms-btn-primary py-1.5 px-3 text-xs">
              <FiPlus className="w-3.5 h-3.5" />
              Add New
            </Link>
          )}
        </div>
      </div>

      {newPatients.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-sm font-semibold text-slate-600">
            No new patients registered in the last 7 days.
          </p>
          {canAdd && (
            <Link to="/addapatient" className="hms-btn-dark mt-4 text-xs py-2">
              Register First Patient
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-3 sm:px-4">Patient</th>
                <th className="py-3 px-3 sm:px-4 hidden 2xl:table-cell">Patient ID</th>
                <th className="py-3 px-3 sm:px-4 hidden md:table-cell">Registered</th>
                <th className="py-3 px-3 sm:px-4">Status</th>
                <th className="py-3 px-3 sm:px-4 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {newPatients.map((patient) => (
                <tr
                  key={patient._id}
                  className="hover:bg-emerald-50/30 transition-colors"
                >
                  <td className="py-3 px-2.5 sm:px-4 min-w-0">
                    <Link
                      to={`/patient/newpatientprofile/${patient._id}`}
                      className="font-semibold text-slate-900 hover:text-emerald-600 transition block truncate max-w-[135px] sm:max-w-[230px]"
                    >
                      {patient.name}
                    </Link>
                    <p className="text-[11px] text-slate-400 truncate max-w-[135px] sm:max-w-[230px]">
                      <span className="font-mono 2xl:hidden">{patient.serialId}</span>
                      <span className="hidden sm:inline 2xl:hidden"> • </span>
                      <span className="hidden sm:inline">{patient.phone}</span>
                    </p>
                  </td>
                  <td className="py-3 px-2.5 sm:px-4 font-mono text-xs font-semibold text-slate-600 hidden 2xl:table-cell whitespace-nowrap">
                    {patient.serialId}
                  </td>
                  <td className="py-3 px-2.5 sm:px-4 text-xs text-slate-500 hidden md:table-cell whitespace-nowrap">
                    {formatDate(patient.createdAt)}
                  </td>
                  <td className="py-3 px-2 sm:px-4 whitespace-nowrap">
                    <StatusBadge
                      variant={patient.admitted ? "info" : "success"}
                      dot
                    >
                      {patient.admitted ? "Admitted" : "Outpatient"}
                    </StatusBadge>
                  </td>
                  <td className="py-3 px-2.5 sm:px-4 text-right whitespace-nowrap">
                    <Link
                      to={`/patient/newpatientprofile/${patient._id}`}
                      className="inline-flex items-center px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
                    >
                      Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default NewPatientTable;
