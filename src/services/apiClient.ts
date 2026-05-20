// Base URL for the .NET backend API
const API_BASE_URL = '';

interface ApiResponse<T = unknown> {
  data: T | null;
  error: string | null;
  ok: boolean;
}

async function request<T = unknown>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    // Handle 204 No Content - successful but no body
    if (response.status === 204) {
      return { data: null as T, error: null, ok: true };
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        data: null,
        error: data?.message || data?.title || `Error ${response.status}`,
        ok: false,
      };
    }

    return { data, error: null, ok: true };
  } catch (err: unknown) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error - تأكد إن السيرفر شغال',
      ok: false,
    };
  }
}

export const apiClient = {
  get<T = unknown>(endpoint: string, headers?: Record<string, string>) {
    return request<T>(endpoint, { method: 'GET', headers });
  },
  post<T = unknown>(endpoint: string, body?: unknown, headers?: Record<string, string>) {
    return request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
      headers,
    });
  },
  put<T = unknown>(endpoint: string, body?: unknown, headers?: Record<string, string>) {
    return request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
      headers,
    });
  },
  delete<T = unknown>(endpoint: string, headers?: Record<string, string>) {
    return request<T>(endpoint, { method: 'DELETE', headers });
  },
};

// Auth token management
let authToken: string | null = localStorage.getItem('modaber_auth_token');

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    localStorage.setItem('modaber_auth_token', token);
  } else {
    localStorage.removeItem('modaber_auth_token');
  }
};

export const getAuthHeaders = (): Record<string, string> => {
  return authToken ? { Authorization: `Bearer ${authToken}` } : {};
};

// ─── Auth API ───
export const authApi = {
  register(data: {
    name: string; email: string; password: string; confirmPassword: string;
    salary?: number; familySize?: number; livingCostLevel?: string; incomeStability?: string;
  }) {
    return apiClient.post('/api/Auth/register', data);
  },
  verifyEmail(data: { email: string; otp: string }) {
    return apiClient.post('/api/Auth/verify-email', data);
  },
  login(data: { email: string; password: string }) {
    return apiClient.post('/api/Auth/login', data);
  },
  validateToken() {
    return apiClient.get('/api/Auth/validate-token', getAuthHeaders());
  },
  forgotPassword(data: { email: string }) {
    return apiClient.post('/api/Auth/forgot-password', data);
  },
  verifyResetOtp(data: { email: string; otp: string }) {
    return apiClient.post('/api/Auth/verify-reset-otp', data);
  },
  resetPassword(data: { email: string; otp: string; newPassword: string }) {
    return apiClient.post('/api/Auth/reset-password', data);
  },
};

// ─── Alert API ───
export const alertApi = {
  getAll() {
    return apiClient.get('/api/Alert', getAuthHeaders());
  },
  markRead(id: number) {
    return apiClient.put(`/api/Alert/${id}/mark-read`, undefined, getAuthHeaders());
  },
  delete(id: number) {
    return apiClient.delete(`/api/Alert/${id}`, getAuthHeaders());
  },
};

// ─── Budget API ───
export const budgetApi = {
  createPlan(data: unknown) {
    return apiClient.post('/api/Budget/plan', data, getAuthHeaders());
  },
  getPlan(month?: number, year?: number) {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiClient.get(`/api/Budget/plan${query}`, getAuthHeaders());
  },
  saveAllocations(planId: number, allocations: unknown[]) {
    return apiClient.post(`/api/Budget/plan/${planId}/allocations`, allocations, getAuthHeaders());
  },
  getComparison(planId: number) {
    return apiClient.get(`/api/Budget/plan/${planId}/comparison`, getAuthHeaders());
  },
  getOptimizationScore() {
    return apiClient.get('/api/Budget/optimization-score', getAuthHeaders());
  },
};

// ─── Category API ───
export const categoryApi = {
  getAll() {
    return apiClient.get('/api/Category', getAuthHeaders());
  },
  create(data: unknown) {
    return apiClient.post('/api/Category', data, getAuthHeaders());
  },
};

