import { apiClient } from '@shared/api/http';

export interface BalanceResponse { balance: number; }
export interface TopUpBalanceRequest { amount: number; comment?: string; }
export interface TopUpBalanceResponse { balance: number; transactionId?: string; }

export const getBalance = async (signal?: AbortSignal): Promise<BalanceResponse> => {
  const response = await apiClient.get<BalanceResponse>('/balance', { signal });
  return response.data;
};

export const topUpBalance = async (request: TopUpBalanceRequest, signal?: AbortSignal): Promise<TopUpBalanceResponse> => {
  const response = await apiClient.post<TopUpBalanceResponse>('/balance/top-up', request, { signal });
  return response.data;
};
