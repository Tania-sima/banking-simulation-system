
import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router';

import { useBank } from '../context/BankContext/BankContextProvider';
import DashboardModals from '../modals/DashboardModals';
import Navbar from '../components/Navbar';
import Sidebar from './Sidebar';
import SchedulePanel from '../dashboard/SchedulePanel';
import Modals from '../modals/Modals';

import {
  showSuccess,
  showWarning,
} from '../Utilities/sweetAlert';

const MainLayout = () => {
  const bank = useBank();
  const navigate = useNavigate();

  // Editing reminder state
  const [editingReminder, setEditingReminder] = useState(null);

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
    notificationSound,
    setNotificationSound,
    unlockNotificationSound,

    clearNotifications,
    markAllNotificationsRead,

    formInput,
    setFormInput,

    bankBalance,
    walletBalance,

    handleSelectBeneficiary,
    handlePayScheduledBill,
    handleExecuteTransaction,
    handleAddReminder,
    handleSaveProfile,

    // Financial Reminder functions
    updateReminder,
    deleteReminder,
    reminderLoading,
    reminderError,

    newDepositModal,
    setNewDepositModal,
    depositInput,
    setDepositInput,
    handleCreateDeposit,

    handleAddBeneficiary,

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

  // Add beneficiary
  const handleBeneficiaryAdded = async (beneficiaryData) => {
    const result = await handleAddBeneficiary(beneficiaryData);

    if (result.success) {
      showSuccess(
        'Beneficiary Added!',
        'Your beneficiary has been saved successfully.'
      );
    } else {
      showWarning(
        'Failed',
        result.message || 'Could not add beneficiary.'
      );
    }

    return result;
  };

  // Open Edit Reminder
  const handleOpenEditReminder = (reminder) => {
    if (!reminder?.id) return;

    setEditingReminder(reminder);

    setFormInput((prev) => ({
      ...prev,
      reminderTitle: reminder.title || '',
      reminderAmount: String(reminder.amount ?? ''),
      reminderType: reminder.type || 'bill_payment',
      reminderTime: reminder.time || '09:00',
      reminderDate: reminder.date || reminder.dateKey || '',
    }));

    setActiveModal('reminder');
  };

  // Update Reminder
  const handleUpdateReminder = async (e, reminder) => {
    e?.preventDefault();

    if (!reminder?.id) return false;

    const title = formInput.reminderTitle?.trim();
    const amount = Number(formInput.reminderAmount);
    const type = formInput.reminderType || 'bill_payment';
    const time = formInput.reminderTime || '09:00';
    const date =
      formInput.reminderDate ||
      reminder.date ||
      reminder.dateKey;

    if (!title || !formInput.reminderAmount) {
      showWarning(
        'Missing Information',
        'Please enter reminder title and amount.'
      );
      return false;
    }

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !/^\d+(\.\d{1,2})?$/.test(String(formInput.reminderAmount))
    ) {
      showWarning(
        'Invalid Amount',
        'Please enter a valid amount with up to 2 decimal places.'
      );
      return false;
    }

    if (
      !date ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)
    ) {
      showWarning(
        'Invalid Date or Time',
        'Please enter a valid reminder date and time.'
      );
      return false;
    }

    const success = await updateReminder(reminder.id, {
      title,
      description: reminder.description || '',
      type,
      amount,
      date,
      time,
    });

    if (success) {
      setEditingReminder(null);
      setActiveModal(null);

      setFormInput((prev) => ({
        ...prev,
        reminderTitle: '',
        reminderAmount: '',
        reminderType: 'bill_payment',
        reminderTime: '09:00',
        reminderDate: '',
      }));
    }

    return success;
  };

  // Open Add Reminder
  const handleOpenAddReminder = () => {
    setEditingReminder(null);

    setFormInput((prev) => ({
      ...prev,
      reminderTitle: '',
      reminderAmount: '',
      reminderType: 'bill_payment',
      reminderTime: '09:00',
      reminderDate: '',
    }));

    setActiveModal('reminder');
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased">

      <Navbar
        onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
        onOpenBillModal={() => setActiveModal('bill')}
        notifications={notifications}
        unreadCount={unreadCount}
        notificationSound={notificationSound}
        setNotificationSound={setNotificationSound}
        unlockNotificationSound={unlockNotificationSound}
        notificationOpen={notificationOpen}
        setNotificationOpen={setNotificationOpen}
        onClearNotifications={clearNotifications}
        onMarkAllNotificationsRead={markAllNotificationsRead}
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

        {/* Main Dashboard Content */}
        <main className="flex-1 min-w-0 p-4 lg:p-7 flex flex-col bg-[#F5F8FC] overflow-hidden">
          <Outlet />
        </main>

        {/* Financial Reminder Sidebar */}
        <SchedulePanel
          reminders={reminders}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          onOpenReminderModal={handleOpenAddReminder}
          onEditReminder={handleOpenEditReminder}
          onPayScheduledBill={handlePayScheduledBill}
          onDeleteReminder={deleteReminder}
          reminderLoading={reminderLoading}
          reminderError={reminderError}
        />

      </div>

      {/* Dashboard Modals */}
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

      {/* General Modals */}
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
        onUpdateReminder={handleUpdateReminder}
        editingReminder={editingReminder}
        onSaveProfile={handleSaveProfile}
        depositInput={depositInput}
        setDepositInput={setDepositInput}
        onCreateDeposit={handleCreateDeposit}
        onAddBeneficiary={handleBeneficiaryAdded}
      />

    </div>
  );
};

export default MainLayout;
