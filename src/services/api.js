import axios from 'axios';
import toast from 'react-hot-toast';

// Base backend URL
const HTTP_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
export const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws'; // WebSocket URL

const api = axios.create({
  baseURL: HTTP_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Response interceptor for stable error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      // Server responded with a status outside the 2xx range
      if (error.response.status === 422) {
        toast.error('Validation Error: Invalid data provided.');
      } else if (error.response.status >= 500) {
        toast.error('Server error. Please try again later.');
      } else {
        toast.error(error.response.data.detail || 'An unexpected error occurred.');
      }
    } else if (error.request) {
      // The request was made but no response was received
      toast.error('No response from backend. Is the server running?');
    } else {
      // Something happened in setting up the request
      toast.error('Network setup error: ' + error.message);
    }
    return Promise.reject(error);
  }
);

// Session endpoints
export const SessionAPI = {
  createSession: (data) => api.post('/sessions', data),
  getGlobalStats: () => api.get('/sessions/stats/global'),
  getSessions: (limit=10, skip=0) => api.get(`/sessions?limit=${limit}&skip=${skip}`),
  getSessionById: (sessionId) => api.get(`/sessions/${sessionId}`),
  deleteSession: (sessionId) => api.delete(`/sessions/${sessionId}`)
};

// AI Insights endpoints
export const AI_API = {
  getSummary: (data) => api.post('/ai-summary', data),
  getQuickInsights: (data) => api.post('/quick-ai-insights', data),
};

export default api;
