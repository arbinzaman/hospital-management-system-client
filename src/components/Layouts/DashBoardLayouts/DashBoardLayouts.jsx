import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import Navbar from "../../Shared/Navbar";
import Profile from "../../Pages/Dashboard/Users/UserProfie/Profile";
import useUserData from "../../Hooks/useUserData";
import { MdDashboard } from "react-icons/md";
import { ImLab } from "react-icons/im";
import {
  FaBed,
  FaFilePrescription,
  FaHospitalUser,
  FaUserAlt,
  FaUserMd,
} from "react-icons/fa";
import { TbFileInvoice } from "react-icons/tb";
import { VscReferences } from "react-icons/vsc";
import { BiMoneyWithdraw } from "react-icons/bi";
import { FiLayers, FiX } from "react-icons/fi";

const DashBoardLayouts = () => {
  const { user, role } = useUserData();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Auto-close mobile drawer on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const isAdmin = role === "super-admin" || role === "admin";
  const isReception = isAdmin || role === "receptionist";
  const isLab = isAdmin || role === "labaratorist";
  const isFinance = isReception || role === "accountant";
  const isDoctor = role === "doctor";

  const renderNavContent = (isMobileDrawer = false) => (
    <div className="flex flex-col h-full justify-between p-3.5 bg-tahiti-darkGreen text-white overflow-y-auto">
      <div>
        {isMobileDrawer && (
          <div className="flex items-center justify-between px-1 pb-3 mb-2 border-b border-white/10">
            <span className="text-sm font-extrabold tracking-tight">
              <span className="text-emerald-400">UNIECH</span> HMS
            </span>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        )}
        <Profile userInfo={user} />

        <div className="mt-4 pt-3 border-t border-white/10">
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-emerald-300/60">
            Hospital Navigation
          </p>
          <ul className="space-y-1">
            <li>
              <NavLink to="/" end className="hms-nav-link">
                <MdDashboard className="text-lg shrink-0" />
                <span>Dashboard</span>
              </NavLink>
            </li>

            <li>
              <NavLink to="/patients" className="hms-nav-link">
                <FaHospitalUser className="text-lg shrink-0" />
                <span>Patients</span>
              </NavLink>
            </li>

            {isAdmin && (
              <>
                <li>
                  <NavLink to="/doctors" className="hms-nav-link">
                    <FaUserMd className="text-lg shrink-0" />
                    <span>Doctors</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/alluser" className="hms-nav-link">
                    <FaUserAlt className="text-base shrink-0" />
                    <span>Staff & Users</span>
                  </NavLink>
                </li>
              </>
            )}

            {isDoctor && (
              <li>
                <NavLink to="/myappointment" className="hms-nav-link">
                  <FaFilePrescription className="text-lg shrink-0" />
                  <span>My Appointments</span>
                </NavLink>
              </li>
            )}

            {isFinance && (
              <li>
                <NavLink to="/appointment" className="hms-nav-link">
                  <FaFilePrescription className="text-lg shrink-0" />
                  <span>Appointments</span>
                </NavLink>
              </li>
            )}

            {isLab && (
              <>
                <li>
                  <NavLink to="/tests" className="hms-nav-link">
                    <ImLab className="text-base shrink-0" />
                    <span>Lab Tests</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/categories" className="hms-nav-link">
                    <FiLayers className="text-base shrink-0" />
                    <span>Test Catalog</span>
                  </NavLink>
                </li>
              </>
            )}

            {isReception && (
              <>
                <li>
                  <NavLink to="/beds" className="hms-nav-link">
                    <FaBed className="text-lg shrink-0" />
                    <span>Beds & Wards</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/pc" className="hms-nav-link">
                    <VscReferences className="text-lg shrink-0" />
                    <span>Referral Partners</span>
                  </NavLink>
                </li>
              </>
            )}

            {isFinance && (
              <>
                <li>
                  <NavLink to="/allinvoice" className="hms-nav-link">
                    <TbFileInvoice className="text-lg shrink-0" />
                    <span>Invoices</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/expense/all" className="hms-nav-link">
                    <BiMoneyWithdraw className="text-lg shrink-0" />
                    <span>Expenses</span>
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-white/10 px-2">
        <p className="text-[11px] text-emerald-200/70 flex items-center gap-1.5">
          <span>Powered by</span>
          <img className="w-4 h-4 inline rounded-sm" src="/favicon.ico" alt="UNIECH" />
          <span className="font-bold text-white">UNIECH</span>
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />

      <div className="flex flex-1 relative">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 sticky top-16 h-[calc(100vh-4rem)] border-r border-emerald-900/20 no-print">
          {renderNavContent(false)}
        </aside>

        {/* Mobile Slide-Over Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 w-72 max-w-[82vw] h-full shadow-2xl">
              {renderNavContent(true)}
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashBoardLayouts;
