import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from './apiConfig';

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// AUTH
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const forgotPassword = (data) => api.post('/auth/forgot-password', data);
export const getMe = () => api.get('/auth/me');

// PROFILE
export const updateProfile = (data) => api.put('/profile/update', data);
export const updatePassword = (data) => api.put('/profile/password', data);

// SUBJECTS
export const getSubjects = () => api.get('/subjects');
export const createSubject = (data) => api.post('/subjects', data);
export const updateSubject = (id, data) => api.put(`/subjects/${id}`, data);
export const deleteSubject = (id) => api.delete(`/subjects/${id}`);

// ATTENDANCE
export const getAttendance = (params) => api.get('/attendance', { params });
export const getAllAttendance = (params) => api.get('/attendance/all', { params });
export const markAttendance = (data) => api.post('/attendance/mark', data);
export const deleteAttendance = (id) => api.delete(`/attendance/${id}`);
export const getStats = (params) => api.get('/attendance/stats', { params });
export const getMonthlyReport = (params) => api.get('/attendance/monthly-report', { params });

export default api;
