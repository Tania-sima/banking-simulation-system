
import React, { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserRound,
  UserCheck,
  UserX,
  Search,
  Mail,
  CalendarDays,
  ShieldCheck,
  Filter,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";
import {
  showSuccess,
  showError,
  showConfirm,
} from "../../Utilities/sweetAlert";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Fetch registered users from MongoDB
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/users");

      setUsers(response.data.users || []);
    } catch (error) {
      console.error("Failed to fetch users:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load users. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Suspend / Activate User
  const handleStatusChange = async (userId, currentStatus) => {
    const newStatus =
      currentStatus === "active" ? "suspended" : "active";

    const result = await showConfirm(
      `${newStatus === "suspended" ? "Suspend" : "Activate"} User?`,
      `Do you want to ${newStatus} this user?`
    );

    if (!result.isConfirmed) return;

    try {
      await api.patch(`/admin/users/${userId}/status`, {
        status: newStatus,
      });

      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user._id === userId
            ? { ...user, status: newStatus }
            : user
        )
      );

      await showSuccess(
        "Status Updated!",
        `User ${newStatus} successfully.`
      );
    } catch (error) {
      console.error("Status Update Error:", error);

      showError(
        "Update Failed!",
        error.response?.data?.message ||
          "Failed to update user status."
      );
    }
  };

  // Search and Filter
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (user.name || "").toLowerCase().includes(search) ||
        (user.email || "").toLowerCase().includes(search) ||
        (user.accountId || "").toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        (user.status || "active") === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [users, searchTerm, statusFilter]);

  // Statistics
  const activeUsers = users.filter(
    (user) => (user.status || "active") === "active"
  ).length;

  const suspendedUsers = users.filter(
    (user) => user.status === "suspended"
  ).length;

  const stats = [
    {
      title: "Total Users",
      value: users.length,
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Users",
      value: activeUsers,
      icon: UserCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Suspended Users",
      value: suspendedUsers,
      icon: UserX,
      color: "bg-rose-50 text-rose-600",
    },
  ];

  // Format Registration Date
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
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#028090]">
            Admin / Users
          </p>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2545] mt-1">
            Manage Users
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            View and manage all registered UnityPay customers.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-[#028090] bg-[#028090]/10 px-3 py-2 rounded-xl w-fit">
          <ShieldCheck size={17} />
          Admin Access
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 min-[480px]:grid-cols-3 gap-3 sm:gap-5">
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
                    {stat.value}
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

      {/* Search and Filter */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email or account ID..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-[#028090] focus:bg-white transition"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter
              size={17}
              className="text-slate-500 shrink-0"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full md:w-44 px-3 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-700 outline-none focus:border-[#028090]"
            >
              <option value="All">All Users</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>

            <button
              onClick={fetchUsers}
              disabled={loading}
              title="Refresh users"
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

      {/* Users Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between gap-3 p-4 sm:p-5 border-b border-slate-100">
          <div>
            <h2 className="font-bold text-[#0B2545]">
              Customer List
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              {filteredUsers.length} users found
            </p>
          </div>

          <span className="text-xs font-semibold text-[#028090] bg-[#028090]/10 px-3 py-1.5 rounded-lg">
            User Management
          </span>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-16 text-center">
            <span className="loading loading-spinner loading-lg text-[#028090]"></span>

            <p className="text-sm text-slate-500 mt-3">
              Loading customers...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-14 px-4 text-center">
            <p className="text-sm text-rose-500 mb-4">
              {error}
            </p>

            <button
              onClick={fetchUsers}
              className="px-4 py-2 rounded-xl bg-[#028090] text-white text-sm font-semibold hover:bg-[#026b78] transition"
            >
              Try Again
            </button>
          </div>
        )}

        {/* User Data */}
        {!loading && !error && (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left min-w-[850px]">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Account ID</th>
                    <th className="px-5 py-4">Joined Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-left">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => {
                    const status = user.status || "active";

                    return (
                      <tr
                        key={user._id}
                        className="hover:bg-slate-50/70 transition"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#0B2545]/10 text-[#0B2545] flex items-center justify-center font-bold">
                              {(user.name || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-[#0B2545]">
                                {user.name}
                              </p>

                              <p className="text-xs text-slate-400 mt-1">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm font-medium text-slate-600">
                          {user.accountId || "Not assigned"}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-500">
                          {formatDate(user.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                              status === "active"
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-rose-50 text-rose-600"
                            }`}
                          >
                            {status.charAt(0).toUpperCase() +
                              status.slice(1)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            onClick={() =>
                              handleStatusChange(user._id, status)
                            }
                            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                              status === "active"
                                ? "bg-red-50 text-red-600 hover:bg-red-100"
                                : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                            }`}
                          >
                            {status === "active"
                              ? "Suspend"
                              : "Activate"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile and Tablet Cards */}
            <div className="lg:hidden divide-y divide-slate-100">
              {filteredUsers.map((user) => {
                const status = user.status || "active";

                return (
                  <div
                    key={user._id}
                    className="w-full min-w-0 p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 shrink-0 rounded-xl bg-[#0B2545]/10 text-[#0B2545] flex items-center justify-center font-bold">
                          {(user.name || "U")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#0B2545] truncate">
                            {user.name}
                          </h3>

                          <p className="text-xs text-slate-400 mt-1 truncate">
                            {user.accountId || "Not assigned"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 text-[10px] sm:text-xs font-semibold px-2.5 py-1.5 rounded-full ${
                          status === "active"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-rose-50 text-rose-600"
                        }`}
                      >
                        {status.charAt(0).toUpperCase() +
                          status.slice(1)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-500">
                      <p className="flex items-center gap-2 min-w-0">
                        <Mail
                          size={14}
                          className="shrink-0 text-[#028090]"
                        />
                        <span className="truncate">
                          {user.email}
                        </span>
                      </p>

                      <p className="flex items-center gap-2">
                        <CalendarDays
                          size={14}
                          className="shrink-0 text-[#028090]"
                        />
                        Joined {formatDate(user.createdAt)}
                      </p>
                    </div>

                    <div className="w-full">
                      <button
                        onClick={() =>
                          handleStatusChange(user._id, status)
                        }
                        className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${
                          status === "active"
                            ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                            : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                        }`}
                      >
                        {status === "active"
                          ? "Suspend User"
                          : "Activate User"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Empty State */}
            {filteredUsers.length === 0 && (
              <div className="py-14 px-4 text-center">
                <UserRound
                  size={35}
                  className="mx-auto text-slate-300"
                />

                <h3 className="font-semibold text-[#0B2545] mt-3">
                  No users found
                </h3>

                <p className="text-sm text-slate-400 mt-1">
                  Try another search or filter.
                </p>
              </div>
            )}
          </>
        )}
      </div>

      <p className="text-xs text-slate-400 text-center">
        User information is loaded from the UnityPay database.
      </p>
    </div>
  );
};

export default ManageUsers;
