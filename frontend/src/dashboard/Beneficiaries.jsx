
import React from 'react';
import { Trash2, UserPlus } from 'lucide-react';

export default function Beneficiaries({
  beneficiaries,
  onSelectBeneficiary,
  onAddBeneficiary,
  onDeleteBeneficiary,
}) {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-xs text-[#0B2545]">
            Saved Transfer Beneficiaries
          </h3>

          <p className="text-[11px] text-slate-400">
            Select any contact for quick transfer
          </p>
        </div>

        <button
          type="button"
          onClick={onAddBeneficiary}
          className="flex items-center gap-1.5 bg-[#028090] hover:bg-[#0077B6] text-white px-3 py-2 rounded-xl text-xs font-semibold transition"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Add Beneficiary
        </button>
      </div>

      {/* Beneficiary List */}
      {beneficiaries.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm text-slate-400">
            No saved beneficiaries yet.
          </p>

          <p className="text-xs text-slate-400 mt-1">
            Add a beneficiary for quick transfers.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">

          {beneficiaries.map((acc) => (
            <div
              key={acc.id}
              onClick={() => onSelectBeneficiary(acc)}
              className="p-4 rounded-xl border border-slate-200/70 hover:border-[#028090] bg-slate-50/40 hover:bg-[#028090]/5 cursor-pointer transition flex items-center justify-between group shadow-2xs"
            >

              {/* Beneficiary Information */}
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 leading-snug group-hover:text-[#028090] transition">
                  {acc.name}
                </p>

                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                  {acc.accountNo}
                </p>
              </div>

              {/* Provider and Delete Button */}
              <div className="flex items-center gap-2 shrink-0">

                <span
                  className={`text-[10px] px-2.5 py-1 rounded-md font-bold tracking-wide uppercase ${
                    acc.provider === 'bKash'
                      ? 'bg-pink-100 text-pink-700'
                      : acc.provider === 'Nagad'
                      ? 'bg-orange-100 text-orange-700'
                      : acc.provider === 'Rocket'
                      ? 'bg-purple-100 text-purple-700'
                      : acc.provider === 'BRAC Bank'
                      ? 'bg-blue-100 text-blue-800'
                      : acc.provider === 'City Bank'
                      ? 'bg-slate-200 text-slate-800'
                      : 'bg-[#0B2545]/10 text-[#0B2545]'
                  }`}
                >
                  {acc.provider}
                </span>

                {/* Delete Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteBeneficiary(acc.id);
                  }}
                  className="p-2 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-700 transition"
                  title="Delete Beneficiary"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

              </div>

            </div>
          ))}

        </div>
      )}
    </div>
  );
}
