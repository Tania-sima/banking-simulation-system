import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';
import { showSuccess, showError, showWarning, showInfo, showConfirm } from "../../Utilities/sweetAlert";
import formatCurrency from "../../Utilities/formatCurrency";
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
  const [showBankBalance, setShowBankBalance] = useState(true);
const [showWalletBalance, setShowWalletBalance] = useState(true);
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

  // Transactions 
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
    const [depositPlans, setDepositPlans] = useState([]);
    const [depositRequests, setDepositRequests] = useState([]);
    const [depositLoading, setDepositLoading] = useState(false);

     const [installmentHistory, setInstallmentHistory] = useState([]);
    const [installmentHistoryLoading, setInstallmentHistoryLoading] = useState(false);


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

  // Fetch Deposit History and Active Deposit Plans
  const fetchDepositRequests = useCallback(async () => {
  try {
    setDepositLoading(true);

    const response = await api.get('/deposits');

    const requests = response.data.deposits || [];

    setDepositRequests(requests);

    const approvedPlans = requests
      .filter((request) => request.status === 'approved')
      .map((request) => ({
        id: request._id,

        title:
          request.planType === 'FDR'
            ? 'Fixed Deposit (FDR)'
            : 'Monthly DPS Scheme',

        type: request.planType,

        principal: Number(
          request.totalDeposited ?? request.amount ?? 0
        ),

        totalDeposited: Number(
          request.totalDeposited ?? request.amount ?? 0
        ),

        rate: Number(
          request.profitRate ??
          (request.planType === 'FDR' ? 7 : 6)
        ),

        tenureMonths: Number(request.months || 0),

        accruedProfit: Number(request.profitAmount || 0),

        maturityDate: request.maturityDate || null,

        profitClaimed: request.profitClaimed === true,

        profitAmount: Number(request.profitAmount || 0),

        startDate: request.approvedAt || request.updatedAt,

        debitSource: request.debitSource,
      }));

    setDepositPlans(approvedPlans);

  } catch (error) {
    console.error(
      'Fetch Deposit History Error:',
      error.response?.data || error.message
    );
  } finally {
    setDepositLoading(false);
  }
}, []);

  // Refresh Firebase user profile from backend
const requestIdRef = useRef(0);

const refreshUserProfile = useCallback(
  async (firebaseUser = auth.currentUser) => {
    const requestId = ++requestIdRef.current;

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
      setDepositRequests([]);
      setDepositPlans([]);
      setDepositLoading(false);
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
        walletNumber:
          userWallet?.phoneNumber || user.phoneNumber || '',
        email: user.email || firebaseUser.email || '',
        avatarUrl: firebaseUser.photoURL || '',
      });

      setBankBalance(Number(bank?.balance || 0));
      setWalletBalance(Number(userWallet?.balance || 0));

      if (bank || userWallet) {
        await fetchTransactions();
        await fetchDepositRequests();
      } else {
        transactionRequestIdRef.current++;

        setTransactions([]);
        setTransactionError('');
        setTransactionLoading(false);

        setDepositRequests([]);
        setDepositPlans([]);
        setDepositLoading(false);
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
  },
  [fetchTransactions, fetchDepositRequests]
);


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
 

  const handleDeleteTransaction = async (id) => {
    // MongoDB transaction IDs are ObjectId strings (24 hexadecimal characters).
    // Verified bank transactions must not be deleted from the customer UI.
    if (/^[a-fA-F0-9]{24}$/.test(String(id))) {
      return showWarning('Cannot Delete', 'Verified bank transaction records cannot be deleted.');
    }

    const confirmation = await showConfirm(
      'Remove Transaction?',
      'Are you sure you want to remove this demo transaction record?'
    );

    if (confirmation.isConfirmed) {
      setTransactions((prev) => prev.filter((item) => item.id !== id));

      logNotification(
        'Record Removed',
        'A demo transaction record was removed from your local history.'
      );

      showSuccess('Transaction Removed', 'The demo transaction record was removed successfully.');
    }
  };



  // Execute Transactions 
 


