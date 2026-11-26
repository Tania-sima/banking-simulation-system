import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';

import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../Firebase/firebase.config';
import api from '../../services/api';

// Context
const BankContext = createContext(null);

// Saved beneficiary accounts
export const BENEFICIARY_ACCOUNTS = [
  { id: 'b1', name: 'Tanvir Ahmed', accountNo: '01711002233', channel: 'Wallet', provider: 'bKash' },
  { id: 'b2', name: 'Michael Liu', accountNo: '01899221100', channel: 'Wallet', provider: 'Nagad' },
  { id: 'b3', name: 'Rafiqul Islam', accountNo: '01928374651', channel: 'Wallet', provider: 'Rocket' },
  { id: 'b4', name: 'Global Ventures Ltd', accountNo: '20491823901', channel: 'Bank', provider: 'City Bank' },
  { id: 'b5', name: 'Mary Moore', accountNo: '98451203941', channel: 'Bank', provider: 'Unity Pay' },
  { id: 'b6', name: 'Apex Holdings', accountNo: '11029384756', channel: 'Bank', provider: 'Eastern Bank' },
];

// Default transaction form
const defaultFormInput = {
  sendChannel: 'bank_to_bank',
  addChannel: 'bank_to_wallet',
  recipient: '',
  recipientName: '',
  amount: '',
  pin: '',
  billSource: 'Bank Account',
  utilityProvider: 'DESCO Electricity',
  customerMeterId: '',
  billingMonth: 'October 2026',
  reminderTitle: '',
  reminderAmount: '',
  reminderCategory: 'Utility Bill',
};

// Read data from localStorage
const getSavedData = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

// Format transaction date and time
const getCurrentDateTime = () => {
  const now = new Date();

  return (
    now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }) +
    ' • ' +
    now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  );
};

// Generate transaction reference
const generateReference = () =>
  `UP-${Math.floor(100000 + Math.random() * 900000)}`;


export const BankContextProvider = ({ children }) => {

  // Navigation and UI states
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showBalance, setShowBalance] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  // Modal states
  const [activeModal, setActiveModal] = useState(null);
  const [newDepositModal, setNewDepositModal] = useState(false);
  const [depositInstallmentModal, setDepositInstallmentModal] = useState(null);
  const [installmentSource, setInstallmentSource] = useState('Bank Account');
  const [customInstallmentAmount, setCustomInstallmentAmount] = useState('1000');
  const [selectedCardDetails, setSelectedCardDetails] = useState(null);

  // Deposit form
  const [depositInput, setDepositInput] = useState({
    planType: 'FDR',
    amount: '',
    months: '12',
    debitSource: 'Bank Account',
  });

  // Real user profile from backend
  const [userProfile, setUserProfile] = useState({
    name: '',
    accountNumber: '',
    walletNumber: '',
    email: '',
    avatarUrl: '',
  });

  // Real account information
  const [bankAccount, setBankAccount] = useState(null);
  const [wallet, setWallet] = useState(null);

  // Profile loading and error
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');

  // User initials
  const userInitials =
    userProfile.name
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'U';

  // Real balances from backend
  const [bankBalance, setBankBalance] = useState(0);
  const [walletBalance, setWalletBalance] = useState(0);

  // Transactions (local demo records are retained as a fallback)
  const [transactions, setTransactions] = useState(() =>
    getSavedData('unity_clean_live_transactions', [])
  );
  const [transactionLoading, setTransactionLoading] = useState(false);
  const [transactionError, setTransactionError] = useState('');

  // Reminders
  const [reminders, setReminders] = useState(() =>
    getSavedData('unity_clean_live_reminders', [])
  );

  // Notifications
  const [notifications, setNotifications] = useState(() =>
    getSavedData('unity_notifications', [])
  );

  const unreadCount = notifications.filter((item) => !item.read).length;

  // Deposit plans
  const [depositPlans, setDepositPlans] = useState(() =>
    getSavedData('unity_deposit_plans', [
      {
        id: 'dp-1',
        title: 'High-Yield Fixed Deposit',
        principal: 500000,
        rate: 8.5,
        tenureMonths: 12,
        startDate: 'Jan 15, 2026',
        accruedProfit: 30120,
      },
      {
        id: 'dp-2',
        title: 'Monthly DPS Growth Scheme',
        monthlyInstallment: 10000,
        totalDeposited: 80000,
        rate: 7.2,
        tenureMonths: 36,
        accruedProfit: 3450,
      },
    ])
  );

  // Security settings
  const [dailyLimit, setDailyLimit] = useState(500000);
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [currentPin, setCurrentPin] = useState('1234');

  const [pinChangeForm, setPinChangeForm] = useState({
    oldPin: '',
    newPin: '',
    confirmPin: '',
  });

  // Transaction form
  const [formInput, setFormInput] = useState(defaultFormInput);


 
  // Fetch verified bank transaction history from MongoDB
  const transactionRequestIdRef = useRef(0);

  const fetchTransactions = useCallback(async () => {
    const requestId = ++transactionRequestIdRef.current;

    try {
      setTransactionLoading(true);
      setTransactionError('');

      const response = await api.get('/transactions');
      const records = response.data?.transactions || [];

      if (requestId !== transactionRequestIdRef.current) return [];

      setTransactions(records);
      return records;
    } catch (error) {
      console.error(
        'Transaction History Error:',
        error.response?.data || error.message
      );

      if (requestId === transactionRequestIdRef.current) {
        setTransactionError(
          error.response?.data?.message ||
          'Unable to load transaction history.'
        );
      }

      return [];
    } finally {
      if (requestId === transactionRequestIdRef.current) {
        setTransactionLoading(false);
      }
    }
  }, []);

  // Refresh Firebase user profile from backend
