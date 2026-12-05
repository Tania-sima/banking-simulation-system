
import React, { useState } from 'react';
import {
  Zap,
  Flame,
  Droplets,
  Wifi,
  GraduationCap,
  Receipt,
  CheckCircle,
} from 'lucide-react';

import api from '../../services/api';
import { useBank } from '../../context/BankContext/BankContextProvider';

import {
  showSuccess,
  showError,
  showInfo,
  showConfirm,
} from '../../Utilities/sweetAlert';

const billCategories = [
  {
    id: 'electricity',
    name: 'Electricity',
    icon: Zap,
    providers: ['DESCO', 'DPDC', 'NESCO', 'BREB'],
  },
  {
    id: 'gas',
    name: 'Gas',
    icon: Flame,
    providers: ['Titas Gas', 'Jalalabad Gas', 'Karnaphuli Gas'],
  },
  {
    id: 'water',
    name: 'Water',
    icon: Droplets,
    providers: ['WASA Dhaka', 'WASA Chattogram', 'WASA Khulna'],
  },
  {
    id: 'internet',
    name: 'Internet',
    icon: Wifi,
    providers: ['Doze', 'Qubee', 'Dot Internet' ],
  },
  {
    id: 'education',
    name: 'Education Fee',
    icon: GraduationCap,
    providers: ['Dhaka Education Board', 'Chittagong Education Board', 'Rajshahi Education Board'],
  },
];

