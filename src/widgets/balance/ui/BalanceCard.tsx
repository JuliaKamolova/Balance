import React from 'react';

const BalanceCard: React.FC<{ children: React.ReactNode; 'aria-label'?: string }> = ({ children, ...aria }) => (
  <section {...aria} className="max-w-sm w-full p-4 border border-gray-200 rounded-lg bg-white shadow-sm">{children}</section>
);

export default BalanceCard;
