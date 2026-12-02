import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiChevronDown, FiLogOut, FiMenu, FiRefreshCw, FiShield, FiX } from "react-icons/fi";
import { FaHeartbeat } from "react-icons/fa";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";

const Navbar = ({ sidebarOpen, onToggleSidebar }) => {
  const navigate = useNavigate();
  const { user, role, logout, isDemoMode, demoAccounts, switchDemoRole, resetDemo } =
    useAuth();

  const handleLogOut = () => {
    logout();
    toast.info("Logged out successfully");
    navigate("/user/login");
  };

  const handleRoleSwitch = async (e) => {
    const email = e.target.value;
    if (!email) return;
    const res = await switchDemoRole(email);
    if (res?.status === "success") {
      toast.success(`Switched to ${res.data.user.firstName} (${res.data.user.role})`);
      navigate("/");
    }
  };

  const handleResetDemo = () => {
    Swal.fire({
      title: "Reset Demo Data?",
      text: "This will restore all sample patients, invoices, lab tests, beds, and appointments back to defaults.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#00CC99",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Reset Data",
    }).then(async (res) => {
      if (res.isConfirmed) {
        await resetDemo();
        toast.success("Demo database restored to fresh state!");
        navigate("/");
      }
    });
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-tahiti-darkGreen text-white border-b border-emerald-900/60 shadow-sm no-print">
      <div className="h-full px-3 sm:px-6 flex items-center justify-between gap-2">
        {/* Left: Hamburger + Brand */}
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white transition shrink-0"
            aria-label="Toggle navigation menu"
          >
            {sidebarOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-md shrink-0">
              <FaHeartbeat className="w-4 h-4 sm:w-5 sm:h-5 text-tahiti-darkGreen" />
            </div>
            <div className="leading-tight whitespace-nowrap">
              <div className="flex items-center gap-1">
                <span className="text-sm sm:text-xl font-extrabold tracking-tight text-emerald-400">
                  UNIECH
                </span>
                <span className="text-sm sm:text-xl font-extrabold tracking-tight text-white">
                  HMS
                </span>
                {isDemoMode && (
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 ml-0.5">
                    Demo
                  </span>
                )}
              </div>
            </div>
          </Link>
        </div>

        {/* Right: Role Switcher + Reset + Logout */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          {isDemoMode && (
            <div className="flex items-center gap-1.5 min-w-0">
              <div className="relative flex items-center min-w-0">
                <FiShield className="w-3.5 h-3.5 text-emerald-300 absolute left-2.5 pointer-events-none hidden sm:block" />
                {/* Mobile concise role switcher */}
                <select
                  aria-label="Switch demo role"
                  value={user?.email || ""}
                  onChange={handleRoleSwitch}
                  className="sm:hidden appearance-none bg-white/10 hover:bg-white/15 text-white text-[11px] font-semibold rounded-xl pl-2.5 pr-6 py-2 border border-white/15 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 cursor-pointer max-w-[116px]"
                >
                  {demoAccounts.map((acc) => (
                    <option
                      key={acc._id}
                      value={acc.email}
                      className="text-slate-900 bg-white"
                    >
                      {acc.label}
                    </option>
                  ))}
                </select>
                {/* Desktop full role switcher */}
                <select
                  aria-label="Switch demo role"
                  value={user?.email || ""}
                  onChange={handleRoleSwitch}
                  className="hidden sm:block appearance-none bg-white/10 hover:bg-white/15 text-white text-xs font-semibold rounded-xl pl-8 pr-8 py-2 border border-white/15 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 cursor-pointer"
                >
                  {demoAccounts.map((acc) => (
                    <option
                      key={acc._id}
                      value={acc.email}
                      className="text-slate-900 bg-white"
                    >
                      {acc.label} — {acc.firstName}
                    </option>
                  ))}
                </select>
                <FiChevronDown className="w-3.5 h-3.5 text-emerald-200 absolute right-2 sm:right-2.5 pointer-events-none" />
              </div>

              <button
                type="button"
                onClick={handleResetDemo}
                title="Reset Demo Data"
                className="inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-200 hover:text-white text-xs font-semibold transition"
              >
                <FiRefreshCw className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Reset</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogOut}
            className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-rose-100 text-xs font-semibold transition"
            title={`Log out (${role})`}
          >
            <FiLogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