const requestIdRef = useRef(0);

const refreshUserProfile = useCallback(async (firebaseUser = auth.currentUser) => {
  const requestId = ++requestIdRef.current;
  // Ignore any transaction-history response belonging to a previous refresh/user.
  transactionRequestIdRef.current++;

  if (!firebaseUser) {
    setUserProfile({
      name: '',
      accountNumber: '',
      walletNumber: '',
      email: '',
      avatarUrl: '',
    });

    setBankAccount(null);
    setWallet(null);
    setBankBalance(0);
    setWalletBalance(0);
    transactionRequestIdRef.current++;
    setTransactions([]);
    setTransactionError('');
    setTransactionLoading(false);
    setProfileLoading(false);

    return null;
  }

  try {
    setProfileLoading(true);
    setProfileError('');

    const token = await firebaseUser.getIdToken();

    const response = await api.get('/protected', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (requestId !== requestIdRef.current) return null;

    const user = response.data.user;

    const bank = user.bankAccount || null;
    const userWallet = user.wallet || null;

    setBankAccount(bank);
    setWallet(userWallet);

    setUserProfile({
      name: user.name || '',
      accountNumber: bank?.accountNumber || '',
      walletNumber: userWallet?.phoneNumber || user.phoneNumber || '',
      email: user.email || firebaseUser.email || '',
      avatarUrl: firebaseUser.photoURL || '',
    });

    setBankBalance(Number(bank?.balance || 0));
    setWalletBalance(Number(userWallet?.balance || 0));

  
    // Fetch transaction history for both Bank and Wallet customers.
    if (bank || userWallet) {
      await fetchTransactions();
    } else {
      transactionRequestIdRef.current++;
      setTransactions([]);
      setTransactionError('');
      setTransactionLoading(false);
    }


    return user;

  } catch (error) {
    console.error('Profile Fetch Error:', error);

    if (requestId === requestIdRef.current) {
      setProfileError(
        error.response?.data?.message ||
        'Failed to load your account information.'
      );
    }

    throw error;

  } finally {
    if (requestId === requestIdRef.current) {
      setProfileLoading(false);
    }
  }
}, [fetchTransactions]);


 // Firebase Authentication + Backend Profile

useEffect(() => {
  let isMounted = true;

  const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    if (!isMounted) return;

    if (!firebaseUser) {
      requestIdRef.current++;

      setUserProfile({
        name: '',
        accountNumber: '',
        walletNumber: '',
        email: '',
        avatarUrl: '',
      });

      setBankAccount(null);
      setWallet(null);
      setBankBalance(0);
      setWalletBalance(0);
      transactionRequestIdRef.current++;
      setTransactions([]);
      setTransactionError('');
      setTransactionLoading(false);
      setProfileError('');
      setProfileLoading(false);

      return;
    }

    try {
      await refreshUserProfile(firebaseUser);
    } catch (error) {
      console.error('Authentication Profile Error:', error);
    }
  });

  return () => {
    isMounted = false;
    requestIdRef.current++;
    unsubscribe();
  };
}, [refreshUserProfile]);

 


  // LocalStorage Persistence


  useEffect(() => {
    localStorage.setItem(
      'unity_clean_live_transactions',
      JSON.stringify(transactions)
    );
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(
      'unity_clean_live_reminders',
      JSON.stringify(reminders)
    );
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem(
      'unity_notifications',
      JSON.stringify(notifications)
    );
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(
      'unity_deposit_plans',
      JSON.stringify(depositPlans)
    );
  }, [depositPlans]);


 
  // Notification Handler
 

  const logNotification = (title, description) => {
    const newNotice = {
      id: Date.now(),
      title,
      description,
      time: 'Just now',
      read: false,
    };

    setNotifications((prev) => [newNotice, ...prev]);
  };


  
  // Delete Transaction
 

  const handleDeleteTransaction = (id) => {
    // MongoDB transaction IDs are ObjectId strings (24 hexadecimal characters).
    // Verified bank transactions must not be deleted from the customer UI.
    if (/^[a-fA-F0-9]{24}$/.test(String(id))) {
      return alert('Verified bank transaction records cannot be deleted.');
    }

    if (window.confirm('Are you sure you want to remove this demo transaction record?')) {
      setTransactions((prev) => prev.filter((item) => item.id !== id));

      logNotification(
        'Record Removed',
        'A demo transaction record was removed from your local history.'
      );
    }
  };



  // Execute Transactions 
 


