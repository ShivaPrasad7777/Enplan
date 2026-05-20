import React from 'react';
import MasterGroupPage from './MasterGroupPage';

/**
 * Transaction Master Group Page
 * 
 * This component renders the detailed view when a user clicks the "Open" icon
 * on any Transaction Master record. It reuses the MasterGroupPage layout by
 * passing "Transaction" as the group name.
 * 
 * Navigation:
 * - URL format: /masters/transaction or /masters/transaction/:tableName
 * - Clicking the Transaction Master tab navigates back to /masters/transactional
 */
const TransactionMasterGroupPage: React.FC = () => {
  return <MasterGroupPage groupName="Transaction" />;
};

export default TransactionMasterGroupPage;
