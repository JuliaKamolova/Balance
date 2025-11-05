import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { tokenStorage } from '@entities/auth';
import { getBalance, topUpBalance } from '@entities/balance';
import { ToastContainer, SkipLink } from '@shared/ui';
import { HeaderLogoutButton } from '@widgets/header';
import { BalanceCard, BalanceSummary } from '@widgets/balance';
import { LoginForm } from '@features/auth/login';
import { TopUpForm, TopUpPayload } from '@features/wallet/top-up';
import { RequestRaceGuard, useToast } from '@shared/lib';

const MIN_TOPUP = 100;
const MAX_COMMENT = 200;

const BalancePage: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentBalance, setCurrentBalance] = useState(0);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [topUpLoading, setTopUpLoading] = useState(false);

  const { toasts, showError, showSuccess, removeToast } = useToast();
  const topUpBtnRef = useRef<HTMLButtonElement | null>(null);
  const raceRef = useRef(new RequestRaceGuard<'balance' | 'topup'>());
  const race = raceRef.current;

  const handleLogout = useCallback(() => {
    tokenStorage.clearTokens();
    setIsAuthenticated(false);
    setCurrentBalance(0);
    setIsTopUpOpen(false);
    setLoading(false);
    setTopUpLoading(false);
    race.cancelAll();
  }, [race]);

  const loadBalance = useCallback(async () => {
    const { controller, id } = race.next('balance');
    setLoading(true);
    try {
      const response = await getBalance(controller.signal);
      if (!race.isLatest('balance', id)) return;
      setCurrentBalance(response.balance);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.code === 'ERR_CANCELED') return;
      let errorMessage = 'Ошибка загрузки баланса';
      if (axios.isAxiosError(err)) {
        errorMessage = (err.response?.data as { message?: string } | undefined)?.message ?? err.message ?? errorMessage;
        if (err.response?.status === 401) handleLogout();
      } else if (err instanceof Error) {
        errorMessage = err.message || errorMessage;
      }
      showError(errorMessage);
    } finally {
      if (race.isLatest('balance', id)) setLoading(false);
      race.complete('balance', id);
    }
  }, [showError, handleLogout, race]);

  useEffect(() => {
    const accessToken = tokenStorage.getAccessToken();
    if (accessToken) {
      setIsAuthenticated(true);
      loadBalance();
    }
    return () => race.cancelAll();
  }, [loadBalance, race]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setIsTopUpOpen(false);
    setTopUpLoading(false);
    loadBalance();
  };

  const handleOpenTopUp = () => setIsTopUpOpen(true);
  const handleCloseTopUp = () => {
    setIsTopUpOpen(false);
    setTimeout(() => topUpBtnRef.current?.focus(), 0);
  };

  const handlePay = async ({ amount, comment }: TopUpPayload) => {
    const { controller, id } = race.next('topup');
    setTopUpLoading(true);
    try {
      await topUpBalance({ amount, comment: comment || undefined }, controller.signal);
      await loadBalance();
      showSuccess(`Баланс успешно пополнен на ${amount.toLocaleString('ru-RU')} ₽`);
      handleCloseTopUp();
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.code === 'ERR_CANCELED') return;
      let errorMessage = 'Ошибка пополнения баланса';
      if (axios.isAxiosError(err)) {
        errorMessage = (err.response?.data as { message?: string } | undefined)?.message ?? err.message ?? errorMessage;
        if (err.response?.status === 401) handleLogout();
      } else if (err instanceof Error) {
        errorMessage = err.message || errorMessage;
      }
      showError(errorMessage);
    } finally {
      if (race.isLatest('topup', id)) setTopUpLoading(false);
      race.complete('topup', id);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex justify-center items-center min-h-screen p-5">
        <LoginForm onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  return (
    <>
      <SkipLink targetId="main" />
      <ToastContainer toasts={toasts} onClose={removeToast} />
      <HeaderLogoutButton onLogout={handleLogout} />

      <main id="main" role="main" aria-labelledby="balance-page-title" className="flex justify-center items-start min-h-screen p-5 pt-[10vh]">
        <h1 id="balance-page-title" className="sr-only">Баланс и пополнение</h1>

        <BalanceCard aria-label="Карточка баланса и пополнение">
          <BalanceSummary
            currentBalance={currentBalance}
            loading={loading}
            isTopUpOpen={isTopUpOpen}
            onOpenTopUp={handleOpenTopUp}
            topUpBtnRef={topUpBtnRef}
            topUpFormId="topup-form"
          />

          {isTopUpOpen && (
            <TopUpForm
              id="topup-form"
              minAmount={MIN_TOPUP}
              maxCommentLength={MAX_COMMENT}
              loading={topUpLoading}
              onSubmit={handlePay}
              onCancel={handleCloseTopUp}
              onInvalid={showError}
              autoFocusAmount
            />
          )}
        </BalanceCard>
      </main>
    </>
  );
};

export default BalancePage;