const handleExecuteTransaction = async (e) => {
  e.preventDefault();

  const val = Number(formInput.amount);

  if (!Number.isFinite(val) || val <= 0) {
    return alert('Please enter a valid transfer amount.');
  }

  // Bank-to-Bank and Bank-to-Wallet PINs are verified by backend.
  const backendPinVerification =
    activeModal === 'send' &&
    ['bank_to_bank', 'bank_to_wallet', 'wallet_to_bank','wallet_to_wallet'].includes(formInput.sendChannel);

  if (!backendPinVerification && formInput.pin !== currentPin) {
    return alert('Incorrect Security PIN.');
  }

  if (!/^\d+(\.\d{1,2})?$/.test(String(formInput.amount))) {
    return alert('Amount can have a maximum of 2 decimal places.');
  }

  if (val > dailyLimit) {
    return alert(
      `Transaction exceeds your daily limit of BDT ${dailyLimit.toLocaleString('en-IN')}.`
    );
  }

  const nowFormatted = getCurrentDateTime();
  const refCode = generateReference();

  if (activeModal === 'send') {
    const channel = formInput.sendChannel;

    const targetName =
      formInput.recipientName ||
      formInput.recipient ||
      'Transfer Beneficiary';

    // BANK TO BANK
    if (channel === 'bank_to_bank') {
      if (!bankAccount) {
        return alert('You do not have a bank account.');
      }

      const receiverAccountNumber = formInput.recipient.trim();

      if (!/^\d{12}$/.test(receiverAccountNumber)) {
        return alert('Please enter a valid 12-digit bank account number.');
      }

      if (!/^\d{4}$/.test(formInput.pin)) {
        return alert('Transaction PIN must be exactly 4 digits.');
      }

      try {
        const response = await api.post('/bank-transfer', {
          receiverAccountNumber,
          amount: val,
          transactionPin: formInput.pin,
          description: 'Bank-to-Bank Transfer',
        });

        const transaction = response.data?.transaction;

        if (!transaction) {
          throw new Error(
            'Transfer response did not include transaction details.'
          );
        }

        setFormInput(defaultFormInput);
        setActiveModal(null);

        logNotification(
          'Funds Transferred',
          `BDT ${Number(transaction.amount).toLocaleString('en-IN')} transferred successfully to ${transaction.receiverName}.`
        );

        try {
          await refreshUserProfile();
        } catch (refreshError) {
          console.error('Profile Refresh Error:', refreshError);
        }

        alert('Bank transfer completed successfully!');
        return;

      } catch (error) {
        console.error(
          'Bank Transfer Error:',
          error.response?.data || error.message
        );

        return alert(
          error.response?.data?.message ||
          error.message ||
          'Bank transfer failed. Please try again.'
        );
      }

    // BANK TO WALLET
    } else if (channel === 'bank_to_wallet') {
      if (!bankAccount) {
        return alert('You do not have a bank account.');
      }

      const receiverPhoneNumber = formInput.recipient.trim();

      // Accept local and international Bangladeshi phone formats.
      if (!/^(\+8801|8801|01)[3-9]\d{8}$/.test(receiverPhoneNumber)) {
        return alert('Please enter a valid Bangladeshi wallet number.');
      }

      if (!/^\d{4}$/.test(formInput.pin)) {
        return alert('Transaction PIN must be exactly 4 digits.');
      }

      if (bankBalance < val) {
        return alert('Insufficient Bank Balance.');
      }

      try {
        const response = await api.post('/bank-to-wallet-transfer', {
          receiverPhoneNumber,
          amount: val,
          transactionPin: formInput.pin,
          description: 'Bank-to-Wallet Transfer',
        });

        const transaction = response.data?.transaction;

        setFormInput(defaultFormInput);
        setActiveModal(null);

        logNotification(
          'Wallet Transfer Successful',
          `BDT ${val.toLocaleString('en-IN')} transferred to ${transaction?.receiverName || receiverPhoneNumber}'s Wallet.`
        );

        try {
          await refreshUserProfile();
        } catch (refreshError) {
          console.error('Profile Refresh Error:', refreshError);
        }

        alert(
          response.data?.message ||
          'Bank-to-Wallet transfer completed successfully!'
        );

        return;

      } catch (error) {
        console.error(
          'Bank-to-Wallet Transfer Error:',
          error.response?.data || error.message
        );

        return alert(
          error.response?.data?.message ||
          error.message ||
          'Bank-to-Wallet transfer failed. Please try again.'
        );
      }

    // WALLET TO BANK 
   
} 
else if (channel === 'wallet_to_bank') {
  if (!wallet) {
    return alert('You do not have a wallet.');
  }

  const receiverAccountNumber = formInput.recipient.trim();

  if (!/^\d{12}$/.test(receiverAccountNumber)) {
    return alert('Please enter a valid 12-digit bank account number.');
  }

  if (!/^\d{4}$/.test(formInput.pin)) {
    return alert('Transaction PIN must be exactly 4 digits.');
  }

  if (walletBalance < val) {
    return alert('Insufficient Wallet Balance.');
  }

  try {
    const response = await api.post('/wallet-to-bank-transfer', {
      receiverAccountNumber,
      amount: val,
      transactionPin: formInput.pin,
      description: 'Wallet-to-Bank Transfer',
    });

    const transaction = response.data?.transaction;

    if (!transaction) {
      throw new Error('Transaction details were not returned by the server.');
    }

    setFormInput(defaultFormInput);
    setActiveModal(null);

    logNotification(
      'Wallet-to-Bank Transfer Successful',
      `BDT ${val.toLocaleString('en-IN')} transferred to ${transaction.receiverName || receiverAccountNumber}.`
    );

    try {
      await refreshUserProfile();
    } catch (refreshError) {
      console.error('Profile Refresh Error:', refreshError);
    }

    alert(
      response.data?.message ||
      'Wallet-to-Bank transfer completed successfully!'
    );

    return;

  } catch (error) {
    console.error(
      'Wallet-to-Bank Transfer Error:',
      error.response?.data || error.message
    );

    return alert(
      error.response?.data?.message ||
      error.message ||
      'Wallet-to-Bank transfer failed. Please try again.'
    );
  }
}

  // Wallet-to-Wallet
    
  else if (channel === 'wallet_to_wallet') {

    if (!wallet) {
        return alert('You do not have a wallet.');
    }

    const receiverPhoneNumber = formInput.recipient.trim();

    if (!/^(\+8801|8801|01)[3-9]\d{8}$/.test(receiverPhoneNumber)) {
        return alert('Please enter a valid Bangladeshi wallet phone number.');
    }

    if (!/^\d{4}$/.test(formInput.pin)) {
        return alert('Transaction PIN must be exactly 4 digits.');
    }

    if (walletBalance < val) {
        return alert('Insufficient Wallet Balance.');
    }

    try {
        const response = await api.post('/wallet-to-wallet-transfer', {
            receiverPhoneNumber,
            amount: val,
            transactionPin: formInput.pin,
            description: 'Wallet-to-Wallet Transfer',
        });

        const transaction = response.data?.transaction;

        if (!transaction) {
            throw new Error('Transaction details were not returned by the server.');
        }

        setFormInput(defaultFormInput);
        setActiveModal(null);

        try {
            await refreshUserProfile();
        } catch (refreshError) {
            console.error('Profile refresh error:', refreshError);
        }

        alert(
            response.data?.message ||
            'Wallet-to-Wallet transfer completed successfully!'
        );

        return;

    } catch (error) {
        console.error(
            'Wallet-to-Wallet Transfer Error:',
            error.response?.data || error.message
        );

        return alert(
            error.response?.data?.message ||
            error.message ||
            'Wallet-to-Wallet transfer failed.'
        );
    }

  }

  } else if (activeModal === 'add') {

    if (formInput.addChannel === 'bank_to_wallet') {
      if (!bankAccount) {
        return alert('You do not have a bank account to top up your wallet.');
      }

      if (!wallet) {
        return alert('You do not have a wallet.');
      }

      if (bankBalance < val) {
        return alert('Insufficient Bank Balance.');
      }

      setBankBalance((prev) => prev - val);
      setWalletBalance((prev) => prev + val);

      setTransactions((prev) => [
        {
          id: `tx-${Date.now()}`,
          name: 'Wallet Fund Top-Up',
          category: 'Bank → Wallet Top-Up',
          source: 'Virtual Wallet',
          date: nowFormatted,
          amount: val,
          type: 'Income',
          ref: refCode,
        },
        ...prev,
      ]);

      logNotification(
        'Wallet Top-Up Successful',
        `BDT ${val.toLocaleString('en-IN')} moved from Bank Card to Wallet.`
      );

    } else {
      if (!wallet || !bankAccount) {
        return alert('Both Bank Account and Wallet are required for this transfer.');
      }

      if (walletBalance < val) {
        return alert('Insufficient Wallet Balance.');
      }

      setWalletBalance((prev) => prev - val);
      setBankBalance((prev) => prev + val);

      setTransactions((prev) => [
        {
          id: `tx-${Date.now()}`,
          name: 'Wallet Return Sweep',
          category: 'Wallet → Bank Transfer',
          source: 'Bank Account',
          date: nowFormatted,
          amount: val,
          type: 'Income',
          ref: refCode,
        },
        ...prev,
      ]);

      logNotification(
        'Balance Swept to Bank',
        `BDT ${val.toLocaleString('en-IN')} moved from Wallet to Bank Card.`
      );
    }

  } else if (activeModal === 'cashout') {

    if (!wallet) {
      return alert('You do not have a wallet.');
    }

    if (walletBalance < val) {
      return alert('Insufficient Virtual Wallet Balance.');
    }

    setWalletBalance((prev) => prev - val);

    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        name: `Agent Cash Out (${formInput.recipient})`,
        category: 'MFS Agent Payout',
        source: 'Virtual Wallet',
        date: nowFormatted,
        amount: val,
        type: 'Expend',
        ref: refCode,
      },
      ...prev,
    ]);

    logNotification(
      'Cash Out Successful',
      `BDT ${val.toLocaleString('en-IN')} deducted from Wallet via Agent ${formInput.recipient}.`
    );

  } else if (activeModal === 'recharge') {

    if (!wallet) {
      return alert('You do not have a wallet.');
    }

    if (walletBalance < val) {
      return alert('Insufficient Virtual Wallet Balance.');
    }

    setWalletBalance((prev) => prev - val);

    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        name: `Airtime Top-Up (${formInput.recipient})`,
        category: 'Mobile Recharge',
        source: 'Virtual Wallet',
        date: nowFormatted,
        amount: val,
        type: 'Expend',
        ref: refCode,
      },
      ...prev,
    ]);

    logNotification(
      'Mobile Recharge Successful',
      `BDT ${val.toLocaleString('en-IN')} deducted from Wallet for mobile recharge.`
    );

  } else if (activeModal === 'bill') {

    if (formInput.billSource === 'Bank Account') {
      if (!bankAccount) {
        return alert('You do not have a bank account.');
      }

      if (bankBalance < val) {
        return alert('Insufficient Bank Balance.');
      }

      setBankBalance((prev) => prev - val);

    } else {
      if (!wallet) {
        return alert('You do not have a wallet.');
      }

      if (walletBalance < val) {
        return alert('Insufficient Wallet Balance.');
      }

      setWalletBalance((prev) => prev - val);
    }

    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        name: `${formInput.utilityProvider} [${formInput.customerMeterId || 'Bill'}]`,
        category: `Utility Bill (${formInput.billingMonth})`,
        source: formInput.billSource,
        date: nowFormatted,
        amount: val,
        type: 'Expend',
        ref: refCode,
      },
      ...prev,
    ]);

    logNotification(
      'Utility Bill Paid',
      `BDT ${val.toLocaleString('en-IN')} deducted for ${formInput.utilityProvider}. Ref: ${refCode}`
    );
  }

  setFormInput(defaultFormInput);
  setActiveModal(null);

  alert('Demo transaction completed. Backend balance has not been changed.');
};




  // Create a New Deposit
 

  const handleCreateDeposit = (e) => {
    e.preventDefault();

    const val = parseFloat(depositInput.amount);

    if (!val || val <= 0) {
      return alert('Please enter a valid deposit amount.');
    }

    const source = depositInput.debitSource;

    if (source === 'Bank Account') {

      if (!bankAccount) {
        return alert('You do not have a bank account.');
      }

      if (bankBalance < val) {
        return alert('Insufficient Bank Balance.');
      }

      setBankBalance((prev) => prev - val);

    } else {

      if (!wallet) {
        return alert('You do not have a wallet.');
      }

      if (walletBalance < val) {
        return alert('Insufficient Virtual Wallet Balance.');
      }

      setWalletBalance((prev) => prev - val);
    }

    const months = parseInt(depositInput.months) || 12;
    const rate = depositInput.planType === 'FDR' ? 8.5 : 7.2;

    const calculatedProfit = Math.round(
      val * (rate / 100) * (months / 12)
    );

    const nowFormatted = getCurrentDateTime();
    const refCode = generateReference();

    const newScheme = {
      id: `dp-${Date.now()}`,
      title:
        depositInput.planType === 'FDR'
          ? 'Term Fixed Deposit (FDR)'
          : 'Monthly DPS Scheme',
      type: depositInput.planType,
      principal: val,
      rate,
      tenureMonths: months,
      startDate: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      accruedProfit: calculatedProfit,
      debitSource: source,
    };

    setDepositPlans((prev) => [newScheme, ...prev]);

    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        name: `Deposit Scheme (${newScheme.title})`,
        category: 'Deposit Placement',
        source,
        date: nowFormatted,
        amount: val,
        type: 'Expend',
        ref: refCode,
      },
      ...prev,
    ]);

    setNewDepositModal(false);

    setDepositInput({
      planType: 'FDR',
      amount: '',
      months: '12',
      debitSource: 'Bank Account',
    });

    logNotification(
      'New Deposit Created',
      `Invested BDT ${val.toLocaleString('en-IN')} into ${newScheme.title} from ${source}.`
    );

    alert(`Demo deposit created with ${rate}% annual rate.`);
  };

  // Pay DPS Installment 
  

  const handlePayInstallment = (plan) => {
    const installmentVal = parseFloat(customInstallmentAmount);

    if (!installmentVal || installmentVal <= 0) {
      return alert('Please enter a valid installment amount.');
    }

    if (installmentSource === 'Bank Account') {

      if (!bankAccount) {
        return alert('You do not have a bank account.');
      }

      if (bankBalance < installmentVal) {
        return alert('Insufficient Bank Balance.');
      }

      setBankBalance((prev) => prev - installmentVal);

    } else {

      if (!wallet) {
        return alert('You do not have a wallet.');
      }

      if (walletBalance < installmentVal) {
        return alert('Insufficient Wallet Balance.');
      }

      setWalletBalance((prev) => prev - installmentVal);
    }

    const addedProfit = Math.round(
      installmentVal * (plan.rate / 100) * (1 / 12)
    );

    setDepositPlans((prev) =>
      prev.map((item) =>
        item.id === plan.id
          ? {
              ...item,
              principal: (item.principal || 0) + installmentVal,
              accruedProfit: (item.accruedProfit || 0) + addedProfit,
            }
          : item
      )
    );

    const nowFormatted = getCurrentDateTime();
    const refCode = generateReference();

    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        name: `DPS Deposit (${plan.title})`,
        category: 'DPS Installment',
        source: installmentSource,
        date: nowFormatted,
        amount: installmentVal,
        type: 'Expend',
        ref: refCode,
      },
      ...prev,
    ]);

    setDepositInstallmentModal(null);

    logNotification(
      'DPS Installment Deposited',
      `BDT ${installmentVal.toLocaleString('en-IN')} deposited from ${installmentSource}.`
    );

    alert(
      `Demo installment of BDT ${installmentVal.toLocaleString('en-IN')} recorded.`
    );
  };


  
  // Claim Deposit Profit 


  const handleClaimProfit = (plan) => {
    if (!bankAccount) {
      return alert('You need a bank account to receive deposit profit.');
    }

    if (!plan.accruedProfit || plan.accruedProfit <= 0) {
      return alert('No profit available to claim right now.');
    }

    const profit = plan.accruedProfit;

    setBankBalance((prev) => prev + profit);

    setDepositPlans((prev) =>
      prev.map((item) =>
        item.id === plan.id ? { ...item, accruedProfit: 0 } : item
      )
    );

    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        name: `${plan.title} (${plan.rate}% Interest Payout)`,
        category: 'Deposit Profit Yield',
        source: 'Deposit Scheme → Bank Account',
        date: getCurrentDateTime(),
        amount: profit,
        type: 'Income',
        ref: generateReference(),
      },
      ...prev,
    ]);

    logNotification(
      'Profit Disbursed',
      `BDT ${profit.toLocaleString('en-IN')} interest credited to your Bank Card.`
    );

    alert(
      `Demo profit of BDT ${profit.toLocaleString('en-IN')} recorded.`
    );
  };


  // Pay a Scheduled Bill 
  

  const handlePayScheduledBill = (rem) => {
    if (!bankAccount) {
      return alert('You need a bank account to pay this scheduled bill.');
    }

    const numVal = parseFloat(rem.amount.replace(/[^0-9]/g, '')) || 0;

    if (bankBalance < numVal) {
      return alert('Insufficient Bank Balance to settle this bill.');
    }

    setBankBalance((prev) => prev - numVal);

    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        name: rem.title,
        category: rem.category || 'Scheduled Payment',
        source: 'Bank Account',
        date: getCurrentDateTime(),
        amount: numVal,
        type: 'Expend',
        ref: generateReference(),
      },
      ...prev,
    ]);

    setReminders((prev) => prev.filter((item) => item.id !== rem.id));

    logNotification(
      'Obligation Settled',
      `${rem.title} (${rem.amount}) was deducted from Bank Card.`
    );

    alert(`Demo payment recorded for ${rem.title}.`);
  };



  // Add a Reminder


  const handleAddReminder = (e) => {
    e.preventDefault();

    if (!formInput.reminderTitle || !formInput.reminderAmount) {
      return alert('Please enter all reminder details.');
    }

    const d = selectedDate.getDate();
    const m = selectedDate.toLocaleDateString('en-US', { month: 'short' });
    const y = selectedDate.getFullYear();

    const dateKey = `${selectedDate.getFullYear()}-${selectedDate.getMonth()}-${selectedDate.getDate()}`;

    const newRem = {
      id: Date.now(),
      title: formInput.reminderTitle,
      category: formInput.reminderCategory || 'Scheduled Payment',
      amount: `BDT ${Number(formInput.reminderAmount).toLocaleString('en-IN')}`,
      type: 'debit',
      dueDate: `${d} ${m} ${y}`,
      dateKey,
    };

    setReminders((prev) => [...prev, newRem]);

    logNotification(
      'New Reminder Set',
      `Reminder created for "${newRem.title}" on ${newRem.dueDate}.`
    );

    setFormInput((prev) => ({
      ...prev,
      reminderTitle: '',
      reminderAmount: '',
    }));

    setActiveModal(null);
  };


  // Save Profile
  

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfileModalOpen(false);

    logNotification(
      'Profile Updated',
      'User display credentials refreshed.'
    );
  };


  // Change Security PIN 


  const handleChangePin = (e) => {
    e.preventDefault();

    if (pinChangeForm.oldPin !== currentPin) {
      return alert('Current PIN does not match.');
    }

    if (!/^\d{4}$/.test(pinChangeForm.newPin)) {
      return alert('New PIN must be exactly 4 digits.');
    }

    if (pinChangeForm.newPin !== pinChangeForm.confirmPin) {
      return alert('New PIN and confirmation do not match.');
    }

    setCurrentPin(pinChangeForm.newPin);

    setPinChangeForm({
      oldPin: '',
      newPin: '',
      confirmPin: '',
    });

    logNotification(
      'Security PIN Changed',
      'Your 4-digit transfer PIN has been updated.'
    );

    alert('Demo PIN updated. Backend PIN has not been changed.');
  };


  // Select a Beneficiary
 

