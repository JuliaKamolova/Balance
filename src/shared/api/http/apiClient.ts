import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig, AxiosRequestHeaders } from 'axios';
import { API_BASE_URL } from '@shared/config/env';
import { tokenStorage } from '@entities/auth';

let reqCounter = 0;
const nextId = () => `req-${++reqCounter}`;
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

type RequestMeta = { startTime?: number; requestId?: string; retryCount?: number; };
type InternalConfig = InternalAxiosRequestConfig & { _retry?: boolean; metadata?: RequestMeta; };

type QueueEntry = { resolve: (token: string | null) => void; reject: (error: AxiosError | null) => void; };

let isRefreshing = false;
let failedQueue: QueueEntry[] = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((p) => { if (error) p.reject(error); else p.resolve(token); });
  failedQueue = [];
};

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

function logStart(cfg: InternalConfig) {
  const m = (cfg.method || 'get').toUpperCase();
  const url = `${cfg.baseURL ?? ''}${cfg.url ?? ''}`;
  const id = cfg.metadata?.requestId;
  console.log(`[API][START] ${m} ${url} (id=${id})`);
}
function logOk(cfg: InternalConfig, status: number) {
  const m = (cfg.method || 'get').toUpperCase();
  const url = `${cfg.baseURL ?? ''}${cfg.url ?? ''}`;
  const id = cfg.metadata?.requestId;
  const dur = ((now() - (cfg.metadata?.startTime ?? 0))).toFixed(1);
  console.log(`[API][OK] ${m} ${url} ${status} ${dur}ms (id=${id})`);
}
function logAbort(err: AxiosError) {
  const cfg = err.config as InternalConfig | undefined;
  const m = (cfg?.method || 'get').toUpperCase();
  const url = `${cfg?.baseURL ?? ''}${cfg?.url ?? ''}`;
  console.warn(`[API][ABORTED] ${m} ${url} code=${err.code}`);
}
function logError(err: AxiosError) {
  const cfg = err.config as InternalConfig | undefined;
  const m = (cfg?.method || 'get').toUpperCase();
  const url = `${cfg?.baseURL ?? ''}${cfg?.url ?? ''}`;
  console.groupCollapsed(`[API][ERROR] ${m} ${url} ${err.response?.status ?? ''}`);
  console.log('message', err.message);
  console.log('data', err.response?.data);
  console.log('headers', err.response?.headers);
  console.log('config', cfg);
  console.groupEnd();
}

apiClient.interceptors.request.use((cfg) => {
  const c = cfg as InternalConfig;
  const token = tokenStorage.getAccessToken();
  if (token) {
    c.headers = c.headers ?? {};
    (c.headers as AxiosRequestHeaders).Authorization = `Bearer ${token}`;
  }
  c.metadata = { ...(c.metadata ?? {}), startTime: now(), requestId: nextId(), retryCount: c.metadata?.retryCount ?? 0 };
  logStart(c);
  return c;
});

apiClient.interceptors.response.use(
  (res) => { logOk(res.config as InternalConfig, res.status); return res; },
  async (error: AxiosError) => {
    if (error.code === 'ERR_CANCELED') { logAbort(error); return Promise.reject(error); }
    const original = error.config as InternalConfig;
    const status = error.response?.status;

    if (status === 500 && original && !original._retry) {
      original._retry = true;
      original.metadata = { ...(original.metadata ?? {}), retryCount: (original.metadata?.retryCount ?? 0) + 1, startTime: now() };
      console.warn('[API][RETRY] 500 -> retry after 3s');
      await new Promise((r) => setTimeout(r, 3000));
      return apiClient(original);
    }

    if (status === 401 && original && !original._retry) {
      if (isRefreshing) {
        return new Promise<string | null>((resolve, reject) => {
          failedQueue.push({ resolve: (t) => resolve(t), reject: (e) => reject(e ?? new Error('Refresh failed')) });
        }).then((token) => {
          if (original.headers) (original.headers as AxiosRequestHeaders).Authorization = `Bearer ${token ?? ''}`;
          return apiClient(original);
        });
      }
      original._retry = true;
      isRefreshing = true;

      const refreshToken = tokenStorage.getRefreshToken();
      if (!refreshToken) {
        tokenStorage.clearTokens();
        processQueue(error, null);
        isRefreshing = false;
        logError(error);
        return Promise.reject(error);
      }
      try {
        interface RefreshResponse { accessToken: string; refreshToken: string }
        const resp = await axios.post<RefreshResponse>(`${API_BASE_URL}/auth/refresh`, { refreshToken });
        const { accessToken, refreshToken: newRefresh } = resp.data;
        tokenStorage.setTokens(accessToken, newRefresh);
        if (original.headers) (original.headers as AxiosRequestHeaders).Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);
        isRefreshing = false;
        return apiClient(original);
      } catch (e) {
        processQueue(e as AxiosError, null);
        tokenStorage.clearTokens();
        isRefreshing = false;
        logError(e as AxiosError);
        return Promise.reject(e);
      }
    }

    logError(error);
    return Promise.reject(error);
  }
);

export default apiClient;
