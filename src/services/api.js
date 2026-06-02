import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ---- Auth ----
export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

// ---- Tickets ----
export const ticketApi = {
  submit: (data) => api.post('/tickets/submit', data),
  getAll: () => api.get('/tickets'),
  getById: (id) => api.get(`/tickets/${id}`),
  track: (num) => api.get(`/tickets/track/${num}`),
  update: (id, data) => api.put(`/tickets/${id}`, data),
  delete: (id) => api.delete(`/tickets/${id}`),
  addNote: (id, data) => api.post(`/tickets/${id}/notes`, data),
  getStats: () => api.get('/tickets/stats/dashboard'),
};

// ---- Users ----
export const userApi = {
  getAll: () => api.get('/users'),
  getAgents: () => api.get('/users/agents'),
  toggleActive: (id) => api.patch(`/users/${id}/toggle-active`),
};

export default api;
