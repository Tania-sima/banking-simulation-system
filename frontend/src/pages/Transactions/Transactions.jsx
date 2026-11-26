import React from 'react';

import QuickActions from '../../dashboard/QuickActions';
import TransactionTable from '../../transactions/TransactionTable';
import { useBank } from '../../context/BankContext/BankContextProvider';

const Transactions = () => {
  const {
    setActiveModal,
    transactions,
    handleDeleteTransaction,
  } = useBank();

  return (
    <div className="space-y-6">
      <QuickActions
        onOpenModal={(modalId) => setActiveModal(modalId)}
      />

      <TransactionTable
        transactions={transactions}
        onDeleteTransaction={handleDeleteTransaction}
      />
    </div>
  );
};

export default Transactions;