import api from './api';

/**
 * Authentication API calls.
 * All functions return the axios response — callers handle errors.
 */

export const registerUser = (payload) =>
  api.post('/auth/register', payload);

export const loginUser = (payload) =>
  api.post('/auth/login', payload);

export const logoutUser = () =>
  api.post('/auth/logout');

export const fetchMe = () =>
  api.get('/auth/me');

export const updateProfile = (payload) =>
  api.patch('/auth/me', payload);
