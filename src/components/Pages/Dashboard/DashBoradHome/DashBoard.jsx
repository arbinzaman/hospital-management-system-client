import React, { useEffect, useState } from "react";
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
import { FiPlus, FiTrendingDown, FiTrendingUp, FiClock, FiActivity } from "react-icons/fi";
import DashboardCard from "./DashboardCard";
import NewPatientTable from "../NewPatientTable/NewPatientTable";
import Spinner from "../../../Shared/Spinner";
import { apiFetch } from "../../../../services/api";
import { useAuth } from "../../../../context/AuthContext";
import { formatCurrency } from "../../../../utils/formatDate";

const DashBoard = () => {
  const { user, role } = useAuth();
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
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
      to: role === "doctor" ? "/myappointment" : canCreatePatient ? "/appointment" : null,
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

  const tileClassName = ({ date, view }) => {
    const today = new Date();
    if (
      view === "month" &&
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    ) {
      return "today";
    }
    return null;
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
            • {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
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
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="hms-card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <FiTrendingUp className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">
                Collected Revenue
              </p>
              <p className="text-base sm:text-lg font-extrabold text-slate-900">
                {formatCurrency(stats.totalRevenue)}
              </p>
            </div>
          </div>

          <div className="hms-card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <FiClock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">
                Pending Dues
              </p>
              <p className="text-base sm:text-lg font-extrabold text-amber-600">
                {formatCurrency(stats.pendingDue)}
              </p>
            </div>
          </div>

          <div className="hms-card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <FiTrendingDown className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">
                Total Expenses
              </p>
              <p className="text-base sm:text-lg font-extrabold text-slate-900">
                {formatCurrency(stats.totalExpenses)}
              </p>
            </div>
          </div>

          <div className="hms-card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <FiActivity className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">
                Pending Lab Tests
              </p>
              <p className="text-base sm:text-lg font-extrabold text-sky-700">
                {stats.pendingTests} Reports
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Calendar + Recent Patients */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 hms-card p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900">Hospital Schedule</h2>
            <span className="text-xs font-semibold text-emerald-600">
              {selectedDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </span>
          </div>
          <Calendar
            className="hms-calendar"
            value={selectedDate}
            onChange={setSelectedDate}
            tileClassName={tileClassName}
          />
        </div>

        <div className="lg:col-span-8">
          <NewPatientTable newPatients={stats.newPatients} />
        </div>
      </div>
    </div>
  );
};

export default DashBoard;
