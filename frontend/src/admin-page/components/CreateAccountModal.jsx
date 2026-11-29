
import React, { useState } from "react";
import {
  Landmark,
  Wallet,
  Mail,
  Plus,
  X,
  UserRound,
  LoaderCircle,
} from "lucide-react";

import api from "../../services/api";
import { showSuccess, showError } from "../../Utilities/sweetAlert";

const CreateAccountModal = ({ onClose, onCreated }) => {
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    accountHolderName: "",
    email: "",
    nidNumber: "",
    accountType: "savings",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (formError) setFormError("");
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    setFormError("");

    if (
      !formData.accountHolderName.trim() ||
      !formData.email.trim() ||
      !formData.nidNumber.trim()
    ) {
      setFormError("Please fill in all required fields.");
      return;
    }

    if (!/^\d{10}$|^\d{13}$|^\d{17}$/.test(formData.nidNumber.trim())) {
      setFormError("NID must contain 10, 13 or 17 digits.");
      return;
    }

    try {
      setCreating(true);

      const accountData = {
        accountHolderName: formData.accountHolderName.trim(),
        email: formData.email.trim().toLowerCase(),
        nidNumber: formData.nidNumber.trim(),
        accountType: formData.accountType,
      };

      const response = await api.post("/admin/accounts", accountData);

      await showSuccess(
        "Account Created!",
        response.data.message || "Bank account created successfully."
      );

      onClose();
      if (onCreated) await onCreated();

    } catch (error) {
      console.error("Create Account Error:", error);

      const message =
        error.response?.data?.message ||
        "Failed to create bank account. Please try again.";

      setFormError(message);
      showError("Creation Failed!", message);

    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2545]/60 backdrop-blur-sm p-3 sm:p-5">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl">

        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-teal-50 text-[#028090] flex items-center justify-center">
              <Landmark size={22} />
            </div>

            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#0B2545]">
                Create Bank Account
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Enter the account holder information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={creating}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleCreateAccount} className="p-5 sm:p-6 space-y-5">

          <div>
            <label className="block text-sm font-semibold text-[#0B2545] mb-2">
              Account Holder Name
            </label>

            <div className="relative">
              <UserRound
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                name="accountHolderName"
                value={formData.accountHolderName}
                onChange={handleInputChange}
                placeholder="Enter full name"
                required
                disabled={creating}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 py-3 text-sm outline-none focus:border-[#028090] focus:bg-white transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0B2545] mb-2">
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="example@gmail.com"
                required
                disabled={creating}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 py-3 text-sm outline-none focus:border-[#028090] focus:bg-white transition"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#0B2545]">
              NID Number
            </label>
            <input
              type="text"
              name="nidNumber"
              value={formData.nidNumber}
              onChange={handleInputChange}
              placeholder="Enter 10, 13 or 17 digit NID"
              maxLength={17}
              required
              disabled={creating}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#028090] focus:ring-2 focus:ring-[#028090]/10"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0B2545] mb-2">
              Account Type
            </label>
            <select
              name="accountType"
              value={formData.accountType}
              onChange={handleInputChange}
              disabled={creating}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#028090] focus:bg-white transition"
            >
              <option value="savings">Savings Account</option>
              <option value="current">Current Account</option>
            </select>
          </div>

          <div className="rounded-xl bg-blue-50 border border-blue-100 p-4">
            <div className="flex items-start gap-3">
              <Wallet size={19} className="text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-blue-800">
                  Initial Balance: ৳0.00
                </p>
                <p className="text-xs text-blue-600 mt-1 leading-relaxed">
                  A new bank account will be created with zero balance.
                </p>
              </div>
            </div>
          </div>

          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-600">
              {formError}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={creating}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={creating}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#028090] px-5 py-3 text-sm font-semibold text-white hover:bg-[#026b78] transition disabled:opacity-60"
            >
              {creating ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus size={18} />
                  Create Account
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAccountModal;
