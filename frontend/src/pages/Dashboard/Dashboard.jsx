
import React from 'react';

import {
  Eye,
  EyeOff,
  Wallet,
  Wifi,
  Plus,
  ArrowRight,
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';

import QuickActions from '../../dashboard/QuickActions';
import Beneficiaries from '../../dashboard/Beneficiaries';

import { useBank } from '../../context/BankContext/BankContextProvider';
import formatCurrency from '../../Utilities/formatCurrency';

import { showSuccess, showWarning } from '../../Utilities/sweetAlert';
import Swal from 'sweetalert2';
import SchedulePanel from '../../dashboard/SchedulePanel';

const Dashboard = () => {

  const [selectedDate, setSelectedDate] = React.useState(new Date());
  const navigate = useNavigate();

  const {
  showBankBalance,
  setShowBankBalance,
  showWalletBalance,
  setShowWalletBalance,
  setActiveModal,
  setSelectedCardDetails,
  bankBalance,
  walletBalance,
  userProfile,
  bankAccount,
  wallet,
  profileLoading,
  profileError,
  BENEFICIARY_ACCOUNTS,
  handleSelectBeneficiary,
  deleteBeneficiary,
  reminders,
  handlePayScheduledBill,
  deleteReminder,
} = useBank();

  // Loading State
  if (profileLoading) {
    return (
      <div className="min-h-[300px] flex flex-col items-center justify-center gap-3">
        <span className="loading loading-spinner loading-lg text-[#028090]"></span>

        <p className="text-sm text-slate-500">
          Loading your account information...
        </p>
      </div>
    );
  }

  // Wallet Action Handler
  const handleWalletAction = (action) => {
    if (wallet?.status !== 'active') {
      showWarning(
        'Wallet Unavailable',
        'Your wallet is not active. Please contact support.'
      );
      return;
    }

    setActiveModal(action);
  };

  // Beneficiary Deletion Handler

const handleDeleteBeneficiary = async (beneficiaryId) => {
  const confirmation = await Swal.fire({
    title: 'Are you sure?',
    text: 'This beneficiary will be permanently deleted.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#dc2626',
  });

  if (!confirmation.isConfirmed) return;

  const result = await deleteBeneficiary(beneficiaryId);

  if (result.success) {
    showSuccess(
      'Deleted!',
      'Beneficiary has been deleted successfully.'
    );
  } else {
    showWarning(
      'Delete Failed',
      result.message || 'Could not delete beneficiary.'
    );
  }
};

  return (
    <div className="space-y-6">

      {/* Profile Error */}
      {profileError && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm">
          {profileError}
        </div>
      )}

      {/* Account Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Bank Account Card */}
        {bankAccount && (
          <div
            onClick={() => setSelectedCardDetails('bank')}
            className="h-56 rounded-2xl p-6 text-white bg-gradient-to-tr from-[#022B42] via-[#055174] to-[#0A7398] relative overflow-hidden flex flex-col justify-between shadow-lg select-none cursor-pointer hover:shadow-xl hover:scale-[1.01] transition-all group"
          >

            {/* Bank Header */}
            <div className="flex items-center justify-between z-10">

              <div className="flex items-center space-x-2">
                <div className="w-5 h-5 bg-[#FFBF00] flex items-center justify-center font-bold text-[#022B42] text-[10px] rounded-xs">
                  B
                </div>

                <span className="font-extrabold tracking-wider text-sm text-white">
                  UNITY BANK
                </span>
              </div>

              {/* Bank Balance Visibility */}
              <div
                className="flex items-center space-x-1.5 bg-black/20 px-2.5 py-1 rounded-lg backdrop-blur-xs border border-white/10"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="text-xs font-bold text-cyan-200">
                  {showBankBalance
                    ? formatCurrency(bankBalance)
                    : '৳ ••••••'}
                </span>

                <button
                  type="button"
                  onClick={() => setShowBankBalance(!showBankBalance)}
                  className="text-cyan-200/80 hover:text-white transition cursor-pointer"
                >
                  {showBankBalance ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

            </div>

            {/* Card Chip */}
            <div className="flex items-center space-x-3 z-10 my-1">

              <div className="w-10 h-7 rounded-md bg-gradient-to-br from-[#E2B755] via-[#F8DE7E] to-[#C59B27] p-0.5 shadow-sm border border-[#A67C1E]/40 flex flex-col justify-between">
                <div className="w-full h-[1px] bg-[#936C18]/40 mt-1.5"></div>
                <div className="w-full h-[1px] bg-[#936C18]/40 mb-1.5"></div>
              </div>

              <Wifi className="w-5 h-5 text-white/80 rotate-90" />

            </div>

            {/* Bank Card Details */}
            <div className="z-10 space-y-1">

              <div className="font-mono text-base tracking-[0.22em] text-white font-semibold">
                {userProfile?.accountNumber ||
                  bankAccount?.accountNumber ||
                  'Account Number Unavailable'}
              </div>

              <div className="flex items-center justify-between pt-1">

                <div className="space-y-0.5">

                  <span className="text-[8px] font-mono text-cyan-200 block">
                    UNITYPAY BANK ACCOUNT
                  </span>

                  <span className="text-[11px] font-mono uppercase tracking-wider text-white block pt-1">
                    {userProfile?.name}
                  </span>

                </div>

                <div className="text-right leading-none flex flex-col items-end">

                  <span className="text-xl font-black italic tracking-tighter text-white block">
                    VISA
                  </span>

                  <span className="text-[9px] text-cyan-200 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                    Click for Details ↗
                  </span>

                </div>

              </div>

            </div>

          </div>
        )}

        {/* Existing Digital Wallet OR Create Wallet */}
        {wallet ? (

          <div
            onClick={() => setSelectedCardDetails('wallet')}
            className="h-56 rounded-2xl p-6 bg-white border border-slate-200 shadow-xs flex flex-col justify-between cursor-pointer hover:shadow-md hover:border-[#028090]/50 hover:scale-[1.01] transition-all group"
          >

            {/* Wallet Header */}
            <div className="flex items-center justify-between">

              <div className="flex items-center space-x-2">

                <Wallet className="w-4 h-4 text-[#028090]" />

                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                  Digital Wallet
                </span>

              </div>

              {/* Wallet Status */}
              <span
                className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                  wallet.status === 'active'
                    ? 'bg-emerald-50 text-emerald-700'
                    : wallet.status === 'blocked'
                    ? 'bg-red-50 text-red-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {wallet.status
                  ? wallet.status.charAt(0).toUpperCase() +
                    wallet.status.slice(1)
                  : 'Unknown'}
              </span>

            </div>

            {/* Wallet Balance */}
            <div>

              <span className="text-[11px] text-slate-400 block font-medium">
                Digital Wallet Balance
              </span>

              <div className="text-3xl font-black text-[#0B2545] mt-1">
                {showWalletBalance
                  ? formatCurrency(walletBalance)
                  : '৳ ••••••'}
              </div>

              {/* Wallet Number and Visibility */}
              <div className="flex items-center justify-between mt-1">

                <p className="text-xs text-slate-400 font-mono">
                  ID: {wallet.phoneNumber || 'Phone Number Unavailable'}
                </p>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowWalletBalance(!showWalletBalance);
                  }}
                  className="text-[#028090] cursor-pointer"
                >
                  {showWalletBalance ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </button>

              </div>

            </div>

            {/* Wallet Actions */}
            <div
              className="flex items-center space-x-3 pt-3 border-t border-slate-100"
              onClick={(e) => e.stopPropagation()}
            >

              <button
                type="button"
                onClick={() => handleWalletAction('add')}
                className="flex-1 bg-[#028090]/10 hover:bg-[#028090]/20 text-[#028090] text-xs font-bold py-2 rounded-xl transition cursor-pointer text-center"
              >
                + Top Up
              </button>

              <button
                type="button"
                onClick={() => handleWalletAction('cashout')}
                className="flex-1 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold py-2 rounded-xl transition cursor-pointer text-center"
              >
                Cash Out
              </button>

            </div>

          </div>

        ) : (

          /* Create Wallet Card */
          <div
            onClick={() => navigate('/wallet-register')}
            className="h-56 rounded-2xl p-6 bg-white border border-slate-200 shadow-xs flex flex-col justify-center items-center text-center cursor-pointer hover:shadow-md hover:border-[#028090]/50 hover:scale-[1.01] transition-all group"
          >

            <div className="w-14 h-14 rounded-2xl bg-[#028090]/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Wallet className="w-7 h-7 text-[#028090]" />
            </div>

            <h3 className="text-lg font-bold text-[#0B2545]">
              Create Digital Wallet
            </h3>

            <p className="text-xs text-slate-500 mt-2 max-w-[230px]">
              Open your UnityPay wallet to enjoy convenient digital transactions.
            </p>

            <div className="flex items-center gap-2 mt-4 text-sm font-bold text-[#028090] group-hover:gap-3 transition-all">
              Create Wallet
              <ArrowRight className="w-4 h-4" />
            </div>

          </div>

        )}

      </div>

      {/* No Account Message */}
      {!bankAccount && !wallet && (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">

          <Wallet className="w-10 h-10 text-slate-300 mx-auto mb-3" />

          <h2 className="text-lg font-bold text-[#0B2545]">
            No Account Found
          </h2>

          <p className="text-sm text-slate-500 mt-2">
            You don't have a bank account or digital wallet yet.
          </p>

          <button
            onClick={() => navigate('/wallet-register')}
            className="mt-5 inline-flex items-center gap-2 bg-[#028090] hover:bg-[#026d7b] text-white px-5 py-2.5 rounded-xl text-sm font-bold transition"
          >
            <Plus className="w-4 h-4" />
            Create Wallet
          </button>

        </div>
      )}

      {/* Quick Actions */}
      <QuickActions
        onOpenModal={(modalId) => setActiveModal(modalId)}
      />

      {/* Beneficiaries */}
      <Beneficiaries
      beneficiaries={BENEFICIARY_ACCOUNTS}
      onSelectBeneficiary={handleSelectBeneficiary}
      onAddBeneficiary={() => setActiveModal('beneficiary')}
      onDeleteBeneficiary={handleDeleteBeneficiary}
    />

    

    </div>
  );
};

export default Dashboard;
