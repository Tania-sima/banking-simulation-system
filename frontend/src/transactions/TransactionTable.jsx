
import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Inbox,
  Trash2,
  ArrowRight,
} from 'lucide-react';

import formatCurrency from '../Utilities/formatCurrency';

export default function TransactionTable({
  transactions = [],
  onDeleteTransaction,
}) {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">

      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-[#0B2545]">
            All Recorded Transactions
          </h2>

          <p className="text-[11px] text-slate-400">
            Live ledger of real transfers executed in this session
          </p>
        </div>

        <span className="text-[11px] font-semibold text-[#028090] bg-[#028090]/10 px-2.5 py-1 rounded-full">
          Total: {transactions.length}
        </span>
      </div>

      {/* Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse min-w-[1050px]">

          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold text-[11px]">
              <th className="py-3 px-5 whitespace-nowrap">Beneficiary</th>
              <th className="py-3 px-4 whitespace-nowrap">Category</th>
              <th className="py-3 px-4 whitespace-nowrap">Account Details</th>
              <th className="py-3 px-4 whitespace-nowrap">Reference ID</th>
              <th className="py-3 px-4 whitespace-nowrap">Date & Time</th>
              <th className="py-3 px-4 whitespace-nowrap text-right">Amount</th>
              <th className="py-3 px-4 whitespace-nowrap text-center">Status</th>
              <th className="py-3 px-4 whitespace-nowrap text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {transactions.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-14 text-center">
                  <div className="flex flex-col items-center justify-center space-y-2 text-slate-400">

                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-1">
                      <Inbox className="w-6 h-6 stroke-1" />
                    </div>

                    <p className="text-xs font-semibold text-slate-600">
                      No Transactions Yet
                    </p>

                    <p className="text-[11px] text-slate-400 max-w-xs">
                      Send money, top up your wallet, or pay a bill to record your first verified transaction.
                    </p>

                  </div>
                </td>
              </tr>
            ) : (
              transactions.map((item) => {
                const isIncome = item.type === 'Income';

                const isVerified =
                  /^[a-fA-F0-9]{24}$/.test(String(item.id));

                const status = item.status || item.type || 'Unknown';

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/60 transition group"
                  >

                    {/* Beneficiary */}
                    <td className="py-3.5 px-5 font-semibold text-slate-800 whitespace-nowrap">
                      <div className="flex items-center space-x-2.5">

                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                            isIncome
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-rose-50 text-rose-600'
                          }`}
                        >
                          {isIncome ? (
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          )}
                        </div>

                        <span className="truncate max-w-[150px]">
                          {item.name || 'Unknown'}
                        </span>

                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap text-[11px]">
                      {item.category || 'Transaction'}
                    </td>

                    {/* Account Details */}
                    <td className="py-3.5 px-4 text-[10px]">
                      <div className="space-y-1 min-w-[220px]">

                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-400">From:</span>
                          <span className="text-slate-600 font-medium">
                            {item.fromAccount || item.source || 'N/A'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-400">To:</span>
                          <span className="text-slate-600 font-medium">
                            {item.toAccount || 'N/A'}
                          </span>
                        </div>

                      </div>
                    </td>

                    {/* Reference */}
                    <td className="py-3.5 px-4 text-slate-500 font-mono text-[10px] whitespace-nowrap">
                      {item.transferId || item.ref || item.id}
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap text-[11px]">
                      {item.date
                        ? new Date(item.date).toLocaleString('en-BD')
                        : 'N/A'}
                    </td>

                    {/* Amount */}
                    <td
                      className={`py-3.5 px-4 font-bold whitespace-nowrap text-right ${
                        isIncome ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {isIncome ? '+' : '-'}{' '}
                      {formatCurrency(Number(item.amount || 0))}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span
                        className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                          status === 'completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : status === 'pending'
                            ? 'bg-amber-50 text-amber-700'
                            : status === 'failed'
                            ? 'bg-rose-50 text-rose-600'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {status}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onDeleteTransaction?.(item.id)}
                        disabled={isVerified}
                        className={`p-1.5 rounded-lg transition ${
                          isVerified
                            ? 'text-slate-200 cursor-not-allowed'
                            : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                        }`}
                        title={
                          isVerified
                            ? 'Verified transaction cannot be deleted'
                            : 'Delete demo transaction'
                        }
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>

                  </tr>
                );
              })
            )}

          </tbody>
        </table>
      </div>
    </div>
  );
}