const handleSelectBeneficiary = (acc) => {
  
  setFormInput((prev) => {

    // Keep the currently selected sender account type.
    
    const senderUsesWallet =
      prev.sendChannel?.startsWith('wallet_') ||
      (!bankAccount && !!wallet);

    let sendChannel;

    if (acc.channel === 'Bank') {
      sendChannel = senderUsesWallet
        ? 'wallet_to_bank'
        : 'bank_to_bank';
    } else {
      sendChannel = senderUsesWallet
        ? 'wallet_to_wallet'
        : 'bank_to_wallet';
    }

    return {
      ...prev,
      recipient: acc.accountNo,
      recipientName: `${acc.name} (${acc.provider})`,
      sendChannel,
    };
  });

  setActiveModal('send');
};

 


  
  // Context Values
 

  const value = {

    // Navigation and UI
    activeTab,
    setActiveTab,
    showBalance,
    setShowBalance,
    mobileMenuOpen,
    setMobileMenuOpen,
    notificationOpen,
    setNotificationOpen,
    profileModalOpen,
    setProfileModalOpen,
    selectedDate,
    setSelectedDate,

    // Modals
    activeModal,
    setActiveModal,
    newDepositModal,
    setNewDepositModal,
    depositInstallmentModal,
    setDepositInstallmentModal,
    installmentSource,
    setInstallmentSource,
    customInstallmentAmount,
    setCustomInstallmentAmount,
    selectedCardDetails,
    setSelectedCardDetails,

    // Forms
    depositInput,
    setDepositInput,
    formInput,
    setFormInput,
    pinChangeForm,
    setPinChangeForm,

    // User Profile
    userProfile,
    setUserProfile,
    userInitials,
    bankAccount,
    wallet,
    profileLoading,
    profileError,
    refreshUserProfile,

    // Balances
    bankBalance,
    setBankBalance,
    walletBalance,
    setWalletBalance,

    // Banking data
    transactions,
    setTransactions,
    fetchTransactions,
    transactionLoading,
    transactionError,
    reminders,
    setReminders,
    notifications,
    setNotifications,
    unreadCount,
    depositPlans,
    setDepositPlans,

    // Security
    dailyLimit,
    setDailyLimit,
    twoFactorAuth,
    setTwoFactorAuth,
    smsAlerts,
    setSmsAlerts,

    // Constants
    BENEFICIARY_ACCOUNTS,

    // Handlers
    logNotification,
    handleDeleteTransaction,
    handleExecuteTransaction,
    handleCreateDeposit,
    handlePayInstallment,
    handleClaimProfit,
    handlePayScheduledBill,
    handleAddReminder,
    handleSaveProfile,
    handleChangePin,
    handleSelectBeneficiary,
  };

  return (
    <BankContext.Provider value={value}>
      {children}
    </BankContext.Provider>
  );
};


// Custom hook
export const useBank = () => {
  const context = useContext(BankContext);

  if (!context) {
    throw new Error('useBank must be used inside BankContextProvider');
  }

  return context;
};
