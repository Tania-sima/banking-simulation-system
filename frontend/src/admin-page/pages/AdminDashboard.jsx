
import React, { useCallback, useEffect, useState } from "react";
import {
  Users,
  Landmark,
  ArrowLeftRight,
  Wallet,
  TrendingUp,
  ArrowUpRight,
  Plus,
  UserRoundCog,
  UserRound,
  CreditCard,
  Receipt,
  CalendarDays,
  RefreshCw,
  FileText,
} from "lucide-react";

import { Link } from "react-router";
import api from "../../services/api";
import CreateAccountModal from "../components/CreateAccountModal";

const formatCurrency = (amount) =>
  `৳ ${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;

const formatNumber = (number) =>
  Number(number || 0).toLocaleString("en-BD");

const formatDate = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getTransactionType = (type) => {
  const types = {
    bank_transfer: "Bank Transfer",
    bank_to_wallet: "Bank to Wallet",
    wallet_to_bank: "Wallet to Bank",
    wallet_to_wallet: "Wallet Transfer",
    cash_out: "Cash Out",
    deposit: "Deposit",
    profit_credit: "Deposit Profit",
    installment: "DPS Installment",
    bill_payment: "Bill Payment",
  };

  return types[type] || type || "Transaction";
};

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [users, setUsers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [deposits, setDeposits] = useState([]);
  const [agents, setAgents] = useState([]);

  const [totalWallets, setTotalWallets] = useState(0);

  const [showCreateForm, setShowCreateForm] = useState(false);

  // Fetch Dashboard Data
  const fetchDashboardData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [
        usersResponse,
        accountsResponse,
        transactionsResponse,
        depositsResponse,
        agentsResponse,
      ] = await Promise.all([
        api.get("/admin/users"),
        api.get("/admin/accounts"),
        api.get("/admin/transactions"),
        api.get("/admin/deposits"),
        api.get("/admin/agents"),
      ]);

      const usersData = usersResponse.data.users || [];

      setUsers(usersData);
      setAccounts(accountsResponse.data.accounts || []);
      setTransactions(transactionsResponse.data.transactions || []);
      setDeposits(depositsResponse.data.deposits || []);
      setAgents(agentsResponse.data.agents || []);

      // Prefer backend-provided totalWallets.
      // Fallback works only if wallet information exists in user objects.
      const walletCount =
        usersResponse.data.totalWallets ??
        usersData.filter(
          (user) =>
            user.wallet ||
            user.walletNumber ||
            user.walletId
        ).length;

      setTotalWallets(Number(walletCount) || 0);

    } catch (err) {
      console.error("Admin Dashboard Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Deposit Calculations
  const approvedDeposits = deposits.filter(
    (deposit) => deposit.status === "approved"
  );

  const pendingDeposits = deposits.filter(
    (deposit) => deposit.status === "pending"
  );

  const rejectedDeposits = deposits.filter(
    (deposit) => deposit.status === "rejected"
  );

  const totalDepositAmount = approvedDeposits.reduce(
    (total, deposit) =>
      total + Number(deposit.totalDeposited ?? deposit.amount ?? 0),
    0
  );

  const pendingDepositAmount = pendingDeposits.reduce(
    (total, deposit) => total + Number(deposit.amount || 0),
    0
  );

  const successfulPercentage =
    deposits.length > 0
      ? Math.round((approvedDeposits.length / deposits.length) * 100)
      : 0;

  const pendingPercentage =
    deposits.length > 0
      ? Math.round((pendingDeposits.length / deposits.length) * 100)
      : 0;

  // Last 7 Days Transaction Activity
  const chartData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const count = transactions.filter((transaction) => {
      if (!transaction.createdAt) return false;

      const transactionDate = new Date(transaction.createdAt);

      return transactionDate >= date && transactionDate < nextDate;
    }).length;

    return {
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      count,
    };
  });

  const maxChartValue = Math.max(
    ...chartData.map((item) => item.count),
    1
  );

  const todayTransactions = chartData[6]?.count || 0;

  // Statistics
  const stats = [
    {
      title: "Total Users",
      value: formatNumber(users.length),
      description: "Registered customers",
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Bank Accounts",
      value: formatNumber(accounts.length),
      description: "Total registered accounts",
      icon: Landmark,
      color: "text-teal-600",
      bg: "bg-teal-50",
    },
    {
      title: "Total Wallets",
      value: formatNumber(totalWallets),
      description: "Registered UnityPay wallets",
      icon: Wallet,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      title: "Total Agents",
      value: formatNumber(agents.length),
      description: "Registered cash-out agents",
      icon: UserRound,
      color: "text-pink-600",
      bg: "bg-pink-50",
    },
    {
      title: "Transactions",
      value: formatNumber(transactions.length),
      description: "All recorded transactions",
      icon: ArrowLeftRight,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      title: "Total Deposits",
      value: formatCurrency(totalDepositAmount),
      description: "Approved deposit amount",
      icon: TrendingUp,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
  ];

  // Quick Actions
  const quickActions = [
    {
      title: "Create Account",
      description: "Open a new bank account",
      icon: Plus,
      color: "bg-teal-50 text-teal-700",
      action: "create-account",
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
      path: "/admin/accounts",
    },
    {
      title: "Manage Agents",
      description: "Add and manage cash-out agents",
      icon: UserRound,
      color: "bg-pink-50 text-pink-700",
      path: "/admin/agents",
    },
    {
      title: "Transactions",
      description: "Monitor all transactions",
      icon: Receipt,
      color: "bg-amber-50 text-amber-700",
      path: "/admin/transactions",
    },
  ];

  const recentTransactions = transactions.slice(0, 5);

  // Loading Screen
  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-4 border-teal-100 border-t-teal-600 rounded-full animate-spin" />

        <p className="text-sm text-slate-500">
          Loading dashboard...
        </p>
      </div>
    );
  }

  

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6 lg:space-y-7">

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

        <button
          onClick={() => fetchDashboardData(true)}
          disabled={refreshing}
          className="self-start sm:self-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 hover:text-teal-700 hover:border-teal-500 transition disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />

          Refresh Data
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>

          <button
            onClick={() => fetchDashboardData(true)}
            className="text-sm font-bold text-red-700 underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="min-w-0 bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl ${item.bg} ${item.color} flex items-center justify-center`}
                >
                  <Icon size={21} />
                </div>

                <ArrowUpRight
                  size={20}
                  className="text-slate-300"
                />
              </div>

              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-4 sm:mt-5">
                {item.title}
              </p>

              <h2 className="text-xl sm:text-2xl font-bold text-[#0B2545] mt-1 break-words">
                {item.value}
              </h2>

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
                Transaction volume over the last 7 days
              </p>
            </div>

            <div className="self-start sm:self-auto flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 text-[11px] sm:text-xs font-semibold text-slate-600">
              <CalendarDays size={14} />
              Last 7 days
            </div>
          </div>

          <div className="flex items-center gap-4 mt-5 sm:mt-6">
            <div>
              <p className="text-[11px] sm:text-xs text-slate-400">
                Total Transactions
              </p>

              <h3 className="text-xl sm:text-2xl font-bold text-[#0B2545] mt-1">
                {formatNumber(transactions.length)}
              </h3>
            </div>

            <div className="text-[11px] sm:text-xs text-emerald-600 font-semibold flex items-center gap-1">
              <TrendingUp size={14} />
              {todayTransactions} today
            </div>
          </div>

          {/* Transaction Chart */}
          <div className="h-40 sm:h-48 lg:h-52 flex items-end justify-between gap-2 sm:gap-4 lg:gap-5 mt-6 sm:mt-7 px-1">
            {chartData.map((item) => (
              <div
                key={item.day}
                className="flex-1 min-w-0 h-full flex flex-col justify-end items-center gap-2"
              >
                <span className="text-[9px] sm:text-[10px] text-slate-400">
                  {item.count}
                </span>

                <div className="w-full flex-1 min-h-0 flex items-end justify-center">
                  <div
                    className="w-full max-w-12 rounded-t-md sm:rounded-t-lg bg-gradient-to-t from-[#028090] to-[#48B9C2] hover:opacity-80 transition"
                    style={{
                      height: `${
                        item.count === 0
                          ? 2
                          : Math.max(
                              5,
                              (item.count / maxChartValue) * 100
                            )
                      }%`,
                    }}
                    title={`${item.count} transactions`}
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
                  Approved Deposits
                </p>

                <h2 className="text-xl sm:text-2xl font-bold mt-2 break-words">
                  {formatCurrency(totalDepositAmount)}
                </h2>
              </div>

              <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-white/10 flex items-center justify-center">
                <Wallet size={22} className="text-cyan-200" />
              </div>
            </div>

            <div className="mt-7 sm:mt-8 space-y-5">
              <div>
                <div className="flex justify-between gap-2 text-[11px] sm:text-xs mb-2">
                  <span className="text-cyan-100/70">
                    Approved Deposits
                  </span>

                  <span className="font-bold">
                    {successfulPercentage}%
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#42C5C8] rounded-full transition-all"
                    style={{ width: `${successfulPercentage}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between gap-2 text-[11px] sm:text-xs mb-2">
                  <span className="text-cyan-100/70">
                    Pending Deposits
                  </span>

                  <span className="font-bold">
                    {pendingPercentage}%
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all"
                    style={{ width: `${pendingPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 mt-7 sm:mt-8 pt-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] sm:text-xs text-cyan-100/60">
                    Total Deposit Requests
                  </p>

                  <p className="text-lg font-bold mt-1">
                    {formatNumber(deposits.length)}
                  </p>
                </div>

                <Link
                  to="/admin/deposits"
                  className="w-10 h-10 rounded-full bg-[#028090] flex items-center justify-center hover:bg-teal-500 transition"
                  aria-label="View deposit records"
                >
                  <ArrowUpRight size={20} />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/5 p-3">
                  <p className="text-[10px] text-cyan-100/60">
                    Pending Amount
                  </p>

                  <p className="text-sm font-bold mt-1 break-words">
                    {formatCurrency(pendingDepositAmount)}
                  </p>

                  <p className="text-[10px] text-amber-300 mt-1">
                    {pendingDeposits.length} requests
                  </p>
                </div>

                <div className="rounded-xl bg-white/5 p-3">
                  <p className="text-[10px] text-cyan-100/60">
                    Rejected
                  </p>

                  <p className="text-sm font-bold mt-1">
                    {formatNumber(rejectedDeposits.length)}
                  </p>

                  <p className="text-[10px] text-red-300 mt-1">
                    Requests
                  </p>
                </div>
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

        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5 gap-3 sm:gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            const cardContent = (
              <>
                <div
                  className={`w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl ${action.color} flex items-center justify-center group-hover:scale-105 transition`}
                >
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
              </>
            );

            const cardClass =
              "min-w-0 w-full bg-white border border-slate-100 rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 sm:gap-4 text-left hover:border-[#028090]/40 hover:shadow-md transition-all group";

            return action.action === "create-account" ? (
              <button
                key={action.title}
                type="button"
                onClick={() => setShowCreateForm(true)}
                className={cardClass}
              >
                {cardContent}
              </button>
            ) : (
              <Link
                key={action.title}
                to={action.path}
                className={cardClass}
              >
                {cardContent}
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

          <Link
            to="/admin/transactions"
            className="self-start sm:self-auto text-xs sm:text-sm font-bold text-[#028090] hover:text-[#0077B6] transition"
          >
            View All Transactions →
          </Link>
        </div>

        <div className="w-full overflow-x-auto overscroll-x-contain">
          <table className="w-full text-left min-w-[620px]">
            <thead className="bg-slate-50 text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 sm:px-6 py-3 sm:py-4 font-semibold">
                  Customer
                </th>

                <th className="px-4 sm:px-6 py-3 sm:py-4 font-semibold">
                  Type
                </th>

                <th className="px-4 sm:px-6 py-3 sm:py-4 font-semibold">
                  Date
                </th>

                <th className="px-4 sm:px-6 py-3 sm:py-4 font-semibold">
                  Amount
                </th>

                <th className="px-4 sm:px-6 py-3 sm:py-4 font-semibold">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {recentTransactions.length > 0 ? (
                recentTransactions.map((transaction) => {
                  const customerName =
                    transaction.senderName ||
                    transaction.receiverName ||
                    "Unknown Customer";

                  const initials = customerName
                    .split(" ")
                    .map((word) => word[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  const isCompleted =
                    String(transaction.status).toLowerCase() ===
                    "completed";

                  return (
                    <tr
                      key={transaction._id}
                      className="hover:bg-slate-50/70 transition"
                    >
                      <td className="px-4 sm:px-6 py-3 sm:py-4">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full bg-[#028090]/10 text-[#028090] flex items-center justify-center text-[11px] font-bold">
                            {initials}
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-[#0B2545] whitespace-nowrap">
                              {customerName}
                            </p>

                            <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
                              {transaction.transferId || "UnityPay"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-slate-600 whitespace-nowrap">
                        {getTransactionType(transaction.type)}
                      </td>

                      <td className="px-4 sm:px-6 py-3 sm:py-4 text-[11px] sm:text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(transaction.createdAt)}
                      </td>

                      <td className="px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-bold text-[#0B2545] whitespace-nowrap">
                        {formatCurrency(transaction.amount)}
                      </td>

                      <td className="px-4 sm:px-6 py-3 sm:py-4">
                        <span
                          className={`inline-flex px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold whitespace-nowrap ${
                            isCompleted
                              ? "bg-emerald-50 text-emerald-700"
                              : String(transaction.status).toLowerCase() ===
                                  "pending"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-red-50 text-red-700"
                          }`}
                        >
                          {transaction.status || "Unknown"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="px-4 py-12 text-center"
                  >
                    <FileText
                      size={30}
                      className="mx-auto mb-2 text-slate-300"
                    />

                    <p className="text-sm font-semibold text-slate-500">
                      No transactions found
                    </p>

                    <p className="text-xs text-slate-400 mt-1">
                      Transactions will appear here when available.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 sm:px-6 py-4 border-t border-slate-100 flex flex-col min-[400px]:flex-row items-start min-[400px]:items-center justify-between gap-2">
          <p className="text-[10px] sm:text-xs text-slate-400">
            Showing {recentTransactions.length} of{" "}
            {formatNumber(transactions.length)} transactions
          </p>

          <Link
            to="/admin/transactions"
            className="text-[11px] sm:text-xs font-bold text-[#028090] hover:underline"
          >
            See all
          </Link>
        </div>
      </div>

      <p className="text-center text-[10px] text-slate-400 pb-2">
        Dashboard data is fetched from UnityPay database.
      </p>

      {/* Create Account Modal */}
      {showCreateForm && (
        <CreateAccountModal
          onClose={() => setShowCreateForm(false)}
          onCreated={fetchDashboardData}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
