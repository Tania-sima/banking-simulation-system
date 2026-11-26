
import React, { useContext } from "react";
import { useNavigate } from "react-router";
import {
  Search,
  Bell,
  Menu,
  LogOut,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import Swal from "sweetalert2";
import { AuthContext } from "../../context/AuthProvider";
import { UnityPayLogo } from "../../components/Navbar";

const AdminNavbar = ({ onToggleSidebar }) => {
  const { logoutUser, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutUser();

      await Swal.fire({
        icon: "success",
        title: "Logged Out!",
        text: "You have successfully logged out of UnityPay.",
        confirmButtonColor: "#028090",
        timer: 1800,
        timerProgressBar: true,
      });

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);

      Swal.fire({
        icon: "error",
        title: "Logout Failed!",
        text: "Something went wrong. Please try again.",
        confirmButtonColor: "#028090",
      });
    }
  };

  const adminName = user?.displayName || "Administrator";

  const initials = adminName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-sm">

      <div className="min-h-[68px] sm:min-h-[76px] px-3 sm:px-5 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">

        {/* Left Section */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">

          {/* Mobile Menu */}
          <button
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
            className="lg:hidden shrink-0 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 active:bg-slate-200 transition"
          >
            <Menu size={21} />
          </button>

          {/* Logo */}
          <div className="hidden sm:block shrink-0">
            <UnityPayLogo showTagline={false} iconSize={34} />
          </div>

          <div className="hidden sm:block h-8 w-px bg-slate-200"></div>

          {/* Admin Title */}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h2 className="text-sm sm:text-base font-bold text-[#0B2545] whitespace-nowrap">
                Admin Panel
              </h2>

              <span className="hidden md:flex items-center gap-1 px-2 py-1 rounded-md bg-[#028090]/10 text-[#028090] text-[9px] font-bold uppercase tracking-wider">
                <ShieldCheck size={11} />
                Secure
              </span>
            </div>

            <p className="hidden xs:block text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">
              Manage your banking platform
            </p>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">

          {/* Search */}
          <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 w-44 lg:w-60 xl:w-72 focus-within:border-[#028090] focus-within:bg-white transition">
            <Search size={16} className="shrink-0 text-[#028090]" />

            <input
              type="text"
              placeholder="Search anything..."
              className="bg-transparent outline-none text-xs text-slate-700 w-full placeholder:text-slate-400"
            />

            <span className="text-[9px] text-slate-400 border border-slate-200 rounded px-1.5 py-0.5">
              /
            </span>
          </div>

          {/* Notification */}
          <button
            title="Notifications"
            aria-label="Notifications"
            className="relative shrink-0 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl text-slate-500 hover:text-[#028090] hover:bg-[#028090]/5 active:bg-[#028090]/10 transition"
          >
            <Bell size={19} />

            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white"></span>
          </button>

          <div className="hidden sm:block h-8 w-px bg-slate-200"></div>

          {/* Admin Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">

            <div className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#0B2545] to-[#028090] text-white flex items-center justify-center text-xs font-bold shadow-sm">
              {initials}
            </div>

            <div className="hidden sm:block min-w-0">
              <p className="text-xs font-bold text-[#0B2545] max-w-28 truncate">
                {adminName}
              </p>

              <p className="text-[10px] text-[#028090] font-medium">
                Administrator
              </p>
            </div>

            <ChevronDown
              size={14}
              className="hidden sm:block shrink-0 text-slate-400"
            />
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-100 hover:text-rose-600 active:bg-rose-200 transition"
          >
            <LogOut size={17} />
          </button>

        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
