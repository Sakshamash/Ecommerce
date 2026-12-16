import api from './api';

export const fetchCurrentUser = () => api.get('/auth/me');
export const loginRequest = (credentials) => api.post('/auth/login', credentials);
export const registerRequest = (userData) => api.post('/auth/register', userData);
export const logoutRequest = () => api.post('/auth/logout');
