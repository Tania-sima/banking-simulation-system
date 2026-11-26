import React from 'react';

import {
  ShieldCheck,
  Eye,
  EyeOff,
  Wallet,
  Wifi,
  Award,
  Key,
} from 'lucide-react';


import QuickActions from '../../dashboard/QuickActions';
import Beneficiaries from '../../dashboard/Beneficiaries';
import TransactionTable from '../../transactions/TransactionTable';
import { useBank } from '../../context/BankContext/BankContextProvider';


const Home = () => {
     const bank = useBank();
    

  // Context states
  const {
    activeTab,
    setActiveTab,
    showBalance,
    setShowBalance,
    mobileMenuOpen,
    setMobileMenuOpen,
    notificationOpen,
    setNotificationOpen,
    profileModalOpen,
    setProfileModalOpen,
    selectedDate,
    setSelectedDate,

    activeModal,
    setActiveModal,
    newDepositModal,
    setNewDepositModal,
    depositInstallmentModal,
    setDepositInstallmentModal,
    installmentSource,
    setInstallmentSource,
    customInstallmentAmount,
    setCustomInstallmentAmount,
    selectedCardDetails,
    setSelectedCardDetails,

    depositInput,
    setDepositInput,
    formInput,
    setFormInput,
    pinChangeForm,
    setPinChangeForm,

    userProfile,
    setUserProfile,
    userInitials,

    bankBalance,
    walletBalance,

    transactions,
    reminders,
    notifications,
    unreadCount,
    depositPlans,

    dailyLimit,
    setDailyLimit,
    twoFactorAuth,
    setTwoFactorAuth,
    smsAlerts,
    setSmsAlerts,

    BENEFICIARY_ACCOUNTS,

    handleDeleteTransaction,
    handleExecuteTransaction,
    handleCreateDeposit,
    handlePayInstallment,
    handleClaimProfit,
    handlePayScheduledBill,
    handleAddReminder,
    handleSaveProfile,
    handleChangePin,
    handleSelectBeneficiary,
  } = bank;

    return (
        <div className="w-full min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased">

      {/* Navbar */}
      <Navbar
        onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
        onOpenBillModal={() => setActiveModal('bill')}
        notifications={notifications}
        unreadCount={unreadCount}
        notificationOpen={notificationOpen}
        setNotificationOpen={setNotificationOpen}
        onClearNotifications={() => bank.setNotifications([])}
        userProfile={userProfile}
        userInitials={userInitials}
        onOpenProfileModal={() => setProfileModalOpen(true)}
        onNavigateHome={() => navigate('/')}
        beneficiaries={BENEFICIARY_ACCOUNTS}
        transactions={transactions}
        onSelectBeneficiary={handleSelectBeneficiary}
      />

      <div className="flex-1 flex flex-col md:flex-row w-full">

        {/* Sidebar */}
        <Sidebar
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />

        <main className="flex-1 p-4 lg:p-7 flex flex-col bg-white overflow-hidden">

          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 gap-2">
            <div>
              <h1 className="text-xl font-bold text-[#0B2545] capitalize">
                {activeTab}
              </h1>

              <p className="text-xs text-slate-400">
                Standard Checking & Virtual Wallet • Account #{userProfile.accountNumber}
              </p>
            </div>

            <div className="flex items-center space-x-1.5 self-end sm:self-auto bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full text-xs text-slate-600 shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span className="font-semibold text-slate-700">
                256-Bit SSL Encrypted
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-[#028090] font-medium">
                UnityShield™
              </span>
            </div>
          </div>

          {/* ================= DASHBOARD ================= */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

                {/* Bank Card */}
                <div
                  onClick={() => setSelectedCardDetails('bank')}
                  className="h-56 rounded-2xl p-6 text-white bg-gradient-to-tr from-[#022B42] via-[#055174] to-[#0A7398] relative overflow-hidden flex flex-col justify-between shadow-lg select-none cursor-pointer hover:shadow-xl hover:scale-[1.01] transition-all group"
                >
                  <div className="flex items-center justify-between z-10">
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 bg-[#FFBF00] flex items-center justify-center font-bold text-[#022B42] text-[10px] rounded-xs">
                        B
                      </div>

                      <span className="font-extrabold tracking-wider text-sm text-white">
                        BRAC BANK
                      </span>
                    </div>

                    <div
                      className="flex items-center space-x-1.5 bg-black/20 px-2.5 py-1 rounded-lg backdrop-blur-xs border border-white/10"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="text-xs font-bold text-cyan-200">
                        {showBalance
                          ? `BDT ${bankBalance.toLocaleString('en-IN')}`
                          : 'BDT ••••••'}
                      </span>

                      <button
                        type="button"
                        onClick={() => setShowBalance(!showBalance)}
                        className="text-cyan-200/80 hover:text-white transition cursor-pointer"
                      >
                        {showBalance ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 z-10 my-1">
                    <div className="w-10 h-7 rounded-md bg-gradient-to-br from-[#E2B755] via-[#F8DE7E] to-[#C59B27] p-0.5 shadow-sm border border-[#A67C1E]/40 flex flex-col justify-between">
                      <div className="w-full h-[1px] bg-[#936C18]/40 mt-1.5"></div>
                      <div className="w-full h-[1px] bg-[#936C18]/40 mb-1.5"></div>
                    </div>

                    <Wifi className="w-5 h-5 text-white/80 rotate-90" />
                  </div>

                  <div className="z-10 space-y-1">
                    <div className="font-mono text-base tracking-[0.22em] text-white font-semibold">
                      0000 0000 0000 {userProfile.accountNumber}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="space-y-0.5">
                        <span className="text-[8px] font-mono text-cyan-200 block">
                          4587
                        </span>

                        <div className="flex items-center space-x-3 text-[9px] font-mono text-cyan-100">
                          <span>VALID FROM 02/25</span>
                          <span>VALID THRU 02/30</span>
                        </div>

                        <span className="text-[11px] font-mono uppercase tracking-wider text-white block pt-0.5">
                          {userProfile.name}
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

                {/* Digital Wallet Card */}
                <div
                  onClick={() => setSelectedCardDetails('wallet')}
                  className="h-56 rounded-2xl p-6 bg-white border border-slate-200 shadow-xs flex flex-col justify-between cursor-pointer hover:shadow-md hover:border-[#028090]/50 hover:scale-[1.01] transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Wallet className="w-4 h-4 text-[#028090]" />
                      <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                        Digital Wallet
                      </span>
                    </div>

                    <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full font-bold">
                      Active
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-400 block font-medium">
                      Digital Wallet Balance
                    </span>

                    <div className="text-3xl font-black text-[#0B2545] mt-1">
                      BDT {walletBalance.toLocaleString('en-IN')}
                    </div>

                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-slate-400 font-mono">
                        ID: {userProfile.walletNumber}
                      </p>

                      <span className="text-[10px] text-[#028090] font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                        View Specs ↗
                      </span>
                    </div>
                  </div>

                  <div
                    className="flex items-center space-x-3 pt-3 border-t border-slate-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => setActiveModal('add')}
                      className="flex-1 bg-[#028090]/10 hover:bg-[#028090]/20 text-[#028090] text-xs font-bold py-2 rounded-xl transition cursor-pointer text-center"
                    >
                      + Top Up
                    </button>

                    <button
                      onClick={() => setActiveModal('cashout')}
                      className="flex-1 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold py-2 rounded-xl transition cursor-pointer text-center"
                    >
                      Cash Out
                    </button>
                  </div>
                </div>
              </div>

              <QuickActions
                onOpenModal={(modalId) => setActiveModal(modalId)}
              />

              <Beneficiaries
                beneficiaries={BENEFICIARY_ACCOUNTS}
                onSelectBeneficiary={handleSelectBeneficiary}
              />
            </div>
          )}

          {/* ================= TRANSACTIONS ================= */}
          {activeTab === 'transaction' && (
            <div className="space-y-6">
              <QuickActions
                onOpenModal={(modalId) => setActiveModal(modalId)}
              />

              <TransactionTable
                transactions={transactions}
                onDeleteTransaction={handleDeleteTransaction}
              />
            </div>
          )}

          {/* ================= DEPOSITS ================= */}
          {activeTab === 'deposit' && (
            <div className="space-y-6">

              <div className="bg-gradient-to-r from-[#0B2545] to-[#028090] rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                <div>
                  <div className="flex items-center space-x-2 text-cyan-200 mb-1">
                    <Award className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Unity Wealth & Term Deposits
                    </span>
                  </div>

                  <h2 className="text-2xl font-black">
                    Total Unclaimed Profit: BDT{' '}
                    {depositPlans
                      .reduce((acc, p) => acc + (p.accruedProfit || 0), 0)
                      .toLocaleString('en-IN')}
                  </h2>

                  <p className="text-xs text-cyan-100 mt-1">
                    Percentage interest calculated on principal. Fund from Bank Account or Virtual Wallet.
                  </p>
                </div>

                <button
                  onClick={() => setNewDepositModal(true)}
                  className="bg-white text-[#0B2545] hover:bg-cyan-50 font-bold px-4 py-2.5 rounded-xl text-xs transition cursor-pointer self-start sm:self-auto shrink-0 shadow-xs"
                >
                  + Open New Deposit
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {depositPlans.map((plan) => {
                  const currentBalance =
                    plan.principal || plan.totalDeposited || 0;

                  const isDPS =
                    plan.type === 'DPS' ||
                    plan.title.toLowerCase().includes('dps');

                  return (
                    <div
                      key={plan.id}
                      className="border border-slate-200/80 rounded-2xl p-5 bg-white shadow-2xs hover:border-[#028090] transition flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-bold text-sm text-[#0B2545]">
                              {plan.title}
                            </h3>

                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Profit Rate:{' '}
                              <span className="font-bold text-emerald-600">
                                {plan.rate}% p.a.
                              </span>
                            </p>
                          </div>

                          <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold">
                            Active
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-100 my-2 text-xs">
                          <div>
                            <span className="text-slate-400 text-[10.5px]">
                              Deposited Balance
                            </span>

                            <p className="font-bold text-slate-800">
                              BDT {currentBalance.toLocaleString('en-IN')}
                            </p>

                            <span className="text-[9.5px] text-slate-400">
                              Tenure: {plan.tenureMonths} Mo
                            </span>
                          </div>

                          <div>
                            <span className="text-slate-400 text-[10.5px]">
                              Calculated Profit ({plan.rate}%)
                            </span>

                            <p className="font-bold text-[#028090]">
                              + BDT {(plan.accruedProfit || 0).toLocaleString('en-IN')}
                            </p>

                            <span className="text-[9.5px] text-slate-400">
                              Formula: (P × R% × T)/12
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        {isDPS ? (
                          <button
                            type="button"
                            onClick={() => {
                              setCustomInstallmentAmount('1000');
                              setDepositInstallmentModal(plan);
                            }}
                            className="text-xs bg-[#028090]/10 hover:bg-[#028090]/20 text-[#028090] px-3 py-1.5 rounded-lg font-bold transition cursor-pointer"
                          >
                            + Deposit Installment
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-400">
                            Term Deposit
                          </span>
                        )}

                        <button
                          onClick={() => handleClaimProfit(plan)}
                          className="text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-3 py-1.5 rounded-lg transition cursor-pointer"
                        >
                          Claim Profit to Bank
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= SETTINGS ================= */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl mx-auto w-full space-y-5">

              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
                <h2 className="font-bold text-sm text-[#0B2545] flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-[#028090]" />
                  <span>Security & Transaction Limits</span>
                </h2>

                <div className="space-y-4 text-xs">

                  {/* Daily Limit */}
                  <div className="p-3.5 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-100">
                    <div>
                      <p className="font-bold text-slate-800">
                        Daily Transfer Ceiling
                      </p>

                      <p className="text-slate-400 text-[11px]">
                        Maximum outward transfer allowed per 24 hours
                      </p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-slate-700">
                        BDT {dailyLimit.toLocaleString('en-IN')}
                      </span>

                      <button
                        onClick={() => {
                          const val = prompt(
                            'Set new daily transfer limit (BDT):',
                            dailyLimit
                          );

                          if (val && !isNaN(val) && Number(val) > 0) {
                            setDailyLimit(Number(val));
                          }
                        }}
                        className="text-[#028090] font-bold hover:underline cursor-pointer ml-2"
                      >
                        Change
                      </button>
                    </div>
                  </div>

                  {/* 2FA */}
                  <div className="p-3.5 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-100">
                    <div>
                      <p className="font-bold text-slate-800">
                        Two-Factor Authentication (2FA)
                      </p>

                      <p className="text-slate-400 text-[11px]">
                        Require OTP verification on high-value transfers
                      </p>
                    </div>

                    <button
                      onClick={() => setTwoFactorAuth(!twoFactorAuth)}
                      className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                        twoFactorAuth ? 'bg-[#028090]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                          twoFactorAuth ? 'left-6' : 'left-1'
                        }`}
                      />
                    </button>
                  </div>

                  {/* SMS Alerts */}
                  <div className="p-3.5 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-100">
                    <div>
                      <p className="font-bold text-slate-800">
                        Real-Time SMS & Push Alerts
                      </p>

                      <p className="text-slate-400 text-[11px]">
                        Receive notification immediately upon debit or credit
                      </p>
                    </div>

                    <button
                      onClick={() => setSmsAlerts(!smsAlerts)}
                      className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                        smsAlerts ? 'bg-[#028090]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                          smsAlerts ? 'left-6' : 'left-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Change PIN */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
                <h3 className="font-bold text-sm text-[#0B2545] flex items-center space-x-2 mb-3">
                  <Key className="w-4 h-4 text-[#028090]" />
                  <span>Update Transaction Security PIN</span>
                </h3>

                <form
                  onSubmit={handleChangePin}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"
                >
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">
                      Old PIN
                    </label>

                    <input
                      type="password"
                      maxLength={4}
                      required
                      placeholder="••••"
                      value={pinChangeForm.oldPin}
                      onChange={(e) =>
                        setPinChangeForm({
                          ...pinChangeForm,
                          oldPin: e.target.value,
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-center font-mono focus:outline-[#028090]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-600 block mb-1">
                      New 4-Digit PIN
                    </label>

                    <input
                      type="password"
                      maxLength={4}
                      required
                      placeholder="••••"
                      value={pinChangeForm.newPin}
                      onChange={(e) =>
                        setPinChangeForm({
                          ...pinChangeForm,
                          newPin: e.target.value,
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-center font-mono focus:outline-[#028090]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-600 block mb-1">
                      Confirm PIN
                    </label>

                    <input
                      type="password"
                      maxLength={4}
                      required
                      placeholder="••••"
                      value={pinChangeForm.confirmPin}
                      onChange={(e) =>
                        setPinChangeForm({
                          ...pinChangeForm,
                          confirmPin: e.target.value,
                        })
                      }
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-center font-mono focus:outline-[#028090]"
                    />
                  </div>

                  <div className="sm:col-span-3 pt-1">
                    <button
                      type="submit"
                      className="w-full py-2 bg-[#028090] hover:bg-[#0077B6] text-white font-bold rounded-xl transition cursor-pointer"
                    >
                      Save New Security PIN
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>

        {/* ================= SCHEDULE PANEL ================= */}
        <SchedulePanel
          reminders={reminders}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          onOpenReminderModal={() => setActiveModal('reminder')}
          onPayScheduledBill={handlePayScheduledBill}
        />
      </div>

      
      <Modals
        activeModal={activeModal}
        setActiveModal={setActiveModal}
        profileModalOpen={profileModalOpen}
        setProfileModalOpen={setProfileModalOpen}
        userProfile={userProfile}
        setUserProfile={setUserProfile}
        userInitials={userInitials}
        formInput={formInput}
        setFormInput={setFormInput}
        bankBalance={bankBalance}
        walletBalance={walletBalance}
        selectedDate={selectedDate}
        onExecuteTransaction={handleExecuteTransaction}
        onAddReminder={handleAddReminder}
        onSaveProfile={handleSaveProfile}
      />

    </div>
    );
};

export default Home;