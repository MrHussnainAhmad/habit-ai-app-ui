import client from './client';

export const loginAPI = (email, password) => {
  return client.post('/auth/login', { email, password });
};

export const signupAPI = (email, password) => {
  return client.post('/auth/signup', { email, password });
};

export const requestPasswordResetAPI = (email) => {
  return client.post('/auth/request-password-reset', { email });
};

export const resetPasswordAPI = (email, code, newPassword) => {
  return client.post('/auth/reset-password', { email, code, newPassword });
};

export const changePasswordAPI = (currentPassword, newPassword) => {
  return client.post('/auth/change-password', { currentPassword, newPassword });
};
