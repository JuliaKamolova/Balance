import React from 'react';

const HeaderLogoutButton: React.FC<{ onLogout: () => void; topOffsetClass?: string; }> = ({ onLogout, topOffsetClass = 'top-[4.5rem]' }) => (
  <header aria-label="Действия аккаунта">
    <div className={`fixed right-5 ${topOffsetClass} z-[9000]`}>
      <button type="button" onClick={onLogout} title="Выйти из аккаунта" aria-label="Выйти из аккаунта"
        className="px-3 py-2 bg-gray-100 text-gray-900 border border-gray-200 rounded-md text-sm hover:bg-gray-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600">
        Выход
      </button>
    </div>
  </header>
);

export default HeaderLogoutButton;
