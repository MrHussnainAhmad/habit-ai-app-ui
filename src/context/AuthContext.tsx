import React, { createContext, useState, useContext, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { loginAPI, signupAPI } from '../api/auth';

const AuthContext = createContext();
const WELCOME_KEY = 'welcome_pending';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    loadToken();
  }, []);

  const loadToken = async () => {
    try {
      const token = await SecureStore.getItemAsync('token');
      const userData = await SecureStore.getItemAsync('user');
      if (token && userData) {
        setUser(JSON.parse(userData));
      }
      const welcome = await SecureStore.getItemAsync(WELCOME_KEY);
      setShowWelcome(welcome === '1');
    } catch (err) {
      console.error('Token load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await loginAPI(email, password);
    const { token, user: userData } = res.data;
    await SecureStore.setItemAsync('token', token);
    await SecureStore.setItemAsync('user', JSON.stringify(userData));
    setUser(userData);
  };

  const signup = async (email, password) => {
    const res = await signupAPI(email, password);
    const { token, user: userData } = res.data;
    await SecureStore.setItemAsync('token', token);
    await SecureStore.setItemAsync('user', JSON.stringify(userData));
    await SecureStore.setItemAsync(WELCOME_KEY, '1');
    setShowWelcome(true);
    setUser(userData);
  };

  const updateUser = async (updates) => {
    setUser((prev) => {
      const next = { ...prev, ...updates };
      SecureStore.setItemAsync('user', JSON.stringify(next));
      return next;
    });
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('user');
    await SecureStore.deleteItemAsync(WELCOME_KEY);
    setShowWelcome(false);
    setUser(null);
  };

  const clearWelcome = async () => {
    await SecureStore.deleteItemAsync(WELCOME_KEY);
    setShowWelcome(false);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, signup, logout, updateUser, showWelcome, clearWelcome }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