// ─── Expense API ───
export const expenseApi = {
  create(data: unknown) {
    return apiClient.post('/api/Expense', data, getAuthHeaders());
  },
  getAll(page = 1, pageSize = 10) {
    return apiClient.get(`/api/Expense?page=${page}&pageSize=${pageSize}`, getAuthHeaders());
  },
  update(id: number, data: unknown) {
    return apiClient.put(`/api/Expense/${id}`, data, getAuthHeaders());
  },
  delete(id: number) {
    return apiClient.delete(`/api/Expense/${id}`, getAuthHeaders());
  },
  getByDateRange(start: string, end: string) {
    return apiClient.get(`/api/Expense/date-range?start=${start}&end=${end}`, getAuthHeaders());
  },
  getSummary() {
    return apiClient.get('/api/Expense/summary', getAuthHeaders());
  },
};

// ─── Investment API ───
export const investmentsApi = {
  getSuggestions(surplus?: number) {
    const query = surplus !== undefined ? `?surplus=${surplus}` : '';
    return apiClient.get(`/api/Investment/suggestions${query}`, getAuthHeaders());
  },
};

// ─── Prediction API ───
export const predictionApi = {
  predictPrices() {
    return apiClient.post('/api/Prediction/predict-prices', undefined, getAuthHeaders());
  },
  getMonthly(month?: number, year?: number) {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiClient.get(`/api/Prediction/monthly${query}`, getAuthHeaders());
  },
  getItemForecast(itemId: number) {
    return apiClient.get(`/api/Prediction/item/${itemId}/price-forecast`, getAuthHeaders());
  },
};

// ─── Recommendation API ───
export const recommendationApi = {
  getAll() {
    return apiClient.get('/api/Recommendation', getAuthHeaders());
  },
  generate() {
    return apiClient.post('/api/Recommendation/generate', undefined, getAuthHeaders());
  },
  apply(id: number) {
    return apiClient.put(`/api/Recommendation/${id}/apply`, undefined, getAuthHeaders());
  },
  getByPriority(priority: string) {
    return apiClient.get(`/api/Recommendation/priority/${priority}`, getAuthHeaders());
  },
};

// ─── Shopping API ───
export const shoppingApi = {
  getSmartList() {
    return apiClient.get('/api/Shopping/smart-list', getAuthHeaders());
  },
  generate() {
    return apiClient.post('/api/Shopping/smart-list/generate', undefined, getAuthHeaders());
  },
  modify(data: unknown) {
    return apiClient.post('/api/Shopping/smart-list/modify', data, getAuthHeaders());
  },
  logPurchases(data: unknown) {
    return apiClient.post('/api/Shopping/smart-list/log-purchases', data, getAuthHeaders());
  }
};

// ─── User / Profile API ───
export const profileApi = {
  get() {
    return apiClient.get('/api/User/profile', getAuthHeaders());
  },
  update(data: unknown) {
    return apiClient.put('/api/User/profile', data, getAuthHeaders());
  },
};


export const insightsApi = {
  getStatus() {
    return apiClient.get('/api/Insights/status', getAuthHeaders());
  },
  getBasic() {
    return apiClient.get('/api/Insights/basic', getAuthHeaders());
  },
  evaluateAchievements() {
    return apiClient.post('/api/Insights/achievements/evaluate', undefined, getAuthHeaders());
  }
};


export const savedItemsApi = {
  getAll() {
    return apiClient.get('/api/SavedItems', getAuthHeaders());
  },
  add(data: unknown) {
    return apiClient.post('/api/SavedItems', data, getAuthHeaders());
  },
  remove(id: number) {
    return apiClient.delete(`/api/SavedItems/${id}`, getAuthHeaders());
  }
};
// ─── Dashboard API ───
export const dashboardApi = {
  getSummary() {
    return apiClient.get('/api/User/dashboard', getAuthHeaders());
  },
};
