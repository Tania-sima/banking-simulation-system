
import React from "react";
import {
  Users,
  Landmark,
  ArrowLeftRight,
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Plus,
  UserRoundCog,
  CreditCard,
  Receipt,
  Bell,
  CalendarDays,
  MoreHorizontal,
} from "lucide-react";
import { Link } from "react-router";

const stats = [
  {
    title: "Total Users",
    value: "1,250",
    change: "+12.5%",
    description: "Compared to last month",
    icon: Users,
    color: "text-blue-600",
    bg: "bg-blue-50",
    trend: "up",
  },
  {
    title: "Bank Accounts",
    value: "980",
    change: "+8.2%",
    description: "Total registered accounts",
    icon: Landmark,
    color: "text-teal-600",
    bg: "bg-teal-50",
    trend: "up",
  },
  {
    title: "Transactions",
    value: "3,450",
    change: "+18.4%",
    description: "Total transactions",
    icon: ArrowLeftRight,
    color: "text-violet-600",
    bg: "bg-violet-50",
    trend: "up",
  },
  {
    title: "Total Deposits",
    value: "৳ 8.5L",
    change: "-2.4%",
    description: "Deposit overview",
    icon: Wallet,
    color: "text-amber-600",
    bg: "bg-amber-50",
    trend: "down",
  },
];

const transactions = [
  {
    name: "Rahim Ahmed",
    email: "rahim@gmail.com",
    type: "Money Transfer",
    date: "Nov 24, 2026",
    amount: "৳ 5,000",
    status: "Completed",
    initials: "RA",
  },
  {
    name: "Nusrat Jahan",
    email: "nusrat@gmail.com",
    type: "Deposit",
    date: "Nov 24, 2026",
    amount: "৳ 12,000",
    status: "Completed",
    initials: "NJ",
  },
  {
    name: "Sakib Hasan",
    email: "sakib@gmail.com",
    type: "Money Transfer",
    date: "Nov 23, 2026",
    amount: "৳ 2,500",
    status: "Pending",
    initials: "SH",
  },
  {
    name: "Mim Akter",
    email: "mim@gmail.com",
    type: "Deposit",
    date: "Nov 23, 2026",
    amount: "৳ 8,000",
    status: "Completed",
    initials: "MA",
  },
];

const quickActions = [
  {
    title: "Create Account",
    description: "Open a new bank account",
    icon: Plus,
    color: "bg-teal-50 text-teal-700",
    path: "/admin/accounts",
  },
  {
    title: "Manage Users",
    description: "View and manage customers",
    icon: UserRoundCog,
    color: "bg-blue-50 text-blue-700",
    path: "/admin/users",
  },
  {
    title: "Bank Accounts",
    description: "Manage bank accounts",
    icon: CreditCard,
    color: "bg-violet-50 text-violet-700",
  },
  {
    title: "Transactions",
    description: "Monitor all transactions",
    icon: Receipt,
    color: "bg-amber-50 text-amber-700",
  },
];

const chartData = [
  { day: "Mon", value: 45 },
  { day: "Tue", value: 70 },
  { day: "Wed", value: 55 },
  { day: "Thu", value: 85 },
  { day: "Fri", value: 62 },
  { day: "Sat", value: 95 },
  { day: "Sun", value: 75 },
];

