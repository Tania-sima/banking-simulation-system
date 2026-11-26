
import React from 'react';
import { ShieldCheck, Key } from 'lucide-react';
import { useBank } from '../../context/BankContext/BankContextProvider';

const Settings = () => {
  const {
    dailyLimit,
    setDailyLimit,
    twoFactorAuth,
    setTwoFactorAuth,
    smsAlerts,
    setSmsAlerts,
    pinChangeForm,
    setPinChangeForm,
    handleChangePin,
  } = useBank();

  return (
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
  );
};

export default Settings;
