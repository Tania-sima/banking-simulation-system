
import React, { useEffect, useMemo, useState } from "react";
import {
  Landmark,
  Wallet,
  CheckCircle2,
  Ban,
  Search,
  RefreshCw,
  Mail,
  CalendarDays,
  CreditCard,
  Filter,
  Plus,
} from "lucide-react";

import api from "../../services/api";
import {
  showSuccess,
  showError,
  showConfirm,
} from "../../Utilities/sweetAlert";

import CreateAccountModal from '../components/CreateAccountModal';

const ManageAccounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showCreateForm, setShowCreateForm] = useState(false);

  // Fetch bank accounts
  const fetchAccounts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/accounts");
      setAccounts(response.data.accounts || []);
    } catch (error) {
      console.error("Fetch Accounts Error:", error);

      setError(
        error.response?.data?.message ||
        "Failed to load bank accounts."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  // Account status change
  const handleStatusChange = async (account) => {
    const newStatus =
      account.status === "suspended" ? "active" : "suspended";

    const isSuspending = newStatus === "suspended";

    const result = await showConfirm(
      isSuspending ? "Suspend Account?" : "Activate Account?",
      isSuspending
        ? "This bank account will be suspended."
        : "This bank account will be activated again."
    );

    if (!result.isConfirmed) return;

    try {
      await api.patch(`/admin/accounts/${account._id}/status`, {
        status: newStatus,
      });

      setAccounts((prevAccounts) =>
        prevAccounts.map((item) =>
          item._id === account._id
            ? { ...item, status: newStatus }
            : item
        )
      );

      await showSuccess(
        isSuspending ? "Account Suspended!" : "Account Activated!",
        isSuspending
          ? "Bank account has been suspended successfully."
          : "Bank account has been activated successfully."
      );
    } catch (error) {
      console.error("Account Status Update Error:", error);

      showError(
        "Update Failed!",
        error.response?.data?.message ||
        "Failed to update account status."
      );
    }
  };

  // Search and filters
  const filteredAccounts = useMemo(() => {
    return accounts.filter((account) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (account.accountHolderName || "")
          .toLowerCase()
          .includes(search) ||
        (account.email || "")
          .toLowerCase()
          .includes(search) ||
        (account.accountNumber || "").includes(search);

      const matchesType =
        typeFilter === "all" ||
        account.accountType === typeFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (account.status || "active") === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [accounts, searchTerm, typeFilter, statusFilter]);

  // Statistics
  const totalAccounts = accounts.length;

  const activeAccounts = accounts.filter(
    (account) => (account.status || "active") === "active"
  ).length;

  const suspendedAccounts = accounts.filter(
    (account) => account.status === "suspended"
  ).length;

  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.balance || 0),
    0
  );

  // Currency formatter
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  };

  // Date formatter
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="w-full min-w-0 space-y-6">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#028090] mb-1">
            ADMINISTRATION
          </p>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2545]">
            Manage Bank Accounts
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Monitor and manage all registered bank accounts.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#028090] px-4 py-3 text-sm font-semibold text-white hover:bg-[#026b78] transition shadow-sm"
          >
            <Plus size={18} />
            Create Account
          </button>

          <button
            onClick={fetchAccounts}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#0B2545] hover:bg-slate-50 transition disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Accounts"
          value={totalAccounts}
          icon={<Landmark size={21} />}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Active Accounts"
          value={activeAccounts}
          icon={<CheckCircle2 size={21} />}
          color="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Suspended Accounts"
          value={suspendedAccounts}
          icon={<Ban size={21} />}
          color="bg-rose-50 text-rose-600"
        />

        <StatCard
          title="Total Balance"
          value={formatCurrency(totalBalance)}
          icon={<Wallet size={21} />}
          color="bg-teal-50 text-[#028090]"
          isBalance
        />
      </div>

      {/* Main Content */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

        {/* Search and Filters */}
        <div className="p-4 sm:p-5 border-b border-slate-100 space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search name, email or account number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 py-3 text-sm outline-none focus:border-[#028090] focus:bg-white transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:w-[380px]">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-[#028090]"
              >
                <option value="all">All Account Types</option>
                <option value="savings">Savings</option>
                <option value="current">Current</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-[#028090]"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <p className="flex items-center gap-2">
              <Filter size={14} />
              {filteredAccounts.length} accounts found
            </p>

            <button
              onClick={() => {
                setSearchTerm("");
                setTypeFilter("all");
                setStatusFilter("all");
              }}
              className="text-[#028090] font-semibold hover:underline"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <span className="loading loading-spinner loading-lg text-[#028090]"></span>
            <p className="text-sm text-slate-500 mt-3">
              Loading bank accounts...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-14 px-4 text-center">
            <p className="text-rose-600 font-medium mb-4">
              {error}
            </p>

            <button
              onClick={fetchAccounts}
              className="rounded-xl bg-[#028090] px-5 py-2.5 text-white text-sm font-semibold"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredAccounts.length === 0 && (
          <div className="py-16 text-center px-4">
            <Landmark
              size={36}
              className="mx-auto text-slate-300 mb-3"
            />

            <h3 className="text-lg font-semibold text-[#0B2545]">
              No Accounts Found
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              No bank accounts match your search or filters.
            </p>
          </div>
        )}

        {/* Desktop Table */}
        {!loading && !error && filteredAccounts.length > 0 && (
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Account Holder</th>
                  <th className="px-5 py-4">NID Number</th>
                  <th className="px-5 py-4">Account Number</th>
                  <th className="px-5 py-4">Account Type</th>
                  <th className="px-5 py-4">Balance</th>
                  <th className="px-5 py-4">Created</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredAccounts.map((account) => {
                  const status = account.status || "active";

                  return (
                    <tr key={account._id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-[#0B2545]">
                          {account.accountHolderName}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          {account.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-slate-600">
                        {account.nidNumber || "N/A"}
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-slate-600">
                        {account.accountNumber}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 capitalize">
                          {account.accountType}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-[#0B2545]">
                        {formatCurrency(account.balance)}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-500">
                        {formatDate(account.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={status} />
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => handleStatusChange(account)}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                            status === "active"
                              ? "bg-red-50 text-red-600 hover:bg-red-100"
                              : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                          }`}
                        >
                          {status === "active" ? "Suspend" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Mobile and Tablet Cards */}
        {!loading && !error && filteredAccounts.length > 0 && (
          <div className="lg:hidden divide-y divide-slate-100">
            {filteredAccounts.map((account) => {
              const status = account.status || "active";

              return (
                <div
                  key={account._id}
                  className="w-full min-w-0 p-4 sm:p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 shrink-0 rounded-xl bg-[#0B2545]/10 text-[#0B2545] flex items-center justify-center">
                        <CreditCard size={21} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#0B2545] truncate">
                          {account.accountHolderName}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 truncate">
                          {account.accountNumber}
                        </p>
                      </div>
                    </div>

                    <StatusBadge status={status} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-500">
                    <p className="flex items-center gap-2 min-w-0">
                      <Mail size={14} className="shrink-0 text-[#028090]" />
                      <span className="truncate">{account.email}</span>
                    </p>

                    <p className="flex items-center gap-2 min-w-0">
                      <CreditCard size={14} className="shrink-0 text-[#028090]" />
                      <span className="truncate">
                        NID: {account.nidNumber || "N/A"}
                      </span>
                    </p>

                    <p className="flex items-center gap-2">
                      <CalendarDays size={14} className="shrink-0 text-[#028090]" />
                      {formatDate(account.createdAt)}
                    </p>
                  </div>

                  <button
                    onClick={() => handleStatusChange(account)}
                    className={`w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                      status === "active"
                        ? "bg-red-50 text-red-600 hover:bg-red-100"
                        : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                    }`}
                  >
                    {status === "active" ? "Suspend Account" : "Activate Account"}
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <div>
                      <p className="text-xs text-slate-400">Account Type</p>
                      <p className="text-sm font-semibold text-[#0B2545] capitalize mt-1">
                        {account.accountType}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-slate-400">Balance</p>
                      <p className="text-sm font-bold text-[#028090] mt-1">
                        {formatCurrency(account.balance)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reusable Create Account Modal */}
      {showCreateForm && (
        <CreateAccountModal
          onClose={() => setShowCreateForm(false)}
          onCreated={fetchAccounts}
        />
      )}
    </div>
  );
};

// Statistics Card
const StatCard = ({ title, value, icon, color, isBalance = false }) => (
  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm min-w-0">
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{title}</p>
        <h3 className={`${isBalance ? "text-lg sm:text-xl" : "text-2xl"} font-bold text-[#0B2545] mt-2 break-words`}>
          {value}
        </h3>
      </div>

      <div className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${color}`}>
        {icon}
      </div>
    </div>
  </div>
);

// Status Badge
const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
      status === "active"
        ? "bg-emerald-50 text-emerald-600"
        : "bg-rose-50 text-rose-600"
    }`}
  >
    {status}
  </span>
);

export default ManageAccounts;
