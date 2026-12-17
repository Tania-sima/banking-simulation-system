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

 


// Financial Reminders
const [reminders, setReminders] = useState([]);
const [reminderLoading, setReminderLoading] = useState(false);
const [reminderError, setReminderError] = useState('');

const reminderRequestIdRef = useRef(0);


  // Notifications
  const [notifications, setNotifications] = useState([]);

  // Notification Sound
const [notificationSound, setNotificationSound] = useState(
  () => getSavedData('unitypay_notification_sound', true)
);

const notificationAudioRef = useRef(null);

useEffect(() => {
  localStorage.setItem(
    'unitypay_notification_sound',
    JSON.stringify(notificationSound)
  );
}, [notificationSound]);



const unlockNotificationSound = () => {
  if (!notificationAudioRef.current) {
    notificationAudioRef.current = new Audio(
      '/sounds/notification-sound.wav'
    );
  }

  const audio = notificationAudioRef.current;

  audio.muted = true;

  audio.play()
    .then(() => {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
    })
    .catch((error) => {
      audio.muted = false;
      console.warn('Audio unlock failed:', error);
    });
};

const playNotificationSound = () => {
  if (!notificationSound) return;

  try {
    if (!notificationAudioRef.current) {
      notificationAudioRef.current = new Audio(
        '/sounds/notification-sound.wav'
      );

      notificationAudioRef.current.volume = 0.8;
    }

    const audio = notificationAudioRef.current;

    audio.currentTime = 0;

    audio.play().catch((error) => {
      console.warn('Notification sound could not play:', error);
    });

  } catch (error) {
    console.error('Notification Sound Error:', error);
  }
};

  const [beneficiaries, setBeneficiaries] = useState([]);
  const [beneficiaryLoading, setBeneficiaryLoading] = useState(false);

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

  // Fetch notifications from MongoDB
const notificationRequestIdRef = useRef(0);

