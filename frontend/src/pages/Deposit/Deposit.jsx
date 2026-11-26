
import React from 'react';
import { Award } from 'lucide-react';
import { useBank } from '../../context/BankContext/BankContextProvider';

const Deposit = () => {
  const {
    depositPlans,
    setNewDepositModal,
    setCustomInstallmentAmount,
    setDepositInstallmentModal,
    handleClaimProfit,
  } = useBank();

  return (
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
  );
};

export default Deposit;
