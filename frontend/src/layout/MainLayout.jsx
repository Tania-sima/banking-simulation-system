
import React from 'react';
import { Outlet, useNavigate } from 'react-router';
import { useBank } from '../context/BankContext/BankContextProvider';
import DashboardModals from '../modals/DashboardModals';
import Navbar from '../components/Navbar';
import Sidebar from './Sidebar';
import SchedulePanel from '../dashboard/SchedulePanel';
import Modals from '../modals/Modals';

const MainLayout = () => {
  const bank = useBank();
  const navigate = useNavigate();

  const {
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
    userProfile,
    setUserProfile,
    userInitials,
    transactions,
    reminders,
    notifications,
    unreadCount,
    formInput,
    setFormInput,
    bankBalance,
    walletBalance,
    handleSelectBeneficiary,
    handlePayScheduledBill,
    handleExecuteTransaction,
    handleAddReminder,
    handleSaveProfile,
    newDepositModal,
    setNewDepositModal,
    depositInput,
    setDepositInput,
    handleCreateDeposit,

    depositInstallmentModal,
    setDepositInstallmentModal,
    installmentSource,
    setInstallmentSource,
    customInstallmentAmount,
    setCustomInstallmentAmount,
    handlePayInstallment,

    selectedCardDetails,
    setSelectedCardDetails,
    dailyLimit,
    twoFactorAuth,
  } = bank;

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased">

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
        beneficiaries={bank.BENEFICIARY_ACCOUNTS}
        transactions={transactions}
        onSelectBeneficiary={handleSelectBeneficiary}
      />

      <div className="flex-1 flex flex-col md:flex-row w-full">

        <Sidebar
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />

{/* Outlet  */}
        <main className="flex-1 p-4 lg:p-7 flex flex-col bg-white overflow-hidden">
          <Outlet />
        </main>

        <SchedulePanel
          reminders={reminders}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          onOpenReminderModal={() => setActiveModal('reminder')}
          onPayScheduledBill={handlePayScheduledBill}
        />

      </div>
      <DashboardModals
  newDepositModal={newDepositModal}
  setNewDepositModal={setNewDepositModal}
  depositInput={depositInput}
  setDepositInput={setDepositInput}
  handleCreateDeposit={handleCreateDeposit}
  bankBalance={bankBalance}
  walletBalance={walletBalance}

  depositInstallmentModal={depositInstallmentModal}
  setDepositInstallmentModal={setDepositInstallmentModal}
  installmentSource={installmentSource}
  setInstallmentSource={setInstallmentSource}
  customInstallmentAmount={customInstallmentAmount}
  setCustomInstallmentAmount={setCustomInstallmentAmount}
  handlePayInstallment={handlePayInstallment}

  selectedCardDetails={selectedCardDetails}
  setSelectedCardDetails={setSelectedCardDetails}
  userProfile={userProfile}
  dailyLimit={dailyLimit}
  twoFactorAuth={twoFactorAuth}
  setActiveModal={setActiveModal}
/>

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
        depositInput={depositInput}
        setDepositInput={setDepositInput}
        onCreateDeposit={handleCreateDeposit}
      />

    </div>
  );
};

export default MainLayout;
