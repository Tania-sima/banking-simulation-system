import React, { useRef, useState } from 'react';
import { X, Building2, Wallet } from 'lucide-react';
import formatCurrency from '../Utilities/formatCurrency';

export default function Modals(

  
  { 
  activeModal, 
  setActiveModal, 
  profileModalOpen, 
  setProfileModalOpen, 
  userProfile, 
  setUserProfile, 
  userInitials, 
  formInput, 
  setFormInput, 
  bankBalance, 
  walletBalance, 
  selectedDate = new Date(),
  onExecuteTransaction, 
  onAddReminder,
  editingReminder = null,
  onUpdateReminder,
  onSaveProfile,
  depositInput,
  setDepositInput,
  onCreateDeposit,
  onAddBeneficiary,

  
}) {

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingReminder, setIsSavingReminder] = useState(false);

const [beneficiaryInput, setBeneficiaryInput] = useState({
  name: '',
  accountNo: '',
  channel: 'Wallet',
  provider: 'bKash',
});

const [isSavingBeneficiary, setIsSavingBeneficiary] = useState(false);

const submitLockRef = useRef(false);
  

  const handleTransactionSubmit = async (e) => {
    e.preventDefault();

    // Prevent duplicate submissions
    if (submitLockRef.current) return;

    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      await onExecuteTransaction(e);
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleReminderSubmit = async (e) => {
    e.preventDefault();

    if (submitLockRef.current) return;

    submitLockRef.current = true;
    setIsSavingReminder(true);

    try {
      if (editingReminder) {
        await onUpdateReminder?.(e, editingReminder);
      } else {
        await onAddReminder(e);
      }
    } finally {
      submitLockRef.current = false;
      setIsSavingReminder(false);
    }
  };

  const handleBeneficiarySubmit = async (e) => {
  e.preventDefault();

  if (submitLockRef.current) return;

  submitLockRef.current = true;
  setIsSavingBeneficiary(true);

  try {
    const result = await onAddBeneficiary(beneficiaryInput);

    if (result?.success) {
      setBeneficiaryInput({
        name: '',
        accountNo: '',
        channel: 'Wallet',
        provider: 'bKash',
      });

      setActiveModal(null);
    }
  } finally {
    submitLockRef.current = false;
    setIsSavingBeneficiary(false);
  }
};

  return (
    <>
      {/* USER PROFILE MODAL */}
      {profileModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-base text-[#0B2545]">User Identity & Avatar</h3>
              <X className="w-5 h-5 text-slate-400 hover:text-slate-600 cursor-pointer" onClick={() => setProfileModalOpen(false)} />
            </div>

            <div className="flex flex-col items-center mb-5">
              <div className="w-16 h-16 rounded-full bg-linear-to-tr from-[#0B2545] to-[#028090] text-white flex items-center justify-center text-lg font-bold shadow-md overflow-hidden mb-2">
                {userProfile.avatarUrl ? (
                  <img src={userProfile.avatarUrl} alt={userProfile.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{userInitials}</span>
                )}
              </div>
              <p className="text-xs font-bold text-slate-800">{userProfile.name}</p>
              <p className="text-[11px] text-slate-400">Account #{userProfile.accountNumber}</p>
            </div>

            <form onSubmit={onSaveProfile} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-600">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={userProfile.name} 
                  onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })} 
                  className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2 focus:outline-[#028090]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-600">Account Number</label>
                <input 
                  type="text" 
                  required
                  value={userProfile.accountNumber} 
                  onChange={(e) => setUserProfile({ ...userProfile, accountNumber: e.target.value })} 
                  className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2 focus:outline-[#028090]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-600">Custom Avatar Image URL (Optional)</label>
                <input 
                  type="url" 
                  placeholder="https://example.com/avatar.jpg"
                  value={userProfile.avatarUrl} 
                  onChange={(e) => setUserProfile({ ...userProfile, avatarUrl: e.target.value })} 
                  className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2 focus:outline-[#028090]"
                />
              </div>

              <button 
                type="submit" 
                className="w-full mt-2 bg-[#028090] text-white py-2.5 rounded-xl font-semibold hover:bg-[#0077B6] transition cursor-pointer"
              >
                Save Identity
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TRANSACTION & BILL MODALS */}
      {activeModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 my-8">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-base text-[#0B2545]">
                {activeModal === 'send' && 'Send Money (Transfer)'}
                {activeModal === 'add' && 'Add Money'}
                {activeModal === 'cashout' && 'Cash Out'}
                {activeModal === 'recharge' && 'Mobile Recharge'}
                {activeModal === 'bill' && 'Official Utility Bill Pay'}
                {activeModal === 'reminder' && (editingReminder ? 'Edit Payment Reminder' : 'Create Payment Reminder')}
                {activeModal === 'deposit' && 'Create Deposit Request'}
                {activeModal === 'beneficiary' && 'Add New Beneficiary'}
              </h3>
              <X className="w-5 h-5 text-slate-400 hover:text-slate-600 cursor-pointer" onClick={() => setActiveModal(null)} />
            </div>


    {/* DEPOSIT REQUEST FORM */}
    {activeModal === 'deposit' && (
    <form onSubmit={onCreateDeposit} className="space-y-4">

        <div>
            <label className="text-xs font-bold text-slate-600">
                Deposit Plan
            </label>
            <select
                value={depositInput.planType}
                onChange={(e) =>
                    setDepositInput({
                        ...depositInput,
                        planType: e.target.value
                    })
                }
                className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-white"
            >
                <option value="FDR">FDR - Fixed Deposit Receipt</option>
                <option value="DPS">DPS - Deposit Pension Scheme</option>
            </select>
        </div>

        <div>
            <label className="text-xs font-bold text-slate-600">
                Amount (BDT)
            </label>
            <input
                type="number"
                min="1"
                required
                placeholder="Enter deposit amount"
                value={depositInput.amount}
                onChange={(e) =>
                    setDepositInput({
                        ...depositInput,
                        amount: e.target.value
                    })
                }
                className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2.5 text-xs"
            />
        </div>

        <div>
            <label className="text-xs font-bold text-slate-600">
                Duration
            </label>
            <select
                value={depositInput.months}
                onChange={(e) =>
                    setDepositInput({
                        ...depositInput,
                        months: e.target.value
                    })
                }
                className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-white"
            >
                <option value="3">3 Months</option>
                <option value="6">6 Months</option>
                <option value="12">12 Months</option>
                <option value="24">24 Months</option>
                <option value="36">36 Months</option>
                <option value="60">60 Months</option>
            </select>
        </div>

        <div>
            <label className="text-xs font-bold text-slate-600">
                Debit Source
            </label>
            <select
                value={depositInput.debitSource}
                onChange={(e) =>
                    setDepositInput({
                        ...depositInput,
                        debitSource: e.target.value
                    })
                }
                className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-white"
            >
                <option value="Bank Account">Bank Account</option>
                <option value="Wallet">Wallet</option>
            </select>
        </div>

        <div className="rounded-xl bg-teal-50 border border-teal-100 p-3 text-xs text-[#0B2545]">
            Your deposit amount will only be deducted after admin approval.
        </div>

        <div className="flex gap-2 pt-2">
            <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-xs font-semibold"
            >
                Cancel
            </button>

            <button
                type="submit"
                className="flex-1 bg-[#028090] text-white py-2.5 rounded-xl text-xs font-semibold"
            >
                Submit Request
            </button>
        </div>
    </form>
)}

{/* ADD BENEFICIARY FORM */}
{activeModal === 'beneficiary' && (
  <form onSubmit={handleBeneficiarySubmit} className="space-y-4">

    <div>
      <label className="text-xs font-bold text-slate-600">
        Beneficiary Name
      </label>
      <input
        type="text"
        required
        placeholder="Enter full name"
        value={beneficiaryInput.name}
        onChange={(e) =>
          setBeneficiaryInput({
            ...beneficiaryInput,
            name: e.target.value,
          })
        }
        className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2.5 text-xs"
      />
    </div>

    <div>
      <label className="text-xs font-bold text-slate-600">
        Account / Wallet Number
      </label>
      <input
        type="text"
        required
        placeholder="Enter account or wallet number"
        value={beneficiaryInput.accountNo}
        onChange={(e) =>
          setBeneficiaryInput({
            ...beneficiaryInput,
            accountNo: e.target.value,
          })
        }
        className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2.5 text-xs"
      />
    </div>

    <div>
      <label className="text-xs font-bold text-slate-600">
        Transfer Type
      </label>
      <select
        value={beneficiaryInput.channel}
        onChange={(e) =>
          setBeneficiaryInput({
            ...beneficiaryInput,
            channel: e.target.value,
            provider: e.target.value === 'Wallet' ? 'bKash' : 'Unity Pay',
          })
        }
        className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-white"
      >
        <option value="Wallet">Mobile Wallet</option>
        <option value="Bank">Bank Account</option>
      </select>
    </div>

    <div>
      <label className="text-xs font-bold text-slate-600">
        Provider
      </label>
      <select
        value={beneficiaryInput.provider}
        onChange={(e) =>
          setBeneficiaryInput({
            ...beneficiaryInput,
            provider: e.target.value,
          })
        }
        className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-white"
      >
        {beneficiaryInput.channel === 'Wallet' ? (
          <>
            <option value="Unity Pay">Unity Pay</option>          
            <option value="bKash">bKash</option>
            <option value="Nagad">Nagad</option>
            <option value="Rocket">Rocket</option>
          </>
        ) : (
          <>
            <option value="Unity Pay">Unity Pay</option>
            <option value="BRAC Bank">BRAC Bank</option>
            <option value="City Bank">City Bank</option>
            <option value="Eastern Bank">Eastern Bank</option>
          </>
        )}
      </select>
    </div>

    <div className="flex gap-2 pt-2">
      <button
        type="button"
        onClick={() => setActiveModal(null)}
        className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-xs font-semibold"
      >
        Cancel
      </button>

      <button
        type="submit"
        disabled={isSavingBeneficiary}
        className="flex-1 bg-[#028090] text-white py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60"
      >
        {isSavingBeneficiary ? 'Saving...' : 'Save Beneficiary'}
      </button>
    </div>
  </form>
)}

            {/* ADD REMINDER FORM */}
       {activeModal !== 'deposit' &&
 activeModal !== 'beneficiary' &&
 (activeModal === 'reminder' ? (
  <form onSubmit={handleReminderSubmit} className="space-y-4">
    {/* Target Date */}
    <div className="bg-[#028090]/10 border border-[#028090]/20 rounded-xl px-3 py-2 text-xs text-[#0B2545] flex items-center justify-between">
      <span className="font-semibold">Target Date:</span>
      <span className="font-bold text-[#028090]">
        {new Date(editingReminder?.date || selectedDate).toLocaleDateString('en-US', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })}
      </span>
    </div>

    {/* Reminder Title */}
    <div>
      <label className="text-xs font-bold text-slate-600">Reminder Title</label>
      <input
        type="text"
        required
        maxLength={100}
        placeholder="e.g. Electricity Bill, Loan Installment"
        value={formInput.reminderTitle || ''}
        onChange={(e) =>
          setFormInput((prev) => ({ ...prev, reminderTitle: e.target.value }))
        }
        className="w-full mt-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-[#028090]"
      />
    </div>

    {/* Reminder Type */}
    <div>
      <label className="text-xs font-bold text-slate-600">Reminder Type</label>
      <select
        required
        value={formInput.reminderType || 'bill_payment'}
        onChange={(e) =>
          setFormInput((prev) => ({ ...prev, reminderType: e.target.value }))
        }
        className="w-full mt-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-[#028090] bg-white"
      >
        <option value="bill_payment">Bill Payment</option>
        <option value="loan_installment">Loan Installment</option>
        <option value="savings_deposit">Savings Deposit</option>
        <option value="fund_transfer">Fund Transfer</option>
      </select>
    </div>

    {/* Amount */}
    <div>
      <label className="text-xs font-bold text-slate-600">Amount (BDT)</label>
      <input
        type="number"
        required
        min="0.01"
        step="0.01"
        placeholder="e.g. 1500"
        value={formInput.reminderAmount || ''}
        onChange={(e) =>
          setFormInput((prev) => ({ ...prev, reminderAmount: e.target.value }))
        }
        className="w-full mt-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-[#028090]"
      />
    </div>

    {/* Reminder Time */}
    <div>
      <label className="text-xs font-bold text-slate-600">Reminder Time</label>
      <input
        type="time"
        required
        value={formInput.reminderTime || '09:00'}
        onChange={(e) =>
          setFormInput((prev) => ({ ...prev, reminderTime: e.target.value }))
        }
        className="w-full mt-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-[#028090] bg-white"
      />
    </div>

    {/* Actions */}
    <div className="flex space-x-2 pt-2">
      <button
        type="button"
        onClick={() => setActiveModal(null)}
        disabled={isSavingReminder}
        className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={isSavingReminder}
        className="flex-1 bg-[#028090] text-white py-2.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60"
      >
        {isSavingReminder ? 'Saving...' : editingReminder ? 'Update Reminder' : 'Save Reminder'}
      </button>
    </div>
  </form>
) : (
              <form onSubmit={handleTransactionSubmit} autoComplete='off' className="space-y-4">
                {/* 1. SEND MONEY: 4 Channels */}
                {activeModal === 'send' && (
                  <div>
                    <label className="text-xs font-bold text-slate-600 mb-2 block">Choose Transfer Channel</label>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {[
                        { id: 'bank_to_bank', label: 'Bank → Bank', icon: Building2 },
                        { id: 'bank_to_wallet', label: 'Bank → Wallet', icon: Wallet },
                        { id: 'wallet_to_bank', label: 'Wallet → Bank', icon: Building2 },
                        { id: 'wallet_to_wallet', label: 'Wallet → Wallet', icon: Wallet },
                      ].map(item => {
                        const Icon = item.icon;
                        const isSelected = formInput.sendChannel === item.id;
                        return (
                          <button
                            type="button"
                            key={item.id}
                            onClick={() => setFormInput({ ...formInput, sendChannel: item.id })}
                            className={`flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl border text-xs font-medium transition cursor-pointer ${
                              isSelected 
                                ? 'bg-[#028090]/10 border-[#028090] text-[#028090] font-bold shadow-xs' 
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. ADD MONEY: 2 Channels */}
                {activeModal === 'add' && (
                  <div>
                    <label className="text-xs font-bold text-slate-600 mb-2 block">Transfer Direction</label>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setFormInput({ ...formInput, addChannel: 'bank_to_wallet' })}
                        className={`flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl border font-medium transition cursor-pointer ${
                          formInput.addChannel === 'bank_to_wallet'
                            ? 'bg-[#028090]/10 border-[#028090] text-[#028090] font-bold shadow-xs'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Wallet className="w-3.5 h-3.5" />
                        <span>Bank → Wallet</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFormInput({ ...formInput, addChannel: 'wallet_to_bank' })}
                        className={`flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl border font-medium transition cursor-pointer ${
                          formInput.addChannel === 'wallet_to_bank'
                            ? 'bg-[#028090]/10 border-[#028090] text-[#028090] font-bold shadow-xs'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Building2 className="w-3.5 h-3.5" />
                        <span>Wallet → Bank</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* OFFICIAL BILL PAYMENT */}
                {activeModal === 'bill' ? (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-slate-600">Utility Provider</label>
                        <select 
                          value={formInput.utilityProvider} 
                          onChange={(e) => setFormInput({ ...formInput, utilityProvider: e.target.value })}
                          className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-[#028090] bg-white"
                        >
                          <option>DESCO Electricity</option>
                          <option>Dhaka WASA Water</option>
                          <option>Carnival Broadband</option>
                          <option>Titas Gas Transmission</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-600">Debit Source</label>
                        <select 
                          value={formInput.billSource} 
                          onChange={(e) => setFormInput({ ...formInput, billSource: e.target.value })}
                          className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-[#028090] bg-white"
                        >
                          <option value="Bank Account">Bank Account ({formatCurrency(bankBalance)})</option>
                          <option value="Virtual Wallet">Virtual Wallet ({formatCurrency(walletBalance)})</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-600">Customer Meter / Account ID</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="e.g. 10098471203" 
                        value={formInput.customerMeterId}
                        onChange={(e) => setFormInput({ ...formInput, customerMeterId: e.target.value })}
                        className="w-full mt-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-[#028090]" 
                      />
                    </div>
                  </>
                ) : (
                  activeModal !== 'add' && (
                    <div>
                      <label className="text-xs font-bold text-slate-600">
                        {activeModal === 'send' 
                          ? (formInput.sendChannel.endsWith('bank') ? 'Recipient Bank Account Number' : 'Recipient Wallet Number')
                          : (activeModal === 'recharge' ? 'Phone Number' : 'Agent Number')}
                      </label>
                      <input 
                        type="text" 
                        required 
                        placeholder={activeModal === 'send' && formInput.sendChannel.endsWith('bank') ? 'e.g. 20491823901' : 'e.g. 01711002233'}
                        value={formInput.recipient}
                        onChange={(e) => setFormInput({ ...formInput, recipient: e.target.value, recipientName: '' })}
                        className="w-full mt-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-[#028090]" 
                      />
                    </div>
                  )
                )}

                <div>
                  <label className="text-xs font-bold text-slate-600">Amount (BDT)</label>
                  <input 
                    type="number"
                    name='transferAmount'
                    autoComplete='off' 
                    required 
                    placeholder="Enter amount" 
                    value={formInput.amount}
                    onChange={(e) => setFormInput({ ...formInput, amount: e.target.value })}
                    className="w-full mt-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-[#028090] font-bold" 
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600">Security PIN</label>
                <input
                  type="password"
                  name="transactionPin"
                  id="transactionPin"
                  maxLength={4}
                  autoComplete="new-password"
                  required
                  placeholder="••••"
                  value={formInput.pin}
                  onChange={(e) =>
                    setFormInput({ ...formInput, pin: e.target.value.replace(/\D/g, '') })
                  }
                  className="w-full mt-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-[#028090] font-mono tracking-widest text-center text-base"
                />
                </div>

                <div className="flex space-x-2.5 pt-2">
                  <button type="button" onClick={() => setActiveModal(null)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer">
                    Cancel
                  </button>

                  <button type="submit" disabled={isSubmitting} className="flex-1 bg-[#028090] hover:bg-[#0077B6] text-white py-2.5 rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer">
                   {isSubmitting ? 'Processing...' : 'Confirm & Execute'}
                  </button>
                </div>
              </form>
                        ))}
          </div>
        </div>
      )}
    </>
  );
}