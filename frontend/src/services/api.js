import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const hasConfiguredBackend =
  Boolean(import.meta.env.VITE_API_URL) ||
  (typeof window !== 'undefined' &&
    ['localhost', '127.0.0.1'].includes(window.location.hostname));

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 5000
});

// Request Interceptor: Attach JWT Token automatically
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Format or handle errors
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Terjadi kesalahan jaringan/server.';
    return Promise.reject(new Error(message));
  }
);

// --- 1. AUTH API [Sprint 2.5] ---
export const authApi = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  getMe: () => apiClient.get('/auth/me')
};

// --- 2. MASTER PRODUK API [Sprint 2.6 & 3.2] ---
export const productApi = {
  getAll: (params) => apiClient.get('/products', { params }),
  getById: (id) => apiClient.get(`/products/${id}`),
  create: (data) => apiClient.post('/products', data),
  update: (id, data) => apiClient.put(`/products/${id}`, data),
  delete: (id) => apiClient.delete(`/products/${id}`)
};

// --- 3. MASTER LAYANAN SERVIS API [Sprint 2.7] ---
export const serviceApi = {
  getAll: (params) => apiClient.get('/services', { params }),
  getById: (id) => apiClient.get(`/services/${id}`),
  create: (data) => apiClient.post('/services', data),
  update: (id, data) => apiClient.put(`/services/${id}`, data),
  delete: (id) => apiClient.delete(`/services/${id}`)
};

// --- 4. MASTER PELANGGAN & KENDARAAN API [Sprint 2.8] ---
export const customerApi = {
  getAll: (params) => apiClient.get('/customers', { params }),
  getById: (id) => apiClient.get(`/customers/${id}`),
  create: (data) => apiClient.post('/customers', data),
  update: (id, data) => apiClient.put(`/customers/${id}`, data),
  delete: (id) => apiClient.delete(`/customers/${id}`)
};

// --- 5. STOK MASUK & PERINGATAN KRITIS API [Sprint 3.1 & 3.2] ---
export const stockApi = {
  recordStockIn: (data) => apiClient.post('/stock/in', data),
  getAllStockIn: () => apiClient.get('/stock/in'),
  getLowStockAlerts: () => apiClient.get('/stock/low-alerts')
};

// --- 6. TRANSAKSI KASIR & VOID ROLLBACK API [Sprint 3.4 & 3.5] ---
export const transactionApi = {
  create: (data) => apiClient.post('/transactions', data),
  void: (id, reason) => apiClient.post(`/transactions/${id}/void`, { reason }),
  getAll: (params) => apiClient.get('/transactions', { params }),
  getById: (id) => apiClient.get(`/transactions/${id}`)
};

// --- 7. SPRINT 4: RIWAYAT SERVIS & REMINDER GANTI OLI [Sprint 4.1] ---
export const serviceRecordApi = {
  getAll: (params) => apiClient.get('/services-history', { params }),
  getReminders: () => apiClient.get('/services-history/reminders'),
  create: (data) => apiClient.post('/services-history', data)
};

// --- 8. SPRINT 4: DASHBOARD ANALITIK & STATISTIK [Sprint 4.3] ---
export const dashboardApi = {
  getStats: () => apiClient.get('/dashboard/stats')
};

// --- 9. SPRINT 4: LAPORAN PENJUALAN & JASA SERVIS [Sprint 4.4] ---
export const reportApi = {
  getFinancial: (params) => apiClient.get('/reports', { params })
};

export default apiClient;
