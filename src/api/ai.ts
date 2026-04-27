import client from './client';

export const getSuggestionAPI = () => {
  return client.post('/ai/suggestion');
};

export const getHabitSuggestionAPI = (habitId) => {
  return client.post('/ai/habit-suggestion', { habitId });
};

export const askHabitQuestionAPI = (habitId, question) => {
  return client.post('/ai/habit-question', { habitId, question });
};
