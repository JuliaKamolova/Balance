import { apiClient } from '@shared/api/http';

export interface LoginCredentials { login: string; password: string; }
export interface AuthResponse { accessToken: string; refreshToken: string; }

export const login = async (credentials: LoginCredentials, signal?: AbortSignal): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/login', credentials, { signal });
  return response.data;
};
