
import React from "react";
import { NavLink } from "react-router";
import {
  LayoutDashboard,
  Users,
  Landmark,
  ArrowLeftRight,
  Wallet,
  X,
  ShieldCheck,
  ChevronRight,
  UserRound,
} from "lucide-react";
import { UnityPayLogo } from "../../components/Navbar";

const menuItems = [
  {
    name: "Dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: "Manage Users",
    path: "/admin/users",
    icon: Users,
  },
  {
    name: "Bank Accounts",
    path: "/admin/accounts",
    icon: Landmark,
  },
  {
  name: "Manage Agents",
  path: "/admin/agents",
  icon: UserRound,
  },
  {
    name: "Transactions",
    path: "/admin/transactions",
    icon: ArrowLeftRight,
  },
  {
    name: "Deposit Records",
    path: "/admin/deposits",
    icon: Wallet,
  },
  
];

const AdminSidebar = ({ isOpen, onClose }) => {
  return (
    <>
      {/* Mobile Overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-[#0B2545]/40 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          isOpen
            ? "opacity-100 visible"
            : "opacity-0 invisible pointer-events-none"
        }`}
      />

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-[76px] left-0 z-50 lg:z-20
        h-screen lg:h-[calc(100vh-76px)] w-[270px] shrink-0
        bg-white border-r border-slate-200
        flex flex-col
        transition-transform duration-300 ease-in-out
        ${
          isOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100 lg:hidden">
          <UnityPayLogo showTagline={false} iconSize={32} />

          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Desktop Section */}
        <div className="hidden lg:block px-5 pt-7 pb-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Administration
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-5 lg:py-2 overflow-y-auto">
          <p className="lg:hidden text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 px-3 mb-4">
            Administration
          </p>

          <div className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? "bg-[#028090]/10 text-[#028090] shadow-sm"
                        : "text-slate-500 hover:bg-slate-50 hover:text-[#0B2545]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-3">
                        <Icon
                          size={19}
                          strokeWidth={isActive ? 2.4 : 1.9}
                        />
                        <span>{item.name}</span>
                      </div>

                      {isActive && (
                        <ChevronRight size={16} />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Security Card */}
        <div className="p-4 mt-auto">
          <div className="rounded-2xl bg-gradient-to-br from-[#0B2545] to-[#134074] p-4 text-white relative overflow-hidden">
            <div className="absolute -right-5 -top-5 w-20 h-20 rounded-full bg-white/5" />

            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center mb-3">
                <ShieldCheck size={19} className="text-[#45D6C0]" />
              </div>

              <h3 className="text-xs font-bold">
                Secure Administration
              </h3>

              <p className="text-[10px] text-slate-300 mt-1 leading-relaxed">
                Manage UnityPay banking operations securely.
              </p>

              <div className="flex items-center gap-1.5 mt-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#45D6C0]" />
                <span className="text-[9px] text-[#45D6C0] font-semibold">
                  Admin Access Active
                </span>
              </div>
            </div>
          </div>

          <p className="text-center text-[10px] text-slate-400 mt-4">
            UnityPay Admin Panel © 2026
          </p>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
