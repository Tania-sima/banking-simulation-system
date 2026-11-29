
import React, { useEffect, useState } from "react";
import {
  Wallet,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  CalendarDays,
  UserRound,
} from "lucide-react";

import api from "../../services/api";

import {
  showSuccess,
  showError,
  showConfirm,
  showWarning,
} from "../../Utilities/sweetAlert";

const DepositRecords = () => {
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Fetch deposit records
  const fetchDeposits = async (showAlert = true) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/deposits");

      setDeposits(response.data.deposits || []);

      return true;
    } catch (error) {
      console.error("Fetch deposits error:", error);

      const message =
        error.response?.data?.message ||
        "Unable to fetch deposit records. Please try again.";

      setError(message);

      if (showAlert) {
        showError("Failed to Load Deposits", message);
      }

      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeposits();
  }, []);

  // Approve or Reject deposit
  const handleDepositAction = async (id, action) => {
    const isApprove = action === "approve";

    const result = await showConfirm(
      isApprove ? "Approve Deposit?" : "Reject Deposit?",
      isApprove
        ? "Are you sure you want to approve this deposit request?"
        : "Are you sure you want to reject this deposit request?"
    );

    if (!result.isConfirmed) return;

    try {
      setUpdatingId(id);

      await api.patch(`/admin/deposits/${id}/${action}`);

      const refreshed = await fetchDeposits(false);

      if (refreshed) {
        showSuccess(
          isApprove ? "Deposit Approved!" : "Deposit Rejected!",
          isApprove
            ? "The deposit request has been approved successfully."
            : "The deposit request has been rejected successfully."
        );
      } else {
        showWarning(
          "Action Completed",
          "The deposit action was successful, but the records could not be refreshed. Please refresh manually."
        );
      }
    } catch (error) {
      console.error(`${action} deposit error:`, error);

      showError(
        isApprove ? "Approval Failed" : "Rejection Failed",
        error.response?.data?.message ||
          `Failed to ${action} deposit request. Please try again.`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Search and status filtering
  const filteredDeposits = deposits.filter((deposit) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      String(deposit.customerName || "")
        .toLowerCase()
        .includes(searchText) ||
      String(deposit.planType || "")
        .toLowerCase()
        .includes(searchText) ||
      String(deposit.debitSource || "")
        .toLowerCase()
        .includes(searchText);

    const matchesStatus =
      statusFilter === "all" ||
      String(deposit.status || "").toLowerCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Statistics
  const totalAmount = deposits.reduce(
    (total, deposit) => total + Number(deposit.amount || 0),
    0
  );

  const pendingCount = deposits.filter(
    (deposit) => deposit.status?.toLowerCase() === "pending"
  ).length;

  const approvedCount = deposits.filter(
    (deposit) => deposit.status?.toLowerCase() === "approved"
  ).length;

  const rejectedCount = deposits.filter(
    (deposit) => deposit.status?.toLowerCase() === "rejected"
  ).length;

  // Format currency
  const formatCurrency = (amount) =>
    `৳${Number(amount || 0).toLocaleString("en-BD", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-BD", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Status style
  const statusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "bg-green-100 text-green-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  // Deposit action buttons
  const ActionButtons = ({ deposit }) => (
    <>
      {deposit.status?.toLowerCase() === "pending" ? (
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              handleDepositAction(deposit._id, "approve")
            }
            disabled={updatingId === deposit._id}
            title="Approve"
            className="rounded-lg bg-green-50 p-2 text-green-700 hover:bg-green-100 disabled:opacity-50 transition"
          >
            <CheckCircle2 size={18} />
          </button>

          <button
            onClick={() =>
              handleDepositAction(deposit._id, "reject")
            }
            disabled={updatingId === deposit._id}
            title="Reject"
            className="rounded-lg bg-red-50 p-2 text-red-700 hover:bg-red-100 disabled:opacity-50 transition"
          >
            <XCircle size={18} />
          </button>

          {updatingId === deposit._id && (
            <span className="loading loading-spinner loading-sm text-[#028090]" />
          )}
        </div>
      ) : (
        <span className="text-xs text-slate-400">
          No action
        </span>
      )}
    </>
  );

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#028090]">
            Admin / Deposits
          </p>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2545] mt-1">
            Deposit Records
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review and manage customer deposit requests.
          </p>
        </div>

        <button
          onClick={() => fetchDeposits()}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Requests</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#0B2545]">
            {deposits.length.toLocaleString("en-BD")}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
          <p className="text-sm text-slate-500">Pending</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-amber-600">
            {pendingCount.toLocaleString("en-BD")}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
          <p className="text-sm text-slate-500">Approved</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-green-600">
            {approvedCount.toLocaleString("en-BD")}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
          <p className="text-sm text-slate-500">Rejected</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-red-600">
            {rejectedCount.toLocaleString("en-BD")}
          </h2>
        </div>
      </div>

      {/* Total Requested Amount */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
        <p className="text-sm text-slate-500">
          Total Requested Amount
        </p>

        <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#028090]">
          {formatCurrency(totalAmount)}
        </h2>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row shadow-sm">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, plan or source..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#028090] focus:bg-white transition"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#028090]"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Deposit Records */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">
          <div>
            <h2 className="font-bold text-[#0B2545]">
              Deposit Requests
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              {filteredDeposits.length} records found
            </p>
          </div>

          <span className="rounded-lg bg-[#028090]/10 px-3 py-1.5 text-xs font-semibold text-[#028090]">
            All Customers
          </span>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <span className="loading loading-spinner loading-lg text-[#028090]" />

            <p className="mt-3 text-sm text-slate-500">
              Loading deposit records...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-14 px-4 text-center">
            <p className="mb-4 text-sm text-rose-500">
              {error}
            </p>

            <button
              onClick={() => fetchDeposits()}
              className="rounded-xl bg-[#028090] px-4 py-2 text-sm font-semibold text-white hover:bg-[#026b78] transition"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Data */}
        {!loading && !error && (
          <>
            {filteredDeposits.length === 0 ? (
              <div className="py-16 text-center">
                <Wallet
                  size={40}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-3 font-semibold text-slate-700">
                  No deposit requests found
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Try another search or filter.
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden xl:block overflow-x-auto">
                  <table className="w-full min-w-[1100px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-4">Customer</th>
                        <th className="px-5 py-4">Plan</th>
                        <th className="px-5 py-4">Amount</th>
                        <th className="px-5 py-4">Debit Source</th>
                        <th className="px-5 py-4">Duration</th>
                        <th className="px-5 py-4">Date</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4">Action</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredDeposits.map((deposit) => (
                        <tr
                          key={deposit._id}
                          className="hover:bg-slate-50 transition"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <UserRound
                                size={18}
                                className="text-slate-400"
                              />

                              <span className="font-medium text-slate-700">
                                {deposit.customerName || "Customer"}
                              </span>
                            </div>
                          </td>

                          <td className="px-5 py-4 font-medium text-[#0B2545]">
                            {deposit.planType || "N/A"}
                          </td>

                          <td className="px-5 py-4 font-semibold text-slate-700">
                            {formatCurrency(deposit.amount)}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {deposit.debitSource || "N/A"}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {deposit.months || 0} months
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            <div className="flex items-center gap-2">
                              <CalendarDays size={15} />
                              {formatDate(deposit.createdAt)}
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                                deposit.status
                              )}`}
                            >
                              {deposit.status || "Pending"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <ActionButtons deposit={deposit} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile and Tablet Cards */}
                <div className="xl:hidden divide-y divide-slate-100">
                  {filteredDeposits.map((deposit) => (
                    <div
                      key={deposit._id}
                      className="space-y-4 p-4 sm:p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#028090]/10 text-[#028090]">
                            <Wallet size={20} />
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-bold text-[#0B2545]">
                              {deposit.customerName || "Customer"}
                            </h3>

                            <p className="mt-1 text-xs text-slate-400">
                              {deposit.planType || "N/A"}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                            deposit.status
                          )}`}
                        >
                          {deposit.status || "Pending"}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-slate-400">
                            Amount
                          </p>

                          <p className="mt-1 text-sm font-bold text-[#0B2545]">
                            {formatCurrency(deposit.amount)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            Debit Source
                          </p>

                          <p className="mt-1 text-sm font-medium text-slate-700">
                            {deposit.debitSource || "N/A"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            Duration
                          </p>

                          <p className="mt-1 text-sm font-medium text-slate-700">
                            {deposit.months || 0} months
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            Request Date
                          </p>

                          <p className="mt-1 flex items-center gap-1 text-sm text-slate-700">
                            <CalendarDays size={14} />
                            {formatDate(deposit.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                        <span className="text-xs font-medium text-slate-500">
                          Deposit Action
                        </span>

                        <ActionButtons deposit={deposit} />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      <p className="text-center text-xs text-slate-400">
        Deposit information is loaded from the UnityPay database.
      </p>
    </div>
  );
};

export default DepositRecords;
