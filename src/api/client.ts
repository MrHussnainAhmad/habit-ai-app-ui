import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getDevHost = () => {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest?.debuggerHost ||
    (Constants as any).manifest2?.extra?.expoClient?.hostUri;
  return hostUri ? hostUri.split(':')[0] : null;
};

// Auto-detect correct URL (dev) with override (prod/dev)
const getBaseURL = () => {
  const envUrl =
    (globalThis as any).process?.env?.EXPO_PUBLIC_API_BASE_URL ||
    (Constants as any).expoConfig?.extra?.EXPO_PUBLIC_API_BASE_URL;
  if (envUrl) return envUrl;

  const devHost = getDevHost();
  if (__DEV__ && devHost) {
    return `http://${devHost}:5000`;
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000'; // Android emulator
  }

  return 'http://localhost:5000'; // iOS simulator
};

const client = axios.create({
  baseURL: getBaseURL(),
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

client.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error || error.message || 'Something went wrong';
    return Promise.reject({
      message,
      response: error.response,
      code: error.code,
      isNetworkError: !error.response,
    });
  }
);

export default client;
