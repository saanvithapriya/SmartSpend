import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Expense API calls
export const expenseAPI = {
  // Create new expense
  create: (expenseData) => api.post('/expenses', expenseData),
  
  // Get all expenses with optional filters
  getAll: (params = {}) => api.get('/expenses', { params }),
  
  // Get expense statistics
  getStats: (period = 'month') => api.get('/expenses/stats', { params: { period } }),
  
  // Get saving suggestions
  getSuggestions: () => api.get('/expenses/suggestions'),
  
  // Delete expense
  delete: (id) => api.delete(`/expenses/${id}`)
};

export default api;