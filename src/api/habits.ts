import client from './client';

export const createHabitAPI = (data) => {
  return client.post('/habits/create', data);
};

export const getHabitsAPI = () => {
  return client.get('/habits');
};

export const logHabitAPI = (data) => {
  return client.post('/habits/log', data);
};

export const getHistoryAPI = (habitId, days = 30) => {
  const params = { days };
  if (habitId) params.habitId = habitId;
  return client.get('/habits/history', { params });
};

export const deleteHabitAPI = (habitId) => {
  return client.delete(`/habits/${habitId}`);
};

export const useInsuranceAPI = (habitId) => {
  return client.post(`/habits/${habitId}/insurance`);
};

export const renewInsuranceAPI = (habitId) => {
  return client.post(`/habits/${habitId}/insurance/renew`);
};
