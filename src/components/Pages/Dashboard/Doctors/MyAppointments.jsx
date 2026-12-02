import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaFilePrescription } from "react-icons/fa";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import Pagination from "../../../Shared/Pagination";
import EmptyState from "../../../Shared/EmptyState";
import StatusBadge from "../../../Shared/StatusBadge";
import formatDate from "../../../../utils/formatDate";
import { apiFetch } from "../../../../services/api";

const MyAppointments = () => {
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [count, setCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const size = 10;

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const data = await apiFetch(
        `/appointment/my-appointments?page=${pageNumber}&limit=${size}`
      );
      if (active) {
        setCount(data?.total || 0);
        setAppointments(data?.data || []);
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [pageNumber]);

  if (loading) return <Spinner label="Loading your consultations..." />;

  return (
    <div>
      <PageHeader
        title="My Appointments"
        count={count}
        subtitle="Consultations assigned to you — view patient profiles and write digital prescriptions"
      />

      {appointments.length === 0 ? (
        <EmptyState
          title="No Appointments Assigned"
          description="You currently have no scheduled consultations."
        />
      ) : (
        <div className="hms-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Appt ID</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4 hidden md:table-cell">Reason</th>
                  <th className="py-3 px-4">Rx Status</th>
                  <th className="py-3 px-4 text-right">Prescription</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {appointments.map((appointment, i) => {
                  const hasRx =
                    (appointment?.diagnosis?.length || 0) > 0 ||
                    (appointment?.medicines?.length || 0) > 0;
                  return (
                    <tr
                      key={appointment._id}
                      className="hover:bg-emerald-50/30 transition-colors"
                    >
                      <td className="py-3 px-4 text-xs font-semibold text-slate-400">
                        {(pageNumber - 1) * size + i + 1}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="font-mono text-xs font-semibold text-slate-700">
                          {appointment.serialId}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {formatDate(appointment.createdAt)}
                        </p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Link
                          to={`/patient/newpatientprofile/${appointment?.patient?._id}`}
                          className="font-semibold text-slate-900 hover:text-emerald-600 transition"
                        >
                          {appointment?.patient?.name}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {appointment?.patient?.age}y • {appointment?.patient?.gender}
                        </p>
                      </td>
                      <td className="py-3 px-4 hidden md:table-cell text-xs text-slate-600 max-w-xs truncate">
                        {appointment?.reason}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusBadge variant={hasRx ? "success" : "warning"} dot>
                          {hasRx ? "Prescribed" : "Pending"}
                        </StatusBadge>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <Link
                          to={`/updatepresciption/${appointment._id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white transition"
                        >
                          <FaFilePrescription className="w-3.5 h-3.5" />
                          <span>{hasRx ? "Update Rx" : "Write Rx"}</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            page={pageNumber}
            totalCount={count}
            pageSize={size}
            onPageChange={setPageNumber}
          />
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
