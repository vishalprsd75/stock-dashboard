import API from './api';

export const authService = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  getMe: () => API.get('/auth/me'),
};

export const userService = {
  getUsers: (search = '') => API.get(`/users?search=${search}`),
  getUser: (id) => API.get(`/users/${id}`),
  updateUser: (id, data) => API.put(`/users/${id}`, data),
  deleteUser: (id) => API.delete(`/users/${id}`),
  updateProfile: (data) => API.put('/users/profile/update', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

export const stockService = {
  getStocks: () => API.get('/stocks'),
  getStock: (id) => API.get(`/stocks/${id}`),
  createStock: (data) => API.post('/stocks', data),
  updateStock: (id, data) => API.put(`/stocks/${id}`, data),
  deleteStock: (id) => API.delete(`/stocks/${id}`),
};

export const portfolioService = {
  getPortfolio: () => API.get('/portfolio'),
  getSummary: () => API.get('/portfolio/summary'),
};

export const notificationService = {
  getUserNotifications: () => API.get('/notifications'),
  getAllNotifications: () => API.get('/notifications/all'),
  createNotification: (data) => API.post('/notifications', data),
  updateNotification: (id, data) => API.put(`/notifications/${id}`, data),
  deleteNotification: (id) => API.delete(`/notifications/${id}`),
  markAsRead: (id) => API.put(`/notifications/${id}/read`),
};

export const withdrawalService = {
  request: (data) => API.post('/withdrawals', data),
  getMyWithdrawals: () => API.get('/withdrawals/my'),
  getAllWithdrawals: (status = '') => API.get(`/withdrawals?status=${status}`),
  process: (id, data) => API.put(`/withdrawals/${id}`, data),
};
