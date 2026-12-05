
import React, { useEffect, useMemo, useState } from "react";
import {
  UserRound,
  UserPlus,
  UserCheck,
  UserX,
  Search,
  Phone,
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

const ManageAgents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [agentForm, setAgentForm] = useState({
    name: "",
    phoneNumber: "",
  });

  const [addingAgent, setAddingAgent] = useState(false);

  // Fetch Agents
  const fetchAgents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/agents");

      setAgents(response.data.agents || []);
    } catch (error) {
      console.error("Failed to fetch agents:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load agents. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  // Handle Form Input
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setAgentForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add New Agent
  const handleAddAgent = async (e) => {
    e.preventDefault();

    const name = agentForm.name.trim();
    const phoneNumber = agentForm.phoneNumber.trim();

    if (name.length < 2 || name.length > 80) {
      return showError(
        "Invalid Name!",
        "Agent name must be between 2 and 80 characters."
      );
    }

    if (!/^01[3-9]\d{8}$/.test(phoneNumber)) {
      return showError(
        "Invalid Mobile Number!",
        "Enter a valid Bangladeshi mobile number."
      );
    }

    try {
      setAddingAgent(true);

      const response = await api.post("/admin/agents", {
        name,
        phoneNumber,
      });

      setAgentForm({
        name: "",
        phoneNumber: "",
      });

      await fetchAgents();

      await showSuccess(
        "Agent Added!",
        response.data?.message || "New agent added successfully."
      );
    } catch (error) {
      console.error(
        "Add Agent Error:",
        error.response?.data || error.message
      );

      showError(
        "Failed to Add Agent!",
        error.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setAddingAgent(false);
    }
  };

  // Activate / Suspend Agent
  const handleStatusChange = async (phoneNumber, currentStatus) => {
    const newStatus =
      currentStatus === "active" ? "suspended" : "active";

    const result = await showConfirm(
      `${newStatus === "suspended" ? "Suspend" : "Activate"} Agent?`,
      `Do you want to ${newStatus} this agent?`
    );

    if (!result.isConfirmed) return;

    try {
      await api.patch(
        `/admin/agents/${phoneNumber}/status`,
        {
          status: newStatus,
        }
      );

      setAgents((prevAgents) =>
        prevAgents.map((agent) =>
          agent.phoneNumber === phoneNumber
            ? { ...agent, status: newStatus }
            : agent
        )
      );

      await showSuccess(
        "Status Updated!",
        `Agent ${newStatus} successfully.`
      );
    } catch (error) {
      console.error("Agent Status Update Error:", error);

      showError(
        "Update Failed!",
        error.response?.data?.message ||
          "Failed to update agent status."
      );
    }
  };

  // Search and Filter
  const filteredAgents = useMemo(() => {
    return agents.filter((agent) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (agent.name || "").toLowerCase().includes(search) ||
        (agent.phoneNumber || "").includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        (agent.status || "active") === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [agents, searchTerm, statusFilter]);

  // Statistics
  const activeAgents = agents.filter(
    (agent) => (agent.status || "active") === "active"
  ).length;

  const suspendedAgents = agents.filter(
    (agent) => agent.status === "suspended"
  ).length;

  const stats = [
    {
      title: "Total Agents",
      value: agents.length,
      icon: UserRound,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Agents",
      value: activeAgents,
      icon: UserCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Suspended Agents",
      value: suspendedAgents,
      icon: UserX,
      color: "bg-rose-50 text-rose-600",
    },
  ];

  // Format Date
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
            Admin / Agents
          </p>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B2545] mt-1">
            Manage Agents
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Add and manage UnityPay cash-out agents.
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

      {/* Add Agent Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="font-bold text-[#0B2545] flex items-center gap-2">
            <UserPlus size={19} className="text-[#028090]" />
            Add New Agent
          </h2>

          <p className="text-xs text-slate-400 mt-1">
            Register a new mobile banking cash-out agent.
          </p>
        </div>

        <form
          onSubmit={handleAddAgent}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-2">
              Agent Name
            </label>

            <input
              type="text"
              name="name"
              value={agentForm.name}
              onChange={handleInputChange}
              placeholder="Enter agent name"
              maxLength={80}
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-[#028090] focus:bg-white transition"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-2">
              Agent Mobile Number
            </label>

            <input
              type="tel"
              name="phoneNumber"
              value={agentForm.phoneNumber}
              onChange={handleInputChange}
              placeholder="01XXXXXXXXX"
              maxLength={11}
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-[#028090] focus:bg-white transition"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={addingAgent}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#028090] text-white text-sm font-semibold hover:bg-[#026b78] transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {addingAgent ? (
                <>
                  <span className="loading loading-spinner loading-xs"></span>
                  Adding Agent...
                </>
              ) : (
                <>
                  <UserPlus size={17} />
                  Add Agent
                </>
              )}
            </button>
          </div>
        </form>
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
              placeholder="Search by agent name or mobile number..."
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
              <option value="All">All Agents</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>

            <button
              onClick={fetchAgents}
              disabled={loading}
              title="Refresh agents"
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

      {/* Agents Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

        <div className="flex items-center justify-between gap-3 p-4 sm:p-5 border-b border-slate-100">
          <div>
            <h2 className="font-bold text-[#0B2545]">
              Agent List
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              {filteredAgents.length} agents found
            </p>
          </div>

          <span className="text-xs font-semibold text-[#028090] bg-[#028090]/10 px-3 py-1.5 rounded-lg">
            Agent Management
          </span>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-16 text-center">
            <span className="loading loading-spinner loading-lg text-[#028090]"></span>

            <p className="text-sm text-slate-500 mt-3">
              Loading agents...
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
              onClick={fetchAgents}
              className="px-4 py-2 rounded-xl bg-[#028090] text-white text-sm font-semibold hover:bg-[#026b78] transition"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Agent Data */}
        {!loading && !error && (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left min-w-[750px]">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Agent</th>
                    <th className="px-5 py-4">Mobile Number</th>
                    <th className="px-5 py-4">Added Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredAgents.map((agent) => {
                    const status = agent.status || "active";

                    return (
                      <tr
                        key={agent._id}
                        className="hover:bg-slate-50/70 transition"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#0B2545]/10 text-[#0B2545] flex items-center justify-center font-bold">
                              {(agent.name || "A")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <p className="text-sm font-semibold text-[#0B2545]">
                              {agent.name}
                            </p>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm font-medium text-slate-600">
                          {agent.phoneNumber}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-500">
                          {formatDate(agent.createdAt)}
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
                              handleStatusChange(
                                agent.phoneNumber,
                                status
                              )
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
              {filteredAgents.map((agent) => {
                const status = agent.status || "active";

                return (
                  <div
                    key={agent._id}
                    className="w-full min-w-0 p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 shrink-0 rounded-xl bg-[#0B2545]/10 text-[#0B2545] flex items-center justify-center font-bold">
                          {(agent.name || "A")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#0B2545] truncate">
                            {agent.name}
                          </h3>

                          <p className="text-xs text-slate-400 mt-1">
                            {agent.phoneNumber}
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
                      <p className="flex items-center gap-2">
                        <Phone
                          size={14}
                          className="shrink-0 text-[#028090]"
                        />
                        {agent.phoneNumber}
                      </p>

                      <p className="flex items-center gap-2">
                        <CalendarDays
                          size={14}
                          className="shrink-0 text-[#028090]"
                        />
                        Added {formatDate(agent.createdAt)}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        handleStatusChange(
                          agent.phoneNumber,
                          status
                        )
                      }
                      className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${
                        status === "active"
                          ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                          : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                      }`}
                    >
                      {status === "active"
                        ? "Suspend Agent"
                        : "Activate Agent"}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Empty State */}
            {filteredAgents.length === 0 && (
              <div className="py-14 px-4 text-center">
                <UserRound
                  size={35}
                  className="mx-auto text-slate-300"
                />

                <h3 className="font-semibold text-[#0B2545] mt-3">
                  No agents found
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
        Agent information is loaded from the UnityPay database.
      </p>
    </div>
  );
};

export default ManageAgents;
