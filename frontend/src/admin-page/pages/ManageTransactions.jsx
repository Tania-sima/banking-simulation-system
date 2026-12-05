import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Search,
  Filter,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
  CalendarDays,
  UserRound,
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  X,
} from "lucide-react";

import api from "../../services/api";
import { showError } from "../../Utilities/sweetAlert";

const ManageTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Fetch all transactions
  const fetchTransactions = async (showAlert = true) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/transactions");

      setTransactions(response.data.transactions || []);
    } catch (error) {
      console.error("Fetch Transactions Error:", error);

      const message =
        error.response?.data?.message ||
        "Failed to load transactions. Please try again.";

      setError(message);

      if (showAlert) {
        showError("Loading Failed", message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // Format currency
  const formatCurrency = (amount) => {
    return `৳${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Transaction type labels
  const getTransactionType = (type) => {
    const types = {
      bank_transfer: "Bank to Bank",
      bank_to_wallet: "Bank to Wallet",
      wallet_to_bank: "Wallet to Bank",
      wallet_to_wallet: "Wallet to Wallet",
      cash_out: "Cash Out",
      add_money: "Add Money",
    };

    return types[type] || type || "Other";
  };

  // Status helpers
  const getStatus = (status) => {
    const value = String(status || "pending").toLowerCase();

    if (["success", "successful", "completed"].includes(value)) {
      return "success";
    }

    if (["failed", "rejected", "cancelled"].includes(value)) {
      return "failed";
    }

    return "pending";
  };

  const getStatusStyle = (status) => {
    const styles = {
      success: "bg-emerald-50 text-emerald-600",
      failed: "bg-rose-50 text-rose-600",
      pending: "bg-amber-50 text-amber-600",
    };

    return styles[getStatus(status)];
  };

  // Get sender information
  const getSender = (transaction) => {
    return (
      transaction.senderName ||
      transaction.senderAccountNumber ||
      transaction.senderPhoneNumber ||
      "Unknown"
    );
  };

  // Get receiver information
  const getReceiver = (transaction) => {
    return (
      transaction.receiverName ||
      transaction.receiverAccountNumber ||
      transaction.receiverPhoneNumber ||
      "Unknown"
    );
  };

  // Safely format optional transaction details
  const getDetailValue = (...values) => {
    const value = values.find(
      (item) => item !== undefined && item !== null && String(item).trim() !== ""
    );
    return value === undefined ? "N/A" : String(value);
  };

  // Search and filters
  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const search = searchTerm.toLowerCase();

      const transactionId = String(
        transaction.transferId || transaction._id || ""
      ).toLowerCase();

      const matchesSearch =
        transactionId.includes(search) ||
        getSender(transaction).toLowerCase().includes(search) ||
        getReceiver(transaction).toLowerCase().includes(search) ||
        String(transaction.senderAccountNumber || "")
          .toLowerCase()
          .includes(search) ||
        String(transaction.receiverAccountNumber || "")
          .toLowerCase()
          .includes(search) ||
        String(transaction.senderPhoneNumber || "")
          .toLowerCase()
          .includes(search) ||
        String(transaction.receiverPhoneNumber || "")
          .toLowerCase()
          .includes(search);

      const matchesType =
        typeFilter === "All" || transaction.type === typeFilter;

      const matchesStatus =
        statusFilter === "All" ||
        getStatus(transaction.status) === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [transactions, searchTerm, typeFilter, statusFilter]);

  // Statistics
  const successfulTransactions = transactions.filter(
    (transaction) => getStatus(transaction.status) === "success"
  );

  const pendingTransactions = transactions.filter(
    (transaction) => getStatus(transaction.status) === "pending"
  );

  const failedTransactions = transactions.filter(
    (transaction) => getStatus(transaction.status) === "failed"
  );

  const totalAmount = successfulTransactions.reduce(
    (total, transaction) => total + Number(transaction.amount || 0),
    0
  );

  const stats = [
    {
      title: "Total Transactions",
      value: transactions.length,
      icon: ArrowLeftRight,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Successful",
      value: successfulTransactions.length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Pending",
      value: pendingTransactions.length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Failed",
      value: failedTransactions.length,
      icon: XCircle,
      color: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#028090]">
            Admin / Transactions
          </p>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2545] mt-1">
            Manage Transactions
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Monitor all customer Bank and Wallet transactions.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-[#028090] bg-[#028090]/10 px-3 py-2 rounded-xl w-fit">
          <ArrowLeftRight size={17} />
          Transaction Monitoring
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">
                    {stat.title}
                  </p>

                  <h2 className="text-2xl sm:text-3xl font-bold text-[#0B2545] mt-2">
                    {stat.value.toLocaleString("en-IN")}
                  </h2>
                </div>

                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.color}`}
                >
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Total Transaction Amount */}
      <div className="bg-gradient-to-r from-[#0B2545] to-[#134074] rounded-2xl p-5 sm:p-6 text-white">
        <p className="text-sm text-slate-300">
          Total Successful Transaction Amount
        </p>

        <h2 className="text-2xl sm:text-3xl font-bold mt-2">
          {formatCurrency(totalAmount)}
        </h2>

        <p className="text-xs text-slate-300 mt-2">
          Calculated from successful transactions only.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col xl:flex-row gap-3 xl:items-center">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search transaction ID, sender or receiver..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-[#028090] focus:bg-white transition"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex items-center gap-2">
              <Filter
                size={17}
                className="text-slate-500 shrink-0"
              />

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full sm:w-48 px-3 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-700 outline-none focus:border-[#028090]"
              >
                <option value="All">All Types</option>
                <option value="bank_transfer">Bank to Bank</option>
                <option value="bank_to_wallet">Bank to Wallet</option>
                <option value="wallet_to_bank">Wallet to Bank</option>
                <option value="wallet_to_wallet">Wallet to Wallet</option>
                <option value="cash_out">Cash Out</option>
                <option value="add_money">Add Money</option>
              </select>
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-40 px-3 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-700 outline-none focus:border-[#028090]"
            >
              <option value="All">All Status</option>
              <option value="success">Successful</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>

            <button
              onClick={() => fetchTransactions()}
              disabled={loading}
              title="Refresh transactions"
              className="shrink-0 p-3 rounded-xl border border-slate-200 text-[#028090] hover:bg-[#028090]/10 transition disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between gap-3 p-4 sm:p-5 border-b border-slate-100">
          <div>
            <h2 className="font-bold text-[#0B2545]">
              Transaction Records
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              {filteredTransactions.length} transactions found
            </p>
          </div>

          <span className="text-xs font-semibold text-[#028090] bg-[#028090]/10 px-3 py-1.5 rounded-lg">
            All Customers
          </span>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-16 text-center">
            <span className="loading loading-spinner loading-lg text-[#028090]"></span>

            <p className="text-sm text-slate-500 mt-3">
              Loading transactions...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-14 px-4 text-center">
            <p className="text-sm text-rose-500 mb-4">{error}</p>

            <button
              onClick={() => fetchTransactions()}
              className="px-4 py-2 rounded-xl bg-[#028090] text-white text-sm font-semibold hover:bg-[#026b78] transition"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Transaction Data */}
        {!loading && !error && (
          <>
            {/* Desktop Table */}
            <div className="hidden xl:block overflow-x-auto">
              <table className="w-full text-left min-w-[1100px]">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Transaction</th>
                    <th className="px-5 py-4">Sender</th>
                    <th className="px-5 py-4">Receiver</th>
                    <th className="px-5 py-4">Type</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.map((transaction) => {
                    const status = getStatus(transaction.status);

                    return (
                      <tr
                        key={transaction._id}
                        className="hover:bg-slate-50/70 transition"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-[#0B2545]">
                            {transaction.transferId || transaction._id}
                          </p>

                          <p className="text-xs text-slate-400 mt-1">
                            Transaction ID
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-slate-700">
                            {getSender(transaction)}
                          </p>

                          <p className="text-xs text-slate-400 mt-1">
                            {transaction.senderAccountNumber ||
                              transaction.senderPhoneNumber ||
                              "Bank / Wallet"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-slate-700">
                            {getReceiver(transaction)}
                          </p>

                          <p className="text-xs text-slate-400 mt-1">
                            {transaction.receiverAccountNumber ||
                              transaction.receiverPhoneNumber ||
                              "Bank / Wallet"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {getTransactionType(transaction.type)}
                        </td>

                        <td className="px-5 py-4 text-sm font-bold text-[#0B2545]">
                          {formatCurrency(transaction.amount)}
                        </td>

                        <td className="px-5 py-4 text-xs text-slate-500">
                          {formatDate(transaction.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`text-xs font-semibold px-3 py-1.5 rounded-full ${getStatusStyle(
                              status
                            )}`}
                          >
                            {status.charAt(0).toUpperCase() +
                              status.slice(1)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => setSelectedTransaction(transaction)}
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#028090]/10 text-[#028090] text-xs font-semibold hover:bg-[#028090]/20 transition"
                          >
                            <Eye size={15} /> Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile and Tablet Cards */}
            <div className="xl:hidden divide-y divide-slate-100">
              {filteredTransactions.map((transaction) => {
                const status = getStatus(transaction.status);

                return (
                  <div
                    key={transaction._id}
                    className="p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 shrink-0 rounded-xl bg-[#028090]/10 text-[#028090] flex items-center justify-center">
                          <ArrowLeftRight size={20} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#0B2545] truncate">
                            {transaction.transferId || transaction._id}
                          </h3>

                          <p className="text-xs text-slate-400 mt-1">
                            {getTransactionType(transaction.type)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 text-[10px] sm:text-xs font-semibold px-2.5 py-1.5 rounded-full ${getStatusStyle(
                          status
                        )}`}
                      >
                        {status.charAt(0).toUpperCase() +
                          status.slice(1)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                          <ArrowUpRight size={13} />
                          Sender
                        </p>

                        <p className="text-sm font-semibold text-slate-700 truncate">
                          {getSender(transaction)}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                          <ArrowDownLeft size={13} />
                          Receiver
                        </p>

                        <p className="text-sm font-semibold text-slate-700 truncate">
                          {getReceiver(transaction)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <div>
                        <p className="text-xs text-slate-400">
                          Amount
                        </p>

                        <p className="text-base font-bold text-[#0B2545] mt-1">
                          {formatCurrency(transaction.amount)}
                        </p>
                      </div>

                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <CalendarDays size={14} />
                        {formatDate(transaction.createdAt)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedTransaction(transaction)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#028090]/10 text-[#028090] text-sm font-semibold hover:bg-[#028090]/20 transition"
                    >
                      <Eye size={16} /> View Transaction Details
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Empty State */}
            {filteredTransactions.length === 0 && (
              <div className="py-14 px-4 text-center">
                <UserRound
                  size={35}
                  className="mx-auto text-slate-300"
                />

                <h3 className="font-semibold text-[#0B2545] mt-3">
                  No transactions found
                </h3>

                <p className="text-sm text-slate-400 mt-1">
                  Try another search or filter.
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Transaction Details Modal */}
      {selectedTransaction && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedTransaction(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="transaction-details-title"
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#028090]">
                  UnityPay Admin
                </p>
                <h2 id="transaction-details-title" className="mt-1 text-lg sm:text-xl font-bold text-[#0B2545]">
                  Transaction Details
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTransaction(null)}
                aria-label="Close transaction details"
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div className="rounded-xl bg-[#0B2545] p-4 text-white">
                <p className="text-xs text-slate-300">Transaction Amount</p>
                <p className="mt-1 text-2xl sm:text-3xl font-bold">
                  {formatCurrency(selectedTransaction.amount)}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-300">
                    {getTransactionType(selectedTransaction.type)}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(getStatus(selectedTransaction.status))}`}>
                    {getStatus(selectedTransaction.status).toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-xs text-slate-400">Transaction ID</p>
                  <p className="mt-1 break-all text-sm font-semibold text-[#0B2545]">
                    {getDetailValue(selectedTransaction.transferId, selectedTransaction._id)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-xs text-slate-400">Date &amp; Time</p>
                  <p className="mt-1 text-sm font-semibold text-[#0B2545]">
                    {formatDate(selectedTransaction.createdAt)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Sender</p>
                  <p className="break-words text-sm font-semibold text-[#0B2545]">{getSender(selectedTransaction)}</p>
                  <p className="mt-1 break-all text-xs text-slate-500">
                    {getDetailValue(selectedTransaction.senderAccountNumber, selectedTransaction.senderPhoneNumber, selectedTransaction.senderWalletNumber)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Receiver</p>
                  <p className="break-words text-sm font-semibold text-[#0B2545]">{getReceiver(selectedTransaction)}</p>
                  <p className="mt-1 break-all text-xs text-slate-500">
                    {getDetailValue(selectedTransaction.receiverAccountNumber, selectedTransaction.receiverPhoneNumber, selectedTransaction.receiverWalletNumber)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-xs text-slate-400">Transaction Type</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">{getTransactionType(selectedTransaction.type)}</p>
                </div>
                
              </div>

              <div className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs text-slate-400">Description</p>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">
                  {getDetailValue(selectedTransaction.description, selectedTransaction.note, selectedTransaction.remarks)}
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-100 px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={() => setSelectedTransaction(null)}
                className="rounded-xl bg-[#028090] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#026b78] transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-slate-400 text-center">
        Transaction information is loaded from the UnityPay database.
      </p>
    </div>
  );
};

export default ManageTransactions;