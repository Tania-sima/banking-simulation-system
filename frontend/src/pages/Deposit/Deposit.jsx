
import React, { useState } from 'react';
import { Award, RefreshCw, Landmark, Wallet } from 'lucide-react';
import { useBank } from '../../context/BankContext/BankContextProvider';

const Deposit = () => {
  const [expandedPlanId, setExpandedPlanId] = useState(null);

  const {
    depositPlans,
    depositRequests,
    depositLoading,
    fetchDepositRequests,
    setActiveModal,
    setCustomInstallmentAmount,
    setDepositInstallmentModal,
    handleClaimProfit,
    installmentHistory,
    installmentHistoryLoading,
    fetchInstallmentHistory,
  } = useBank();

  const getStatusStyle = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-emerald-50 text-emerald-700';
      case 'rejected':
        return 'bg-red-50 text-red-600';
      default:
        return 'bg-amber-50 text-amber-700';
    }
  };

  const getSourceInfo = (source) => {
    if (source === 'Wallet') {
      return {
        label: 'UnityPay Wallet',
        Icon: Wallet,
      };
    }

    return {
      label: 'Bank Account',
      Icon: Landmark,
    };
  };

  return (
    <div className="space-y-6">

      {/* Deposit Header */}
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
          onClick={() => setActiveModal('deposit')}
          className="bg-white text-[#0B2545] hover:bg-cyan-50 font-bold px-4 py-2.5 rounded-xl text-xs transition cursor-pointer self-start sm:self-auto shrink-0 shadow-xs"
        >
          + Open New Deposit
        </button>
      </div>

      {/* Active Deposit Plans */}
      <div>
        <h2 className="text-lg font-bold text-[#0B2545] mb-4">
          Active Deposit Plans
        </h2>

        {depositPlans.length === 0 ? (
          <div className="border border-dashed border-slate-300 rounded-2xl p-8 text-center">
            <p className="text-sm text-slate-500">
              No active deposit plans yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {depositPlans.map((plan) => {
              const currentBalance =
                plan.totalDeposited ?? plan.principal ?? 0;

              const isDPS =
                plan.type === 'DPS' ||
                plan.title.toLowerCase().includes('dps');

              const sourceInfo = getSourceInfo(plan.debitSource);
              const SourceIcon = sourceInfo.Icon;

              return (
                <div
                  key={plan.id}
                  className="border border-slate-200/80 rounded-2xl p-5 bg-white shadow-2xs hover:border-[#028090] transition flex flex-col justify-between"
                >

                  {/* Plan Information */}
                  <div>
                    <div className="flex justify-between items-start mb-3">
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

                    {/* Payment Source */}
                    <div className="flex items-center justify-between bg-[#028090]/5 border border-[#028090]/10 rounded-xl px-3 py-2.5 mb-3">
                      <div className="flex items-center gap-2">
                        <SourceIcon size={17} className="text-[#028090]" />

                        <div>
                          <p className="text-[9px] text-slate-400 font-medium">
                            Payment Source
                          </p>

                          <p className="text-xs font-bold text-[#0B2545]">
                            {sourceInfo.label}
                          </p>
                        </div>
                      </div>

                      <span className="text-[9px] font-bold text-[#028090] bg-white px-2 py-1 rounded-full">
                        Fixed Source
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-100 my-2 text-xs">

                      <div>
                        <span className="text-slate-400 text-[10.5px]">
                          Deposited Balance
                        </span>

                        <p className="font-bold text-slate-800">
                          BDT {Number(currentBalance).toLocaleString('en-IN')}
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
                          + BDT {Number(plan.accruedProfit || 0).toLocaleString('en-IN')}
                        </p>

                        <span className="text-[9.5px] text-slate-400">
                          Formula: (P × R% × T)/12
                        </span>
                      </div>

                    </div>
                  </div>

                  {/* Plan Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">

                    {isDPS ? (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomInstallmentAmount('1000');
                          setDepositInstallmentModal(plan);
                        }}
                        className="text-xs bg-[#028090]/10 hover:bg-[#028090]/20 text-[#028090] px-3 py-2 rounded-lg font-bold transition cursor-pointer"
                      >
                        + Pay Installment
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400">
                        Term Deposit
                      </span>
                    )}

                    
                {!plan.profitClaimed && (
                  new Date() >= new Date(plan.maturityDate) ? (
                    <button
                      onClick={() => handleClaimProfit(plan)}
                      className="btn bg-[#028090] hover:bg-[#026b78] text-white"
                    >
                      Claim Profit
                    </button>
                  ) : (
                    <button
                      disabled
                      className="btn btn-disabled"
                    >
                      Not Matured Yet
                    </button>
                  )
                )}

                {plan.profitClaimed && (
                  <span className="badge badge-success">
                    Profit Claimed
                  </span>
                )}

                  </div>

                  {isDPS && (
                    <p className="text-[10px] text-slate-400 mt-2">
                      Installment will be deducted from your {sourceInfo.label}.
                    </p>
                  )}

                  {/* View Installment History */}
                  {isDPS && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (expandedPlanId === plan.id) {
                          setExpandedPlanId(null);
                          return;
                        }

                        setExpandedPlanId(plan.id);
                        await fetchInstallmentHistory(plan.id);
                      }}
                      className="mt-3 w-full text-xs text-[#028090] border border-slate-200 px-3 py-2 rounded-lg font-bold hover:bg-slate-50 transition"
                    >
                      {expandedPlanId === plan.id
                        ? 'Hide Installment History'
                        : 'View Installment History'}
                    </button>
                  )}

                  {/* Installment History */}
                  {isDPS && expandedPlanId === plan.id && (
                    <div className="mt-4 pt-4 border-t border-slate-100">

                      <h4 className="text-xs font-bold text-[#0B2545] mb-3">
                        Installment History
                      </h4>

                      {installmentHistoryLoading ? (
                        <p className="text-xs text-slate-400">
                          Loading installment history...
                        </p>
                      ) : installmentHistory.length === 0 ? (
                        <p className="text-xs text-slate-400">
                          No installments paid yet.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {installmentHistory.map((item) => (
                            <div
                              key={item._id}
                              className="flex justify-between items-center bg-slate-50 rounded-lg p-3"
                            >
                              <div>
                                <p className="text-xs font-bold text-slate-700">
                                  BDT {Number(item.amount).toLocaleString('en-IN')}
                                </p>

                                <p className="text-[10px] text-slate-400 mt-1">
                                  {item.createdAt
                                    ? new Date(item.createdAt).toLocaleDateString('en-GB')
                                    : 'N/A'}
                                </p>

                                <p className="text-[10px] text-slate-400 mt-1">
                                  Source: {item.debitSource || plan.debitSource}
                                </p>
                              </div>

                              <span className="text-[10px] font-bold text-emerald-600 capitalize">
                                {item.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                </div>
              );
            })}

          </div>
        )}
      </div>

      {/* Deposit Request History */}
      <div className="space-y-4">

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0B2545]">
              Deposit Request History
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              Track your FDR and DPS requests.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchDepositRequests}
            disabled={depositLoading}
            className="flex items-center gap-2 text-xs font-bold text-[#028090] hover:text-[#0B2545] disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={depositLoading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {depositLoading ? (
          <div className="text-center py-8 text-sm text-slate-400">
            Loading deposit requests...
          </div>
        ) : depositRequests.length === 0 ? (
          <div className="border border-dashed border-slate-300 rounded-2xl p-8 text-center">
            <p className="text-sm font-semibold text-slate-500">
              No deposit requests found.
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Your FDR and DPS requests will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {depositRequests.map((request) => {
              const requestSource = getSourceInfo(request.debitSource);
              const RequestSourceIcon = requestSource.Icon;

              return (
                <div
                  key={request._id}
                  className="border border-slate-200 rounded-2xl p-5 bg-white shadow-2xs"
                >

                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-sm text-[#0B2545]">
                        {request.planType === 'FDR'
                          ? 'Term Fixed Deposit (FDR)'
                          : 'Monthly DPS Scheme'}
                      </h3>

                      <p className="text-[11px] text-slate-400 mt-1">
                        {request.months} Months
                      </p>
                    </div>

                    <span
                      className={`text-[10px] px-3 py-1 rounded-full font-bold capitalize ${getStatusStyle(request.status)}`}
                    >
                      {request.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-100">

                    <div>
                      <p className="text-[10px] text-slate-400">
                        Deposit Amount
                      </p>

                      <p className="font-bold text-sm text-slate-800">
                        BDT {Number(request.amount).toLocaleString('en-IN')}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-slate-400">
                        Payment Source
                      </p>

                      <div className="flex items-center gap-1.5 mt-1">
                        <RequestSourceIcon size={14} className="text-[#028090]" />

                        <p className="font-bold text-xs text-slate-800">
                          {requestSource.label}
                        </p>
                      </div>
                    </div>

                  </div>

                  <p className="text-[10px] text-slate-400 mt-3">
                    Requested:{' '}
                    {request.createdAt
                      ? new Date(request.createdAt).toLocaleDateString('en-GB')
                      : 'N/A'}
                  </p>

                  {request.status === 'pending' && (
                    <p className="text-xs text-amber-700 mt-3">
                      Waiting for admin approval.
                    </p>
                  )}

                  {request.status === 'approved' && (
                    <p className="text-xs text-emerald-700 mt-3">
                      Your deposit request has been approved.
                    </p>
                  )}

                  {request.status === 'rejected' && (
                    <p className="text-xs text-red-600 mt-3">
                      Your deposit request has been rejected.
                    </p>
                  )}

                </div>
              );
            })}

          </div>
        )}
      </div>

    </div>
  );
};

export default Deposit;