const handleExecuteTransaction = async (e) => {
  e.preventDefault();

  const val = Number(formInput.amount);

  if (!Number.isFinite(val) || val <= 0) {
    return showInfo('Please enter a valid transfer amount.');
  }

  // Bank-to-Bank and Bank-to-Wallet PINs are verified by backend.
  const backendPinVerification =
    activeModal === 'send' &&
    ['bank_to_bank', 'bank_to_wallet', 'wallet_to_bank','wallet_to_wallet'].includes(formInput.sendChannel);

  if (!backendPinVerification && formInput.pin !== currentPin) {
    return showInfo('Incorrect Security PIN.');
  }

  if (!/^\d+(\.\d{1,2})?$/.test(String(formInput.amount))) {
    return showInfo('Amount can have a maximum of 2 decimal places.');
  }

  if (val > dailyLimit) {
    return showInfo(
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
        return showInfo('You do not have a bank account.');
      }

      const receiverAccountNumber = formInput.recipient.trim();

      if (!/^\d{12}$/.test(receiverAccountNumber)) {
        return showInfo('Please enter a valid 12-digit bank account number.');
      }

      if (!/^\d{4}$/.test(formInput.pin)) {
        return showInfo('Transaction PIN must be exactly 4 digits.');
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

        showInfo('Bank transfer completed successfully!');
        return;

      } catch (error) {
        console.error(
          'Bank Transfer Error:',
          error.response?.data || error.message
        );

        return showInfo(
          error.response?.data?.message ||
          error.message ||
          'Bank transfer failed. Please try again.'
        );
      }

    // BANK TO WALLET
    } else if (channel === 'bank_to_wallet') {
      if (!bankAccount) {
        return showInfo('You do not have a bank account.');
      }

      const receiverPhoneNumber = formInput.recipient.trim();

      // Accept local and international Bangladeshi phone formats.
      if (!/^(\+8801|8801|01)[3-9]\d{8}$/.test(receiverPhoneNumber)) {
        return showInfo('Please enter a valid Bangladeshi wallet number.');
      }

      if (!/^\d{4}$/.test(formInput.pin)) {
        return showInfo('Transaction PIN must be exactly 4 digits.');
      }

      if (bankBalance < val) {
        return showInfo('Insufficient Bank Balance.');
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

        showInfo(
          response.data?.message ||
          'Bank-to-Wallet transfer completed successfully!'
        );

        return;

      } catch (error) {
        console.error(
          'Bank-to-Wallet Transfer Error:',
          error.response?.data || error.message
        );

        return showInfo(
          error.response?.data?.message ||
          error.message ||
          'Bank-to-Wallet transfer failed. Please try again.'
        );
      }

    // WALLET TO BANK 
   
} 
else if (channel === 'wallet_to_bank') {
  if (!wallet) {
    return showInfo('You do not have a wallet.');
  }

  const receiverAccountNumber = formInput.recipient.trim();

  if (!/^\d{12}$/.test(receiverAccountNumber)) {
    return showInfo('Please enter a valid 12-digit bank account number.');
  }

  if (!/^\d{4}$/.test(formInput.pin)) {
    return showInfo('Transaction PIN must be exactly 4 digits.');
  }

  if (walletBalance < val) {
    return showInfo('Insufficient Wallet Balance.');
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

    showInfo(
      response.data?.message ||
      'Wallet-to-Bank transfer completed successfully!'
    );

    return;

  } catch (error) {
    console.error(
      'Wallet-to-Bank Transfer Error:',
      error.response?.data || error.message
    );

    return showInfo(
      error.response?.data?.message ||
      error.message ||
      'Wallet-to-Bank transfer failed. Please try again.'
    );
  }
}

  // Wallet-to-Wallet
    
  else if (channel === 'wallet_to_wallet') {

    if (!wallet) {
        return showInfo('You do not have a wallet.');
    }

    const receiverPhoneNumber = formInput.recipient.trim();

    if (!/^(\+8801|8801|01)[3-9]\d{8}$/.test(receiverPhoneNumber)) {
        return showInfo('Please enter a valid Bangladeshi wallet phone number.');
    }

    if (!/^\d{4}$/.test(formInput.pin)) {
        return showInfo('Transaction PIN must be exactly 4 digits.');
    }

    if (walletBalance < val) {
        return showInfo('Insufficient Wallet Balance.');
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

        showInfo(
            response.data?.message ||
            'Wallet-to-Wallet transfer completed successfully!'
        );

        return;

    } catch (error) {
        console.error(
            'Wallet-to-Wallet Transfer Error:',
            error.response?.data || error.message
        );

        return showInfo(
            error.response?.data?.message ||
            error.message ||
            'Wallet-to-Wallet transfer failed.'
        );
    }

  }

  } else if (activeModal === 'add') {

    if (formInput.addChannel === 'bank_to_wallet') {
      if (!bankAccount) {
        return showInfo('You do not have a bank account to top up your wallet.');
      }

      if (!wallet) {
        return showInfo('You do not have a wallet.');
      }

      if (bankBalance < val) {
        return showInfo('Insufficient Bank Balance.');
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
        return showInfo('Both Bank Account and Wallet are required for this transfer.');
      }

      if (walletBalance < val) {
        return showInfo('Insufficient Wallet Balance.');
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
      return showInfo('You do not have a wallet.');
    }

    if (walletBalance < val) {
      return showInfo('Insufficient Virtual Wallet Balance.');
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
      return showInfo('You do not have a wallet.');
    }

    if (walletBalance < val) {
      return showInfo('Insufficient Virtual Wallet Balance.');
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
        return showInfo('You do not have a bank account.');
      }

      if (bankBalance < val) {
        return showInfo('Insufficient Bank Balance.');
      }

      setBankBalance((prev) => prev - val);

    } else {
      if (!wallet) {
        return showInfo('You do not have a wallet.');
      }

      if (walletBalance < val) {
        return showInfo('Insufficient Wallet Balance.');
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

  showInfo('Demo transaction completed. Backend balance has not been changed.');
};




   // Installment History

   const fetchInstallmentHistory = async (depositId) => {
     try {
    setInstallmentHistoryLoading(true);

    const response = await api.get(
      `/deposits/${depositId}/installments`
    );

    setInstallmentHistory(response.data.installments || []);

  } catch (error) {
    console.error(
      'Fetch Installment History Error:',
      error.response?.data || error.message
    );

    setInstallmentHistory([]);
  } finally {
    setInstallmentHistoryLoading(false);
  }
};


  // Create a New Deposit
 

  const handleCreateDeposit = async (e) => {
    e.preventDefault();

  const val = Number(depositInput.amount);
  const months = parseInt(depositInput.months, 10) || 12;
  const source = depositInput.debitSource;

  // 1. Validate amount
  if (!Number.isFinite(val) || val <= 0) {
    return showInfo('Please enter a valid deposit amount.');
  }

  // 2. Validate duration
  if (!Number.isInteger(months) || months <= 0) {
    return showInfo('Please select a valid duration.');
  }

  // 3. Validate selected source
  if (source === 'Bank Account' && !bankAccount) {
    return showInfo('You do not have a bank account.');
  }

  if (source === 'Wallet' && !wallet) {
    return showInfo('You do not have a wallet.');
  }

  try {
    // 4. Submit deposit request to backend
    const response = await api.post('/deposits', {
      planType: depositInput.planType,
      amount: val,
      months,
      debitSource: source,
    });

    await fetchDepositRequests();

    // 5. Close modal
    setActiveModal(null);

    // 6. Reset form
    setDepositInput({
      planType: 'FDR',
      amount: '',
      months: '12',
      debitSource: 'Bank Account',
    });

    // 7. Notification
    logNotification(
      'Deposit Request Submitted',
      `Your ${depositInput.planType} request of BDT ${val.toLocaleString('en-IN')} has been submitted. Waiting for admin approval.`
    );

    showInfo(
      response.data.message ||
      'Deposit request submitted successfully. Waiting for admin approval.'
    );

  } catch (error) {
    console.error('Deposit Request Error:', error);

    showInfo(
      error.response?.data?.message ||
      'Failed to submit deposit request. Please try again.'
    );
  }
};


  // Pay DPS Installment 
  
   const handlePayInstallment = async (plan) => {
  const installmentVal = Number(customInstallmentAmount);

  if (!installmentVal || installmentVal <= 0) {
    return showInfo('Please enter a valid installment amount.');
  }

  if (!plan?.id) {
    return showInfo('Invalid DPS plan.');
  }

  // Installment uses the debit source selected when creating the plan
  const source = plan.debitSource;

  if (source === 'Bank Account' && !bankAccount) {
    return showInfo('You do not have a bank account.');
  }

  if (source === 'Wallet' && !wallet) {
    return showInfo('You do not have a wallet.');
  }

  try {
    const response = await api.post(
      `/deposits/${plan.id}/installments`,
      {
        amount: installmentVal,
      }
    );

    // Refresh balances, transactions and deposit information
    await refreshUserProfile();

    setDepositInstallmentModal(null);

    logNotification(
      'DPS Installment Deposited',
      `BDT ${installmentVal.toLocaleString('en-IN')} deposited from ${source}.`
    );

    showInfo(
      response.data.message ||
      'DPS installment paid successfully.'
    );

  } catch (error) {
    console.error(
      'DPS Installment Error:',
      error.response?.data || error.message
    );

    showInfo(
      error.response?.data?.message ||
      'Failed to pay DPS installment. Please try again.'
    );
  }
};


  // Claim Deposit Profit 


const handleClaimProfit = async (plan) => {
  if (!plan?.id) {
     showError("Invalid Deposit!", "Invalid deposit plan.");
    return;
  }

  if (plan.profitClaimed) {
    showWarning(
      "Already Claimed!",
      "Profit has already been claimed."
    );
    return;
  }

  try {
    const response = await api.post(
      `/deposits/${plan.id}/claim-profit`
    );

    if (!response.data.success) {
      throw new Error(
        response.data.message || 'Profit claim failed.'
      );
    }

    // Refresh latest profile, balances, deposits and transactions
    try {
      await refreshUserProfile();
    } catch (refreshError) {
      console.error(
        'Profile Refresh Error:',
        refreshError.response?.data || refreshError.message
      );

      // Keep deposit status updated even if profile refresh fails
      setDepositPlans((prevPlans) =>
        prevPlans.map((item) =>
          item.id === plan.id
            ? {
                ...item,
                profitClaimed: true,
                profitAmount: response.data.profitAmount,
              }
            : item
        )
      );
    }

    showSuccess(
  "Profit Claimed Successfully!",
  `Profit: ${formatCurrency(response.data.profitAmount)}\n
   Profit Rate: ${response.data.profitRate}%\n
   Credited To: ${response.data.debitSource}`
);

  } catch (error) {
    console.error(
      'Profit Claim Error:',
      error.response?.data || error.message
    );

   showError(
  "Profit Claim Failed!",
  error.response?.data?.message ||
  error.message ||
  "Unable to claim deposit profit."
);
  }
};




  // Pay a Scheduled Bill 
  

  const handlePayScheduledBill = (rem) => {
    if (!bankAccount) {
      return showInfo('You need a bank account to pay this scheduled bill.');
    }

    const numVal = parseFloat(rem.amount.replace(/[^0-9]/g, '')) || 0;

    if (bankBalance < numVal) {
      return showInfo('Insufficient Bank Balance to settle this bill.');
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

    showInfo(`Demo payment recorded for ${rem.title}.`);
  };



  // Add a Reminder


  const handleAddReminder = (e) => {
    e.preventDefault();

    if (!formInput.reminderTitle || !formInput.reminderAmount) {
      return showInfo('Please enter all reminder details.');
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
      return showInfo('Current PIN does not match.');
    }

    if (!/^\d{4}$/.test(pinChangeForm.newPin)) {
      return showInfo('New PIN must be exactly 4 digits.');
    }

    if (pinChangeForm.newPin !== pinChangeForm.confirmPin) {
      return showInfo('New PIN and confirmation do not match.');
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

    showInfo('Demo PIN updated. Backend PIN has not been changed.');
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
   showBankBalance,
    setShowBankBalance,
    showWalletBalance,
    setShowWalletBalance,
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
    depositRequests,
    depositLoading,
    fetchDepositRequests,
    installmentHistory,
    installmentHistoryLoading,
    fetchInstallmentHistory,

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