export default function BillPay() {
  const { fetchTransactions } = useBank();

  const [selectedCategory, setSelectedCategory] = useState('electricity');

  const [billDetails, setBillDetails] = useState(null);
  const [inquiryLoading, setInquiryLoading] = useState(false);

  const [paymentSource, setPaymentSource] = useState('Wallet');
  const [transactionPin, setTransactionPin] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);

  const [formData, setFormData] = useState({
    provider: 'DESCO',
    customerId: '',
    billingMonth: '',
  });

  const activeCategory = billCategories.find(
    (category) => category.id === selectedCategory
  );

  // Category change
  const handleCategoryChange = (category) => {
    setSelectedCategory(category.id);

    setFormData({
      provider: category.providers[0],
      customerId: '',
      billingMonth: '',
    });

    setBillDetails(null);
    setTransactionPin('');
  };

  // Form input change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setBillDetails(null);
    setTransactionPin('');
  };

  // Bill inquiry
  const handleBillInquiry = async () => {
    if (!formData.customerId.trim()) {
      return showWarning('Customer ID Required', 'Please enter Customer ID.');
    }

    if (!formData.billingMonth) {
      return showWarning('Billing Month Required', 'Please select Billing Month.');
    }

    try {
      setInquiryLoading(true);
      setBillDetails(null);
      setTransactionPin('');

      const response = await api.post('/bill-inquiry', {
        provider: formData.provider,
        customerId: formData.customerId.trim(),
        billingMonth: formData.billingMonth,
      });

      const bill = response.data.bill;

      setBillDetails(bill);

      if (bill.status === 'paid') {
        await showInfo(
          'Already Paid',
          'This bill has already been paid successfully.'
        );
      } else {
        await showSuccess(
          'Bill Found!',
          'Your bill details are ready for review.'
        );
      }
    } catch (error) {
      setBillDetails(null);

      showError(
        'Bill Inquiry Failed',
        error.response?.data?.message ||
          'Unable to fetch bill details.'
      );
    } finally {
      setInquiryLoading(false);
    }
  };

  // Bill payment
  const handleBillPayment = async () => {
    if (!billDetails?.billId) {
      return showWarning(
        'Bill Not Found',
        'Please review your bill first.'
      );
    }

    if (billDetails.status !== 'unpaid') {
      return showInfo(
        'Already Paid',
        'This bill has already been paid.'
      );
    }

    if (!/^\d{4}$/.test(transactionPin)) {
      return showWarning(
        'Invalid PIN',
        'Please enter your 4-digit Transaction PIN.'
      );
    }

    const confirmation = await showConfirm(
      'Confirm Bill Payment?',
      `Are you sure you want to pay ৳${billDetails.amount}?`
    );

    if (!confirmation.isConfirmed) return;

    try {
      setPaymentLoading(true);

      const response = await api.post('/bill-payment', {
        billId: billDetails.billId,
        paymentSource,
        transactionPin,
      });

      // Refresh transaction history
      await fetchTransactions();

      // Update current bill status
      setBillDetails((prev) => ({
        ...prev,
        status: 'paid',
      }));

      setTransactionPin('');

      await showSuccess(
        'Payment Successful!',
        response.data.message ||
          'Your bill has been paid successfully.'
      );
    } catch (error) {
      showError(
        'Payment Failed',
        error.response?.data?.message ||
          'Bill payment failed. Please try again.'
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Bill Payment
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          Review your utility bills with UnityPay.
        </p>
      </div>

      {/* Bill Categories */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6">

        <div className="flex items-center gap-2 mb-5">
          <Receipt className="text-[#028090]" size={20} />

          <h2 className="font-semibold text-slate-800">
            Select Bill Category
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">

          {billCategories.map((category) => {
            const Icon = category.icon;
            const isActive = selectedCategory === category.id;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleCategoryChange(category)}
                className={`border rounded-xl p-4 flex flex-col items-center gap-3 transition ${
                  isActive
                    ? 'border-[#028090] bg-[#028090]/10 text-[#028090]'
                    : 'border-slate-200 text-slate-600 hover:border-[#028090]'
                }`}
              >
                <Icon size={25} />

                <span className="text-sm font-medium">
                  {category.name}
                </span>
              </button>
            );
          })}

        </div>
      </div>

      {/* Bill Information */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6">

        <h2 className="font-semibold text-slate-800 mb-6">
          Bill Information
        </h2>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleBillInquiry();
          }}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >

          {/* Provider */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Select Provider
            </label>

            <select
              name="provider"
              value={formData.provider}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#028090]"
            >
              {activeCategory.providers.map((provider) => (
                <option key={provider} value={provider}>
                  {provider}
                </option>
              ))}
            </select>
          </div>

          {/* Customer ID */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Customer / Meter / Account Number
            </label>

            <input
              type="text"
              name="customerId"
              value={formData.customerId}
              onChange={handleChange}
              placeholder="Enter your customer ID"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#028090]"
              required
            />
          </div>

          {/* Billing Month */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Billing Month
            </label>

            <input
              type="month"
              name="billingMonth"
              value={formData.billingMonth}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#028090]"
              required
            />
          </div>

          {/* Review Button */}
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={inquiryLoading}
              className="bg-[#028090] hover:bg-[#026b78] disabled:opacity-50 text-white font-semibold px-8 py-3 rounded-xl transition"
            >
              {inquiryLoading ? 'Reviewing Bill...' : 'Review Bill'}
            </button>
          </div>

        </form>

        {/* Bill Result */}
        {billDetails && (
          <div className="mt-8 border border-slate-200 rounded-xl p-5 bg-slate-50">

            {/* PAID BILL: SHOW ONLY PAID STATUS */}
            {billDetails.status === 'paid' ? (

              <div className="py-8 flex flex-col items-center text-center">

                <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-4">
                  <CheckCircle size={36} />
                </div>

                <h3 className="text-xl font-bold text-green-700">
                  Bill Already Paid
                </h3>

                <p className="text-sm text-slate-500 mt-2">
                  This bill has already been paid successfully.
                </p>

                <span className="mt-5 inline-flex items-center gap-2 bg-green-100 text-green-700 px-5 py-2 rounded-full font-bold text-sm">
                  <CheckCircle size={18} />
                  PAID
                </span>

              </div>

            ) : (

              <>
                {/* Unpaid Bill Details */}
                <div className="flex items-center gap-2 mb-5">
                  <Receipt className="text-[#028090]" size={21} />

                  <h3 className="font-bold text-slate-800">
                    Bill Details
                  </h3>
                </div>

                <div className="space-y-4 text-sm">

                  {/* Customer Name */}
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">
                      Customer Name
                    </span>

                    <span className="font-medium text-slate-800">
                      {billDetails.customerName}
                    </span>
                  </div>

                  {/* Provider */}
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">
                      Provider
                    </span>

                    <span className="font-medium text-slate-800">
                      {billDetails.provider}
                    </span>
                  </div>

                  {/* Customer ID */}
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">
                      Customer ID
                    </span>

                    <span className="font-medium text-slate-800">
                      {billDetails.customerId}
                    </span>
                  </div>

                  {/* Billing Month */}
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">
                      Billing Month
                    </span>

                    <span className="font-medium text-slate-800">
                      {billDetails.billingMonth}
                    </span>
                  </div>

                  {/* Status */}
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">
                      Status
                    </span>

                    <span className="font-semibold text-amber-600 capitalize">
                      {billDetails.status}
                    </span>
                  </div>

                  {/* Amount */}
                  <div className="border-t border-slate-200 pt-4 flex justify-between items-center">

                    <span className="font-semibold text-slate-700">
                      Total Amount
                    </span>

                    <span className="text-xl font-bold text-[#028090]">
                      ৳
                      {Number(billDetails.amount).toLocaleString('en-BD', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>

                  </div>

                </div>

                {/* Payment Section */}
                <div className="mt-6 border-t border-slate-200 pt-6 space-y-5">

                  <h3 className="font-bold text-slate-800">
                    Confirm Bill Payment
                  </h3>

                  {/* Payment Source */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Payment From
                    </label>

                    <select
                      value={paymentSource}
                      onChange={(e) => setPaymentSource(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#028090]"
                    >
                      <option value="Wallet">
                        UnityPay Wallet
                      </option>

                      <option value="Bank Account">
                        Bank Account
                      </option>
                    </select>
                  </div>

                  {/* Transaction PIN */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Transaction PIN
                    </label>

                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={transactionPin}
                      onChange={(e) =>
                        setTransactionPin(
                          e.target.value.replace(/\D/g, '').slice(0, 4)
                        )
                      }
                      placeholder="Enter your 4-digit PIN"
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#028090]"
                    />
                  </div>

                  {/* Pay Button */}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleBillPayment}
                      disabled={paymentLoading}
                      className="bg-[#028090] hover:bg-[#026b78] disabled:opacity-50 text-white font-semibold px-8 py-3 rounded-xl transition"
                    >
                      {paymentLoading ? 'Processing...' : 'Pay Bill'}
                    </button>
                  </div>

                </div>
              </>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
