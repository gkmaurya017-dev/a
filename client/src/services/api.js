import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach auth token to every request
api.interceptors.request.use(async (config) => {
  const { auth } = await import('./firebase');
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.error || err.message || 'Something went wrong';
    console.error('API Error:', message);
    return Promise.reject(err);
  }
);

// ─── Stock endpoints ────────────────────────────────
export const searchStocks = (query) =>
  api.get(`/stocks/search?q=${encodeURIComponent(query)}`);

export const getStockOverview = (ticker) =>
  api.get(`/stocks/${ticker}`);

export const getStockFinancials = (ticker) =>
  api.get(`/stocks/${ticker}/financials`);

export const getStockPrice = (ticker) =>
  api.get(`/stocks/${ticker}/price`);

// ─── Analysis endpoints ─────────────────────────────
export const runRiskAnalysis = (ticker) =>
  api.post(`/analysis/${ticker}`);

export const getAnalysisHistory = () =>
  api.get('/analysis/history');

export const getAnalysisById = (id) =>
  api.get(`/analysis/${id}`);

// ─── Watchlist endpoints ────────────────────────────
export const getWatchlist = () =>
  api.get('/watchlist');

export const addToWatchlist = (ticker, companyName) =>
  api.post('/watchlist', { ticker, companyName });

export const removeFromWatchlist = (id) =>
  api.delete(`/watchlist/${id}`);

export default api;