const fetchNotifications = useCallback(async (firebaseUser = auth.currentUser) => {
  const requestId = ++notificationRequestIdRef.current;

  if (!firebaseUser) {
    setNotifications([]);
    return [];
  }

  try {
    const token = await firebaseUser.getIdToken();

    const response = await api.get('/notifications', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (requestId !== notificationRequestIdRef.current) return [];

    const records = (response.data?.notifications || []).map((item) => ({
      ...item,
      id: item._id,
      time: item.createdAt
        ? new Date(item.createdAt).toLocaleString('en-BD', {
            dateStyle: 'medium',
            timeStyle: 'short',
          })
        : 'Just now',
    }));

    setNotifications(records);

    return records;

  } catch (error) {
    console.error(
      'Notification Fetch Error:',
      error.response?.data || error.message
    );

    return [];
  }
}, []);

// Fetch Beneficiaries from MongoDB
const fetchBeneficiaries = useCallback(async () => {
  try {
    setBeneficiaryLoading(true);

    const response = await api.get('/beneficiaries');

    setBeneficiaries(response.data || []);

    return response.data || [];
  } catch (error) {
    console.error(
      'Fetch Beneficiaries Error:',
      error.response?.data || error.message
    );

    setBeneficiaries([]);
    return [];
  } finally {
    setBeneficiaryLoading(false);
  }
}, []);


// Fetch Financial Reminders from MongoDB
const fetchReminders = useCallback(async (firebaseUser = auth.currentUser) => {
  const requestId = ++reminderRequestIdRef.current;

  if (!firebaseUser) {
    setReminders([]);
    setReminderError('');
    return [];
  }

  try {
    setReminderLoading(true);
    setReminderError('');

    const token = await firebaseUser.getIdToken();

    const response = await api.get('/reminders', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (requestId !== reminderRequestIdRef.current) return [];

    const records = (response.data?.reminders || []).map((item) => ({
      ...item,
      id: item.id || item._id?.toString(),
      amount: Number(item.amount || 0),
    }));

    setReminders(records);

    return records;

  } catch (error) {
    console.error(
      'Fetch Reminders Error:',
      error.response?.data || error.message
    );

    if (requestId === reminderRequestIdRef.current) {
      setReminderError(
        error.response?.data?.message ||
        'Unable to load financial reminders.'
      );
    }

    return [];

  } finally {
    if (requestId === reminderRequestIdRef.current) {
      setReminderLoading(false);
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

    notificationRequestIdRef.current++;
    setNotifications([]);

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
      setBeneficiaries([]);
      setBeneficiaryLoading(false);
      reminderRequestIdRef.current++;
      setReminders([]);
      setReminderError('');
      setReminderLoading(false);

      return;
    }

  try {
  await Promise.all([
    refreshUserProfile(firebaseUser),
    fetchNotifications(firebaseUser),
    fetchBeneficiaries(),
    fetchReminders(firebaseUser),
  ]);
} catch (error) {
  console.error('Authentication Profile Error:', error);
}
  });

  return () => {
    isMounted = false;
    requestIdRef.current++;
    unsubscribe();
  };
}, [refreshUserProfile, fetchNotifications, fetchBeneficiaries, fetchReminders]);


 
   // Notification Handler

  const logNotification = async (title, description) => {
    try {
      const firebaseUser = auth.currentUser;

    if (!firebaseUser) return;

    const token = await firebaseUser.getIdToken();

    const response = await api.post(
      '/notifications',
      { title, description },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const item = response.data?.notification;

    if (!item) return;

    const newNotice = {
      ...item,
      id: item._id,
      time: item.createdAt
        ? new Date(item.createdAt).toLocaleString('en-BD', {
            dateStyle: 'medium',
            timeStyle: 'short',
          })
        : 'Just now',
    };

    setNotifications((prev) => [newNotice, ...prev]);
    playNotificationSound();

  } catch (error) {
    console.error(
      'Save Notification Error:',
      error.response?.data || error.message
    );
  }
};

// Mark all notifications as read
const markAllNotificationsRead = async () => {
  try {
    const firebaseUser = auth.currentUser;

    if (!firebaseUser) return;

    const token = await firebaseUser.getIdToken();

    await api.patch(
      '/notifications/read-all',
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setNotifications((prev) =>
      prev.map((item) => ({
        ...item,
        read: true,
      }))
    );

  } catch (error) {
    console.error(
      'Mark Notifications Read Error:',
      error.response?.data || error.message
    );
  }
};

  //  Clear All Notifications

const clearNotifications = async () => {
  try {
    const firebaseUser = auth.currentUser;

    if (!firebaseUser) return;

    const token = await firebaseUser.getIdToken();

    await api.delete('/notifications', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setNotifications([]);
  } catch (error) {
    console.error(
      'Clear Notifications Error:',
      error.response?.data || error.message
    );
  }
};



  // Delete Transaction
 

  const handleDeleteTransaction = async (id) => {
    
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

  
  // Backend handles PIN verification for real money transfers.
  const backendPinVerification = (
  (
    activeModal === 'send' &&
    [
      'bank_to_bank',
      'bank_to_wallet',
      'wallet_to_bank',
      'wallet_to_wallet',
    ].includes(formInput.sendChannel)
  ) ||
  (
    activeModal === 'add' &&
    [
      'bank_to_wallet',
      'wallet_to_bank',
    ].includes(formInput.addChannel)
  ) ||
  activeModal === 'cashout'
  || activeModal === 'recharge'
);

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

        showSuccess('Bank transfer completed successfully!');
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

        showSuccess(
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

    showSuccess(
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

        showSuccess(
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
    return showInfo('You do not have a bank account.');
  }

  if (!wallet) {
    return showInfo('You do not have a wallet.');
  }

  if (!/^\d{4}$/.test(formInput.pin)) {
    return showInfo('Transaction PIN must be exactly 4 digits.');
  }

  if (bankBalance < val) {
    return showInfo('Insufficient Bank Balance.');
  }

  try {
    const response = await api.post('/add-money', {
      amount: val,
      transactionPin: formInput.pin,
      description: 'Add Money to My Wallet',
    });

    setFormInput(defaultFormInput);
    setActiveModal(null);

    await refreshUserProfile();

    logNotification(
      'Wallet Top-Up Successful',
      `BDT ${val.toLocaleString('en-IN')} moved from Bank to Wallet.`
    );

    showSuccess(
      response.data?.message ||
      'Money added to your wallet successfully!'
    );

    return;

  } catch (error) {
    console.error(
      'Add Money Error:',
      error.response?.data || error.message
    );

    return showInfo(
      error.response?.data?.message ||
      error.message ||
      'Add Money failed. Please try again.'
    );
  }


} else if (formInput.addChannel === 'wallet_to_bank') {

  if (!wallet) {
    return showInfo('You do not have a UnityPay wallet.');
  }

  if (!bankAccount) {
    return showInfo('You do not have a bank account.');
  }

  if (!/^\d{4}$/.test(formInput.pin)) {
    return showInfo('Transaction PIN must be exactly 4 digits.');
  }

  if (walletBalance < val) {
    return showInfo('Insufficient Wallet Balance.');
  }

  try {
    const response = await api.post('/wallet-to-own-bank', {
      amount: val,
      transactionPin: formInput.pin,
      description: 'Transfer Money to My Bank Account',
    });

    setFormInput(defaultFormInput);
    setActiveModal(null);

    await refreshUserProfile();

    logNotification(
      'Wallet-to-Bank Transfer Successful',
      `BDT ${val.toLocaleString('en-IN')} transferred from Wallet to Bank Account.`
    );

    showSuccess(
      response.data?.message ||
      'Money transferred to your bank account successfully!'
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




} else if (activeModal === 'cashout') {

    if (!wallet) {
      return showInfo('You do not have a wallet.');
    }

    if (walletBalance < val) {
      return showInfo('Insufficient Virtual Wallet Balance.');
    }
    if (!/^\d{4}$/.test(formInput.pin)) {
    return showInfo('Transaction PIN must be exactly 4 digits.');
  }

    try {
      // Backend Cash Out API
      const response = await api.post('/cash-out', {
        receiverPhoneNumber: formInput.recipient,
        amount: val,
        transactionPin: formInput.pin,
        description: 'Agent Cash Out'
        
      });
    

      // Notification
      logNotification(
        'Cash Out Successful',
        `BDT ${val.toLocaleString('en-IN')} deducted from Wallet via Agent ${formInput.recipient}.`
      );

      // Reset form and close modal
      setFormInput(defaultFormInput);
      setActiveModal(null);

      // Refresh actual balance and transaction history
      await refreshUserProfile();
      await fetchTransactions();

      showSuccess(
        response.data.message || 'Cash Out Successful.'
      );

    } catch (error) {
      console.error('Cash Out Error:', error);

      showError(
        'Cash Out Failed',
        error.response?.data?.message ||
        'Cash out failed. Please try again.'
      );
    }



 
} else if (activeModal === 'recharge') {

    if (!wallet) {
      return showInfo('You do not have a wallet.');
    }

    if (walletBalance < val) {
      return showInfo('Insufficient Virtual Wallet Balance.');
    }

    try {
      const response = await api.post('/mobile-recharge', {
        receiverPhoneNumber: formInput.recipient,
        amount: val,
        transactionPin: formInput.pin,
      });

      logNotification(
        'Mobile Recharge Successful',
        `BDT ${val.toLocaleString('en-IN')} deducted from Wallet for mobile recharge.`
      );

      await refreshUserProfile();
      await fetchTransactions();

      showSuccess(
    response.data.message || 'Mobile recharge completed successfully.'
      );

    } catch (error) {
      console.error('Mobile Recharge Error:', error);

      showInfo(
        error.response?.data?.message ||
        'Mobile recharge failed. Please try again.'
      );
    }




  }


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

const handlePayScheduledBill = async (reminder) => {
  if (!reminder?.id) {
    showError('Invalid reminder.');
    return false;
  }

  const nextStatus = reminder.isCompleted
    ? 'pending'
    : 'completed';

  return await updateReminder(
    reminder.id,
    {
      status: nextStatus,
      isCompleted: nextStatus === 'completed',
    },
    {
      title:
        nextStatus === 'completed'
          ? 'Reminder Completed'
          : 'Reminder Reopened',

      message:
        nextStatus === 'completed'
          ? 'Your financial reminder has been marked as completed.'
          : 'Your financial reminder is now pending again.',
    }
  );
};


  // Add a Reminder

const handleAddReminder = async (e) => {
  e.preventDefault();

  const title = formInput.reminderTitle?.trim();
  const amount = Number(formInput.reminderAmount);

  if (!title || !formInput.reminderAmount) {
    return showWarning(
      'Missing Information',
      'Please enter reminder title and amount.'
    );
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    return showWarning(
      'Invalid Amount',
      'Please enter a valid positive amount.'
    );
  }

  try {
    const firebaseUser = auth.currentUser;

    if (!firebaseUser) {
      return showError('Please login first.');
    }

    const token = await firebaseUser.getIdToken();

    // Convert selected date to YYYY-MM-DD
    const date = [
      selectedDate.getFullYear(),
      String(selectedDate.getMonth() + 1).padStart(2, '0'),
      String(selectedDate.getDate()).padStart(2, '0'),
    ].join('-');

    const response = await api.post(
      '/reminders',
      {
        title,
        description: '',
        type: formInput.reminderType || 'bill_payment',
        amount,
        date,
        time: formInput.reminderTime || '09:00',
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const newReminder = response.data?.reminder;

    if (!newReminder) {
      throw new Error('Reminder was not returned by the server.');
    }

    setReminders((prev) => [...prev, newReminder]);

    setFormInput((prev) => ({
      ...prev,
      reminderTitle: '',
      reminderAmount: '',
    }));

    setActiveModal(null);

    showSuccess(
      'Reminder Created',
      'Your financial reminder was saved successfully.'
    );

  } catch (error) {
    console.error(
      'Create Reminder Error:',
      error.response?.data || error.message
    );

    showError(
      error.response?.data?.message ||
      'Failed to create reminder.'
    );
  }
};

// Update a Reminder
const updateReminder = async (
  reminderId,
  updatedData,
  successFeedback = {}
) => {
  try {
    const firebaseUser = auth.currentUser;

    if (!firebaseUser) {
      showError('Please login first.');
      return false;
    }

    const token = await firebaseUser.getIdToken();

    const response = await api.patch(
      `/reminders/${reminderId}`,
      updatedData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.data?.success) {
      throw new Error('Failed to update reminder.');
    }

    await fetchReminders(firebaseUser);

    showSuccess(
      successFeedback.title || 'Reminder Updated',
      successFeedback.message ||
        'Financial reminder updated successfully.'
    );

    return true;
  } catch (error) {
    console.error(
      'Update Reminder Error:',
      error.response?.data || error.message
    );

    showError(
      error.response?.data?.message ||
      'Failed to update reminder.'
    );

    return false;
  }
};

// Delete a Reminder
const deleteReminder = async (reminderId) => {
  try {
    const confirmation = await showConfirm(
  'Delete Reminder?',
  'Are you sure you want to delete this financial reminder?'
);

if (!confirmation?.isConfirmed) {
  return false;
}

    const firebaseUser = auth.currentUser;

    if (!firebaseUser) {
      showError('Please login first.');
      return false;
    }

    const token = await firebaseUser.getIdToken();

    const response = await api.delete(
      `/reminders/${reminderId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.data?.success) {
      throw new Error('Failed to delete reminder.');
    }

    setReminders((prev) =>
      prev.filter((reminder) => reminder.id !== reminderId)
    );

    showSuccess(
      'Deleted',
      'Financial reminder deleted successfully.'
    );

    return true;
  } catch (error) {
    console.error(
      'Delete Reminder Error:',
      error.response?.data || error.message
    );

    showError(
      error.response?.data?.message ||
      'Failed to delete reminder.'
    );

    return false;
  }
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


// Change Security PIN
const handleChangePin = async (e) => {
  e.preventDefault();

  const { oldPin, newPin, confirmPin } = pinChangeForm;

  if (!/^\d{4}$/.test(oldPin)) {
    return showInfo('Current PIN must be exactly 4 digits.');
  }

  if (!/^\d{4}$/.test(newPin)) {
    return showInfo('New PIN must be exactly 4 digits.');
  }

  if (newPin !== confirmPin) {
    return showInfo('New PIN and confirmation do not match.');
  }

  if (oldPin === newPin) {
    return showInfo('New PIN must be different from your current PIN.');
  }

  try {
    const firebaseUser = auth.currentUser;

    if (!firebaseUser) {
      return showError('Please login first.');
    }

    const token = await firebaseUser.getIdToken();

    const response = await api.patch(
      '/change-pin',
      {
        oldPin,
        newPin,
        confirmPin,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.data?.success) {
      throw new Error('PIN update failed.');
    }

    // Keep the local demo PIN in sync for demo-only transaction flows.
    setCurrentPin(newPin);

    setPinChangeForm({
      oldPin: '',
      newPin: '',
      confirmPin: '',
    });

    logNotification(
      'Security PIN Changed',
      'Your transaction PIN has been updated successfully.'
    );

    showSuccess(
      'PIN Changed Successfully',
      'Your new transaction PIN is now active.'
    );

  } catch (error) {
    console.error(
      'Change PIN Error:',
      error.response?.data || error.message
    );

    showError(
      error.response?.data?.message ||
      'Unable to change your transaction PIN. Please try again.'
    );
  }
};

  // Add Beneficiary to MongoDB
const addBeneficiary = async (beneficiaryData) => {
  try {
    const response = await api.post(
      '/beneficiaries',
      beneficiaryData
    );

    const newBeneficiary = response.data?.beneficiary;

    if (newBeneficiary) {
      setBeneficiaries((prev) => [
        newBeneficiary,
        ...prev,
      ]);
    }

    return {
      success: true,
      message: response.data?.message,
    };

  } catch (error) {
    console.error(
      'Add Beneficiary Error:',
      error.response?.data || error.message
    );

    return {
      success: false,
      message:
        error.response?.data?.message ||
        'Failed to add beneficiary',
    };
  }
};

const handleAddBeneficiary = async (beneficiaryData) => {
  const result = await addBeneficiary(beneficiaryData);

  return result;
};

// Delete Beneficiary from mongoDB
const deleteBeneficiary = async (beneficiaryId) => {
  try {
    const response = await api.delete(
      `/beneficiaries/${beneficiaryId}`
    );

    if (response.data?.success) {
      setBeneficiaries((prev) =>
        prev.filter((item) => item.id !== beneficiaryId)
      );
    }

    return {
      success: true,
      message: response.data?.message,
    };

  } catch (error) {
    console.error(
      'Delete Beneficiary Error:',
      error.response?.data || error.message
    );

    return {
      success: false,
      message:
        error.response?.data?.message ||
        'Failed to delete beneficiary',
    };
  }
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
    reminderLoading,
    reminderError,
    fetchReminders,
    updateReminder,
    deleteReminder,
    notifications,
    setNotifications,
    notificationSound,
    setNotificationSound,
    unlockNotificationSound,
    unreadCount,
    markAllNotificationsRead,
    clearNotifications,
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
    BENEFICIARY_ACCOUNTS: beneficiaries,
    addBeneficiary,
    deleteBeneficiary,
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
    handleAddBeneficiary,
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
