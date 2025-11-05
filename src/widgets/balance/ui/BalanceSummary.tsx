import React from 'react';

const BalanceSummary: React.FC<{
  currentBalance: number; loading: boolean; isTopUpOpen: boolean;
  onOpenTopUp: () => void; topUpBtnRef?: React.RefObject<HTMLButtonElement>; topUpFormId?: string;
}> = ({ currentBalance, loading, isTopUpOpen, onOpenTopUp, topUpBtnRef, topUpFormId }) => (
  <div className="flex justify-between items-center mb-3">
    <div aria-live="polite" aria-atomic="true" aria-busy={loading}>
      <div className="text-xs text-gray-500">Текущий баланс</div>
      {loading ? <div className="text-xl font-semibold text-gray-400">Загрузка…</div>
        : <div className="text-xl font-semibold">{currentBalance.toLocaleString('ru-RU')} ₽</div>}
    </div>
    <div className="flex">
      <button ref={topUpBtnRef} type="button" onClick={onOpenTopUp} disabled={loading}
        aria-expanded={isTopUpOpen} aria-controls={topUpFormId}
        className={`px-3 py-2 text-white rounded-md text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600 ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-700 hover:bg-blue-800 cursor-pointer'}`}>
        Пополнить
      </button>
    </div>
  </div>
);

export default BalanceSummary;
