import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { toast } from "react-toastify";
import {
  FaBed,
  FaCalendarCheck,
  FaFileInvoiceDollar,
  FaFlask,
  FaHospitalUser,
  FaUserMd,
  FaUserPlus,
} from "react-icons/fa";
import {
  FiPlus,
  FiTrendingDown,
  FiTrendingUp,
  FiClock,
  FiActivity,
  FiChevronLeft,
  FiChevronRight,
  FiChevronsLeft,
  FiChevronsRight,
  FiCalendar,
} from "react-icons/fi";
import DashboardCard from "./DashboardCard";
import NewPatientTable from "../NewPatientTable/NewPatientTable";
import Spinner from "../../../Shared/Spinner";
import { apiFetch } from "../../../../services/api";
import { useAuth } from "../../../../context/AuthContext";
import { formatCurrency } from "../../../../utils/formatDate";

const toDateKey = (dateLike) => {
  if (!dateLike) return null;
  const d = new Date(dateLike);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const DashBoard = () => {
  const { user, role } = useAuth();
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [activeStartDate, setActiveStartDate] = useState(() => new Date());
  const [stats, setStats] = useState({
    totalPatientsCount: 0,
    totalDoctorsCount: 0,
    availableDoctorsCount: 0,
    totalBeds: 0,
    availableBeds: 0,
    newPatientsCount: 0,
    newPatients: [],
    totalRevenue: 0,
    pendingDue: 0,
    totalExpenses: 0,
    pendingTests: 0,
    totalAppointments: 0,
    scheduleAppointments: [],
  });

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const result = await apiFetch("/dashboard");
        if (active && result?.status === "success" && result?.data) {
          setStats((prev) => ({ ...prev, ...result.data }));
        } else if (active && result?.error) {
          toast.error(result.error);
        }
      } catch (err) {
        if (active) toast.error(err.message || "Failed to load dashboard");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, [role]);

  const isAdminOrFinance =
    role === "super-admin" || role === "admin" || role === "accountant";
  const canCreatePatient =
    role === "super-admin" || role === "admin" || role === "receptionist";

  const cards = [
    {
      title: "Total Patients",
      subtitle: "Registered profiles",
      icon: <FaHospitalUser className="w-6 h-6" />,
      count: stats.totalPatientsCount,
      accent: "emerald",
      to: "/patients",
    },
    {
      title: "Medical Doctors",
      subtitle: "Specialist staff",
      icon: <FaUserMd className="w-6 h-6" />,
      count: stats.totalDoctorsCount,
      accent: "teal",
      to: role === "super-admin" || role === "admin" ? "/doctors" : null,
    },
    {
      title: "Hospital Beds",
      subtitle: "Across all wards",
      icon: <FaBed className="w-6 h-6" />,
      count: stats.totalBeds,
      accent: "slate",
      to: canCreatePatient ? "/beds" : null,
    },
    {
      title: "New Patients (7d)",
      subtitle: "Recent intake",
      icon: <FaUserPlus className="w-6 h-6" />,
      count: stats.newPatientsCount,
      accent: "blue",
      to: "/patients",
    },
    {
      title: "Available Doctors",
      subtitle: "Active on duty",
      icon: <FaCalendarCheck className="w-6 h-6" />,
      count: stats.availableDoctorsCount,
      accent: "emerald",
      to:
        role === "doctor"
          ? "/myappointment"
          : canCreatePatient
          ? "/appointment"
          : null,
    },
    {
      title: "Available Beds",
      subtitle: `${Math.max(0, stats.totalBeds - stats.availableBeds)} occupied`,
      icon: <FaBed className="w-6 h-6" />,
      count: stats.availableBeds,
      accent: "amber",
      to: canCreatePatient ? "/beds" : null,
    },
  ];

  const eventsByDate = useMemo(() => {
    const map = {};
    const addEvent = (key, item) => {
      if (!key) return;
      if (!map[key]) map[key] = [];
      map[key].push(item);
    };
    (stats.scheduleAppointments || []).forEach((appt) => {
      const doctorName = appt?.appointed_to
        ? `${appt.appointed_to.firstName} ${appt.appointed_to.lastName}`
        : "Physician";
      addEvent(toDateKey(appt.createdAt), {
        id: `${appt._id}-visit`,
        apptId: appt._id,
        patientName: appt?.patient?.name || "Patient",
        doctorName,
        kind: "Consultation",
        reason: appt.reason || "Clinical visit",
      });
      if (appt.nextVisit) {
        addEvent(toDateKey(appt.nextVisit), {
          id: `${appt._id}-followup`,
          apptId: appt._id,
          patientName: appt?.patient?.name || "Patient",
          doctorName,
          kind: "Follow-up",
          reason: appt.reason || "Scheduled follow-up",
        });
      }
    });
    return map;
  }, [stats.scheduleAppointments]);

  const todayKey = toDateKey(new Date());
  const selectedKey = toDateKey(selectedDate);
  const selectedEvents = eventsByDate[selectedKey] || [];
  const isViewingToday =
    selectedKey === todayKey &&
    activeStartDate.getMonth() === new Date().getMonth() &&
    activeStartDate.getFullYear() === new Date().getFullYear();

  const handleJumpToday = () => {
    const now = new Date();
    setSelectedDate(now);
    setActiveStartDate(now);
  };

  if (loading) return <Spinner label="Loading clinical overview..." />;

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-tahiti-darkGreen via-[#1d4236] to-emerald-900 p-5 sm:p-6 text-white shadow-card flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
            Clinical Operations Overview
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold mt-1">
            Welcome back, {user?.firstName || "Team Member"}
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/80 mt-1">
            Logged in as <span className="capitalize font-semibold text-white">{role}</span>{" "}
            •{" "}
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {canCreatePatient && (
            <Link
              to="/addapatient"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-tahiti-darkGreen font-bold text-xs sm:text-sm transition shadow-sm"
            >
              <FiPlus className="w-4 h-4" />
              New Patient
            </Link>
          )}
          {(canCreatePatient || role === "accountant") && (
            <Link
              to="/payment/invoice/createinvoice"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-xs sm:text-sm transition"
            >
              <FaFileInvoiceDollar className="w-3.5 h-3.5" />
              Create Invoice
            </Link>
          )}
          {(role === "super-admin" || role === "admin" || role === "labaratorist") && (
            <Link
              to="/tests"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-xs sm:text-sm transition"
            >
              <FaFlask className="w-3.5 h-3.5" />
              Lab Queue ({stats.pendingTests})
            </Link>
          )}
          {role === "doctor" && (
            <Link
              to="/myappointment"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-tahiti-darkGreen font-bold text-xs sm:text-sm transition"
            >
              <FaCalendarCheck className="w-4 h-4" />
              My Appointments
            </Link>
          )}
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
        {cards.map((card, i) => (
          <DashboardCard key={i} data={card} />
        ))}
      </div>

      {/* Financial & Lab Summary Strip */}
      {isAdminOrFinance && (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          <div className="hms-card p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <FiTrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Collected Revenue
              </p>
              <p className="text-base sm:text-lg font-extrabold text-slate-900 whitespace-nowrap">
                {formatCurrency(stats.totalRevenue)}
              </p>
            </div>
          </div>

          <div className="hms-card p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <FiClock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Pending Dues
              </p>
              <p className="text-base sm:text-lg font-extrabold text-amber-600 whitespace-nowrap">
                {formatCurrency(stats.pendingDue)}
              </p>
            </div>
          </div>

          <div className="hms-card p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <FiTrendingDown className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Total Expenses
              </p>
              <p className="text-base sm:text-lg font-extrabold text-slate-900 whitespace-nowrap">
                {formatCurrency(stats.totalExpenses)}
              </p>
            </div>
          </div>

          <div className="hms-card p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <FiActivity className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Pending Lab Tests
              </p>
              <p className="text-base sm:text-lg font-extrabold text-sky-700 whitespace-nowrap">
                {stats.pendingTests} Reports
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Calendar + Recent Patients */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-4 hms-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-bold text-slate-900 whitespace-nowrap">
              Hospital Schedule
            </h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0">
              <FiCalendar className="w-3 h-3 text-emerald-600" />
              {selectedDate.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>

          <Calendar
            className="hms-calendar"
            locale="en-US"
            value={selectedDate}
            activeStartDate={activeStartDate}
            onActiveStartDateChange={({ activeStartDate: nextStart }) => {
              if (nextStart) setActiveStartDate(nextStart);
            }}
            onChange={(val) => {
              const next = Array.isArray(val) ? val[0] : val;
              if (next instanceof Date && !Number.isNaN(next.getTime())) {
                setSelectedDate(next);
              }
            }}
            prevLabel={<FiChevronLeft className="w-4 h-4" />}
            nextLabel={<FiChevronRight className="w-4 h-4" />}
            prev2Label={<FiChevronsLeft className="w-4 h-4" />}
            next2Label={<FiChevronsRight className="w-4 h-4" />}
            tileContent={({ date, view }) => {
              if (view !== "month") return null;
              const hasEvents = (eventsByDate[toDateKey(date)] || []).length > 0;
              return hasEvents ? <span className="hms-cal-dot" /> : null;
            }}
          />

          {/* Selected Date Agenda */}
          <div className="mt-4 pt-3.5 border-t border-slate-100">
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {selectedDate.toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}{" "}
                Schedule
              </p>
              <div className="flex items-center gap-2 shrink-0">
                {!isViewingToday && (
                  <button
                    type="button"
                    onClick={handleJumpToday}
                    className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
                  >
                    Today
                  </button>
                )}
                <span className="text-[11px] font-semibold text-emerald-700">
                  {selectedEvents.length}{" "}
                  {selectedEvents.length === 1 ? "visit" : "visits"}
                </span>
              </div>
            </div>

            {selectedEvents.length === 0 ? (
              <p className="text-xs text-slate-400 py-1.5">
                No consultations or follow-ups scheduled for this date.
              </p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {selectedEvents.slice(0, 4).map((ev) => (
                  <Link
                    key={ev.id}
                    to={`/updatepresciption/${ev.apptId}`}
                    className="flex items-start justify-between gap-2 p-2 rounded-xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-100 hover:border-emerald-200 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">
                        {ev.patientName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {ev.doctorName}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        ev.kind === "Follow-up"
                          ? "bg-sky-50 text-sky-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {ev.kind}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="xl:col-span-8 min-w-0">
          <NewPatientTable newPatients={stats.newPatients} />
        </div>
      </div>
    </div>
  );
};

export default DashBoard;
