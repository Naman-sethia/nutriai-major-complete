import axios from 'axios';

const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({ baseURL: BASE });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Auth
export const register     = (d) => api.post('/api/auth/register', d);
export const login        = (d) => api.post('/api/auth/login', d);
export const getProfile   = ()  => api.get('/api/auth/profile');
export const updateProfile = (d) => api.put('/api/auth/profile', d);

// Diet & Health
export const saveHealthData     = (d) => api.post('/api/diet/health', d);
export const getLatestHealth    = ()  => api.get('/api/diet/health/latest');
export const getHealthHistory   = ()  => api.get('/api/diet/health/history');
export const generateDietPlan   = (d) => api.post('/api/diet/generate', d);
export const getLatestDietPlan  = ()  => api.get('/api/diet/latest');
export const getAllDietPlans     = ()  => api.get('/api/diet/all');

// Food Scanner
export const scanFood        = (d) => api.post('/api/food/scan', d);
export const getTodayFood    = ()  => api.get('/api/food/today');
export const addManualFood   = (d) => api.post('/api/food/manual', d);
export const deleteFoodLog   = (id) => api.delete(`/api/food/${id}`);

// Recipe
export const generateRecipe  = (d) => api.post('/api/recipe/generate', d);
export const getQuickRecipes = (goal) => api.get(`/api/recipe/quick?healthGoal=${goal}`);

// Progress
export const getProgressData = () => api.get('/api/progress/data');
export const analyzeProgress = () => api.get('/api/progress/analyze');

// Tracker
export const logWater          = (d) => api.post('/api/tracker/water', d);
export const getTodayWater     = ()  => api.get('/api/tracker/water/today');
export const logExercise       = (d) => api.post('/api/tracker/exercise', d);
export const getTodayExercise  = ()  => api.get('/api/tracker/exercise/today');
export const getWeeklyExercise = ()  => api.get('/api/tracker/exercise/weekly');

// Chat
export const sendMessage    = (d) => api.post('/api/chat/message', d);
export const getChatHistory = ()  => api.get('/api/chat/history');
export const clearChat      = ()  => api.delete('/api/chat/clear');

// Report
export const downloadReport = () => api.get('/api/report/generate', { responseType: 'blob' });

export default api;
