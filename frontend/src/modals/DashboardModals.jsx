
import React from 'react';
import { Wallet } from 'lucide-react';
import formatCurrency from '../Utilities/formatCurrency';
import { showWarning } from '../Utilities/sweetAlert';
import { useBank } from '../context/BankContext/BankContextProvider';


const DashboardModals = ({
  newDepositModal,
  setNewDepositModal,
  depositInput,
  setDepositInput,
  handleCreateDeposit,
  bankBalance,
  walletBalance,

  depositInstallmentModal,
  setDepositInstallmentModal,
  installmentSource,
  setInstallmentSource,
  customInstallmentAmount,
  setCustomInstallmentAmount,
  handlePayInstallment,

  selectedCardDetails,
  setSelectedCardDetails,
  userProfile,
  dailyLimit,
  
  twoFactorAuth,
  setActiveModal,
}) => {
  const {wallet} = useBank();
  const isWalletActive = wallet?.status === 'active';

  const getWalletStatusStyle = () => {
    switch (wallet?.status) {
      case 'active':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'blocked':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };
 
  const getWalletStatus = () => {
    if (!wallet?.status) return 'Unknown';

    return wallet.status.charAt(0).toUpperCase() + wallet.status.slice(1);
  };

  const handleWalletAction = (action) => {
    if (!isWalletActive) {
      showWarning(
        'Wallet Unavailable',
        'Your wallet is not active. Please contact support.'
      );
      return;
    }

    setSelectedCardDetails(null);
    setActiveModal(action);
  };

  const handleDepositSourceChange = (value) => {
    if (value === 'Virtual Wallet' && !isWalletActive) {
      showWarning(
        'Wallet Unavailable',
        'Your wallet is not active. Please select Bank Account.'
      );
      return;
    }

    setDepositInput({
      ...depositInput,
      debitSource: value,
    });
  };

  const handleInstallmentSourceChange = (value) => {
    if (value === 'Virtual Wallet' && !isWalletActive) {
      showWarning(
        'Wallet Unavailable',
        'Your wallet is not active. Please select Bank Account.'
      );
      return;
    }

    setInstallmentSource(value);
  };

  return (
    <>
      {/* New Deposit Modal */}
      {newDepositModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100">
            <h3 className="font-bold text-base text-[#0B2545] mb-4">
              Open New Term Deposit
            </h3>

            <form
              onSubmit={handleCreateDeposit}
              className="space-y-3.5 text-xs"
            >
              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  Debit Source
                </label>

                <select
                  value={depositInput.debitSource}
                  onChange={(e) => handleDepositSourceChange(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700 focus:outline-[#028090] bg-white"
                >
                  <option value="Bank Account">
                    Bank Account ({formatCurrency(bankBalance)})
                  </option>

                  <option
                    value="Virtual Wallet"
                    disabled={!isWalletActive}
                  >
                    Virtual Wallet ({formatCurrency(walletBalance)})
                    {!isWalletActive ? ' (Unavailable)' : ''}
                  </option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  Scheme Type
                </label>

                <select
                  value={depositInput.planType}
                  onChange={(e) =>
                    setDepositInput({
                      ...depositInput,
                      planType: e.target.value,
                    })
                  }
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700 focus:outline-[#028090] bg-white"
                >
                  <option value="FDR">
                    Fixed Term Deposit (FDR - 8.5% p.a.)
                  </option>

                  <option value="DPS">
                    Monthly DPS Scheme (7.2% p.a.)
                  </option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  Deposit Amount (BDT)
                </label>

                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  placeholder="e.g. 50000"
                  value={depositInput.amount}
                  onChange={(e) =>
                    setDepositInput({
                      ...depositInput,
                      amount: e.target.value,
                    })
                  }
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 font-bold focus:outline-[#028090]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  Tenure Period
                </label>

                <select
                  value={depositInput.months}
                  onChange={(e) =>
                    setDepositInput({
                      ...depositInput,
                      months: e.target.value,
                    })
                  }
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700 focus:outline-[#028090] bg-white"
                >
                  <option value="6">6 Months</option>
                  <option value="12">12 Months (1 Year)</option>
                  <option value="24">24 Months (2 Years)</option>
                  <option value="36">36 Months (3 Years)</option>
                </select>
              </div>

              {Number(depositInput.amount) > 0 && (
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600 space-y-1">
                  <div className="flex justify-between">
                    <span>Est. Annual Rate:</span>

                    <span className="font-bold text-emerald-600">
                      {depositInput.planType === 'FDR' ? '8.5%' : '7.2%'}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Est. Profit Yield:</span>

                    <span className="font-bold text-[#028090]">
                      + {formatCurrency(
                        Math.round(
                          Number(depositInput.amount) *
                          (depositInput.planType === 'FDR' ? 0.085 : 0.072) *
                          (parseInt(depositInput.months, 10) / 12)
                        )
                      )}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewDepositModal(false)}
                  className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 bg-[#028090] text-white py-2.5 rounded-xl font-bold cursor-pointer"
                >
                  Confirm & Invest
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DPS Installment Modal */}
      {depositInstallmentModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100">
            <h3 className="font-bold text-base text-[#0B2545] mb-2">
              Deposit Monthly Installment
            </h3>

            <p className="text-xs text-slate-500 mb-4">
              {depositInstallmentModal.title}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();

                if (
                  installmentSource === 'Virtual Wallet' &&
                  !isWalletActive
                ) {
                  showWarning(
                    'Wallet Unavailable',
                    'Your wallet is not active. Please select Bank Account.'
                  );
                  return;
                }

                if (Number(customInstallmentAmount) <= 0) {
                  showWarning(
                    'Invalid Amount',
                    'Please enter a valid installment amount.'
                  );
                  return;
                }

                handlePayInstallment(depositInstallmentModal);
              }}
              className="space-y-3.5 text-xs"
            >
              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  Debit Source
                </label>

                <select
                  value={installmentSource}
                  onChange={(e) =>
                    handleInstallmentSourceChange(e.target.value)
                  }
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700 focus:outline-[#028090] bg-white"
                >
                  <option value="Bank Account">
                    Bank Account ({formatCurrency(bankBalance)})
                  </option>

                  <option
                    value="Virtual Wallet"
                    disabled={!isWalletActive}
                  >
                    Virtual Wallet ({formatCurrency(walletBalance)})
                    {!isWalletActive ? ' (Unavailable)' : ''}
                  </option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  Deposit Amount (BDT)
                </label>

                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  placeholder="e.g. 1000"
                  value={customInstallmentAmount}
                  onChange={(e) =>
                    setCustomInstallmentAmount(e.target.value)
                  }
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 font-bold focus:outline-[#028090]"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDepositInstallmentModal(null)}
                  className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 bg-[#028090] text-white py-2.5 rounded-xl font-bold cursor-pointer"
                >
                  Deposit Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Card Details Modal */}
      {selectedCardDetails && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">

            {/* Bank Account Details */}
            {selectedCardDetails === 'bank' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#022B42] to-[#0A7398] text-white flex items-center justify-center font-bold text-xs">
                      B
                    </div>

                    <div>
                      <h3 className="font-bold text-sm text-[#0B2545]">
                        UnityPay Bank Account
                      </h3>

                      <p className="text-[11px] text-slate-400">
                        Bank Account Details
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                    Account
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-100 font-sans">
                  <div>
                    <span className="text-[10.5px] text-slate-400 font-medium block">
                      Account Holder
                    </span>

                    <span className="font-bold text-slate-800">
                      {userProfile?.name || 'Name Unavailable'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10.5px] text-slate-400 font-medium block">
                      Account Number
                    </span>

                    <span className="font-mono font-bold text-slate-800">
                      {userProfile?.accountNumber || 'Account Number Unavailable'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10.5px] text-slate-400 font-medium block">
                      Account Type
                    </span>

                    <span className="font-bold text-slate-800">
                      Savings Account
                    </span>
                  </div>

                  <div>
                    <span className="text-[10.5px] text-slate-400 font-medium block">
                      Current Balance
                    </span>

                    <span className="font-bold text-[#028090]">
                      {formatCurrency(bankBalance)}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10.5px] text-slate-400 font-medium block">
                      Daily Limit
                    </span>

                    <span className="font-mono font-bold text-slate-800">
                      {formatCurrency(dailyLimit || 0)}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10.5px] text-slate-400 font-medium block">
                      2FA Verification
                    </span>

                    <span className={`font-bold ${
                      twoFactorAuth ? 'text-emerald-600' : 'text-slate-500'
                    }`}>
                      {twoFactorAuth ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-[11px] text-slate-500 bg-cyan-50/60 p-3 rounded-xl border border-cyan-100">
                  <p className="font-semibold text-[#0B2545]">
                    Account Features:
                  </p>

                  <ul className="list-disc list-inside space-y-0.5 text-[10.5px]">
                    <li>Deposit and withdrawal simulation.</li>
                    <li>Bank-to-wallet and wallet-to-bank transfers.</li>
                    <li>FDR and DPS deposit facilities.</li>
                  </ul>
                </div>

                <div className="flex space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCardDetails(null);
                      setActiveModal('send');
                    }}
                    className="flex-1 py-2.5 bg-[#028090] hover:bg-[#0077B6] text-white rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Transfer Funds
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedCardDetails(null)}
                    className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              /* Wallet Details */
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#028090]/15 text-[#028090] flex items-center justify-center font-bold text-sm">
                      <Wallet className="w-4 h-4" />
                    </div>

                    <div>
                      <h3 className="font-bold text-sm text-[#0B2545]">
                        Unity Digital Wallet
                      </h3>

                      <p className="text-[11px] text-slate-400">
                        Mobile Financial Services (MFS) Wallet
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getWalletStatusStyle()}`}
                  >
                    {getWalletStatus()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-100 font-sans">
                  <div>
                    <span className="text-[10.5px] text-slate-400 font-medium block">
                      Registered Account
                    </span>

                    <span className="font-bold text-slate-800">
                      {userProfile?.name || userProfile?.name || 'Name Unavailable'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10.5px] text-slate-400 font-medium block">
                      Wallet ID / Mobile
                    </span>

                    <span className="font-mono font-bold text-slate-800">
                    {wallet?.phoneNumber || 'Phone Number Unavailable'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10.5px] text-slate-400 font-medium block">
                      Current Balance
                    </span>

                    <span className="font-bold text-[#028090]">
                      {formatCurrency(walletBalance)}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10.5px] text-slate-400 font-medium block">
                      Associated Email
                    </span>

                    <span className="font-medium text-slate-800 truncate block">
                      {userProfile?.email || 'Email Unavailable'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10.5px] text-slate-400 font-medium block">
                      MFS Interoperability
                    </span>

                    <span className="font-medium text-slate-700">
                      bKash, Nagad, Rocket
                    </span>
                  </div>

                  <div>
                    <span className="text-[10.5px] text-slate-400 font-medium block">
                      Cash Out Fee
                    </span>

                    <span className="font-medium text-slate-700">
                      0.0% (Simulation)
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-[11px] text-slate-500 bg-amber-50/60 p-3 rounded-xl border border-amber-200/60">
                  <p className="font-semibold text-amber-900">
                    Wallet Privileges:
                  </p>

                  <ul className="list-disc list-inside space-y-0.5 text-[10.5px] text-amber-800">
                    <li>Mobile airtime recharge facilities.</li>
                    <li>Bank-to-wallet and wallet-to-bank transfers.</li>
                    <li>Utility bill payment simulation.</li>
                  </ul>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleWalletAction('add')}
                    className="flex-1 min-w-0 py-2.5 bg-[#028090] hover:bg-[#0077B6] text-white rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    + Top Up Wallet
                  </button>

                  <button
                    type="button"
                    onClick={() => handleWalletAction('cashout')}
                    className="flex-1 min-w-0 py-2.5 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Cash Out
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedCardDetails(null)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default DashboardModals;
