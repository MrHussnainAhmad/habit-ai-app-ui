import client from './client';

export const getProfileAPI = () => {
  return client.get('/users/me');
};

export const updateNameAPI = (name) => {
  return client.patch('/users/name', { name });
};

export const updateCoachPersonaAPI = (coachPersona) => {
  return client.patch('/users/coach', { coachPersona });
};

export const deleteAccountAPI = () => {
  return client.delete('/users/me');
};