const AdminDashboard = () => {
  return (
    <div className="w-full max-w-none min-w-0 space-y-5 sm:space-y-6 lg:space-y-7">

      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-medium text-[#028090]">
            Welcome back, Admin
          </p>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#0B2545] mt-1">
            Dashboard Overview
          </h1>

          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            Here's what's happening with your bank today.
          </p>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3">

          <button
            aria-label="Notifications"
            className="relative w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:text-[#028090] hover:bg-slate-50 transition"
          >
            <Bell size={19} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
          </button>

          <div className="flex items-center gap-2 sm:gap-3 bg-white border border-slate-200 rounded-xl px-2.5 sm:px-3 py-2 min-w-0">
            <div className="w-9 h-9 shrink-0 rounded-full bg-[#0B2545] text-white flex items-center justify-center font-bold text-sm">
              A
            </div>

            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[#0B2545]">
                Admin
              </p>
              <p className="text-[10px] sm:text-[11px] text-slate-500">
                Administrator
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">

        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="min-w-0 bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl ${item.bg} ${item.color} flex items-center justify-center`}>
                  <Icon size={21} />
                </div>

                <button
                  aria-label={`More options for ${item.title}`}
                  className="text-slate-400 hover:text-[#028090] transition"
                >
                  <MoreHorizontal size={21} />
                </button>
              </div>

              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-4 sm:mt-5">
                {item.title}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 mt-1">
                <h2 className="text-xl sm:text-2xl font-bold text-[#0B2545]">
                  {item.value}
                </h2>

                <span className={`flex items-center gap-1 text-[10px] sm:text-xs font-bold ${
                  item.trend === "up" ? "text-emerald-600" : "text-red-500"
                }`}>
                  {item.trend === "up"
                    ? <TrendingUp size={13} />
                    : <TrendingDown size={13} />
                  }
                  {item.change}
                </span>
              </div>

              <p className="text-[11px] sm:text-xs text-slate-400 mt-2">
                {item.description}
              </p>
            </div>
          );
        })}

      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-5">

        {/* Transaction Activity */}
        <div className="xl:col-span-2 min-w-0 bg-white border border-slate-100 rounded-2xl p-4 sm:p-5 lg:p-6 shadow-sm overflow-hidden">

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0B2545]">
                Transaction Activity
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-1">
                Transaction volume overview
              </p>
            </div>

            <button className="self-start sm:self-auto flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 text-[11px] sm:text-xs font-semibold text-slate-600 hover:border-[#028090] transition">
              <CalendarDays size={14} />
              Last 7 days
            </button>
          </div>

          <div className="flex items-center gap-4 mt-5 sm:mt-6">
            <div>
              <p className="text-[11px] sm:text-xs text-slate-400">
                Total Transactions
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-[#0B2545] mt-1">
                3,450
              </h3>
            </div>

            <div className="text-[11px] sm:text-xs text-emerald-600 font-semibold flex items-center gap-1">
              <TrendingUp size={14} />
              18.4%
            </div>
          </div>

          {/* Responsive Chart */}
          <div className="h-40 sm:h-48 lg:h-52 flex items-end justify-between gap-2 sm:gap-4 lg:gap-5 mt-6 sm:mt-7 px-1">

            {chartData.map((item) => (
              <div
                key={item.day}
                className="flex-1 min-w-0 h-full flex flex-col justify-end items-center gap-2"
              >
                <div className="w-full flex-1 min-h-0 flex items-end justify-center">
                  <div
                    className="w-full max-w-12 rounded-t-md sm:rounded-t-lg bg-gradient-to-t from-[#028090] to-[#48B9C2] hover:opacity-80 transition"
                    style={{ height: `${item.value}%` }}
                    title={`${item.value}%`}
                  />
                </div>

                <span className="text-[9px] sm:text-[11px] text-slate-400 font-medium">
                  {item.day}
                </span>
              </div>
            ))}

          </div>
        </div>

        {/* Deposit Overview */}
        <div className="min-w-0 bg-[#0B2545] rounded-2xl p-5 sm:p-6 text-white relative overflow-hidden shadow-lg">

          <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full border-[25px] border-white/5" />
          <div className="absolute -right-5 -bottom-20 w-52 h-52 rounded-full bg-[#028090]/20 blur-2xl" />

          <div className="relative z-10">

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-cyan-100/70">
                  Deposit Overview
                </p>
                <h2 className="text-xl sm:text-2xl font-bold mt-2">
                  ৳ 8,50,000
                </h2>
              </div>

              <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-white/10 flex items-center justify-center">
                <Wallet size={22} className="text-cyan-200" />
              </div>
            </div>

            <div className="mt-7 sm:mt-8 space-y-5">

              <div>
                <div className="flex justify-between gap-2 text-[11px] sm:text-xs mb-2">
                  <span className="text-cyan-100/70">Successful Deposits</span>
                  <span className="font-bold">78%</span>
                </div>

                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="w-[78%] h-full bg-[#42C5C8] rounded-full" />
                </div>
              </div>

              <div>
                <div className="flex justify-between gap-2 text-[11px] sm:text-xs mb-2">
                  <span className="text-cyan-100/70">Pending Deposits</span>
                  <span className="font-bold">22%</span>
                </div>

                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="w-[22%] h-full bg-amber-400 rounded-full" />
                </div>
              </div>

            </div>

            <div className="border-t border-white/10 mt-7 sm:mt-8 pt-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] sm:text-xs text-cyan-100/60">
                  Deposit Records
                </p>
                <p className="text-lg font-bold mt-1">1,280</p>
              </div>

              <div className="w-10 h-10 rounded-full bg-[#028090] flex items-center justify-center">
                <ArrowUpRight size={20} />
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Quick Actions */}
      <div>
        <div className="mb-4">
          <h2 className="text-base sm:text-lg font-bold text-[#0B2545]">
            Quick Actions
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-400 mt-1">
            Manage your banking operations easily
          </p>
        </div>

        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">

     {quickActions.map((action) => {
      const Icon = action.icon;

     return (
    <Link
      to={action.path}
      key={action.title}
      className="min-w-0 w-full bg-white border border-slate-100 rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 sm:gap-4 text-left hover:border-[#028090]/40 hover:shadow-md transition-all group"
    >
      <div className={`w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl ${action.color} flex items-center justify-center group-hover:scale-105 transition`}>
        <Icon size={21} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-xs sm:text-sm font-bold text-[#0B2545]">
          {action.title}
        </h3>
        <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1 leading-relaxed">
          {action.description}
        </p>
      </div>

      <ArrowUpRight
        size={16}
        className="text-slate-300 group-hover:text-[#028090] shrink-0"
      />
    </Link>
  );
})}

        </div>
      </div>

      {/* Recent Transactions */}
      <div className="w-full min-w-0 bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">

        <div className="p-4 sm:p-5 lg:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0B2545]">
              Recent Transactions
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-1">
              Latest banking activities
            </p>
          </div>

          <button className="self-start sm:self-auto text-xs sm:text-sm font-bold text-[#028090] hover:text-[#0077B6] transition">
            View All Transactions →
          </button>
        </div>

        {/* Mobile Horizontal Scroll */}
        <div className="w-full overflow-x-auto overscroll-x-contain">
          <table className="w-full text-left min-w-[620px]">

            <thead className="bg-slate-50 text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 sm:px-6 py-3 sm:py-4 font-semibold">Customer</th>
                <th className="px-4 sm:px-6 py-3 sm:py-4 font-semibold">Type</th>
                <th className="px-4 sm:px-6 py-3 sm:py-4 font-semibold">Date</th>
                <th className="px-4 sm:px-6 py-3 sm:py-4 font-semibold">Amount</th>
                <th className="px-4 sm:px-6 py-3 sm:py-4 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {transactions.map((transaction) => (
                <tr
                  key={transaction.initials}
                  className="hover:bg-slate-50/70 transition"
                >
                  <td className="px-4 sm:px-6 py-3 sm:py-4">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full bg-[#028090]/10 text-[#028090] flex items-center justify-center text-[11px] font-bold">
                        {transaction.initials}
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#0B2545] whitespace-nowrap">
                          {transaction.name}
                        </p>
                        <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
                          {transaction.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-slate-600 whitespace-nowrap">
                    {transaction.type}
                  </td>

                  <td className="px-4 sm:px-6 py-3 sm:py-4 text-[11px] sm:text-xs text-slate-500 whitespace-nowrap">
                    {transaction.date}
                  </td>

                  <td className="px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-bold text-[#0B2545] whitespace-nowrap">
                    {transaction.amount}
                  </td>

                  <td className="px-4 sm:px-6 py-3 sm:py-4">
                    <span className={`inline-flex px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold whitespace-nowrap ${
                      transaction.status === "Completed"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}>
                      {transaction.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

        <div className="px-4 sm:px-6 py-4 border-t border-slate-100 flex flex-col min-[400px]:flex-row items-start min-[400px]:items-center justify-between gap-2">
          <p className="text-[10px] sm:text-xs text-slate-400">
            Showing 4 recent transactions
          </p>

          <button className="text-[11px] sm:text-xs font-bold text-[#028090] hover:underline">
            See all
          </button>
        </div>
      </div>

      <p className="text-center text-[10px] text-slate-400 pb-2">
        Dashboard figures are sample data for demonstration.
      </p>

    </div>
  );
};

export default AdminDashboard;
