import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client from '../api/client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newInquiryCount, setNewInquiryCount] = useState(0);

  const fetchNewInquiryCount = async () => {
    if (!user) return;
    try {
      const res = await client.get('api/get-new-inquiry-count.php');
      if (res.data.success) {
        setNewInquiryCount(res.data.count);
      }
    } catch (err) {
      console.error('Failed to fetch new inquiry count:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNewInquiryCount();
      // Polling every 60 seconds
      const interval = setInterval(fetchNewInquiryCount, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
        
        // Optionally verify with backend
        const res = await client.get('backend/api/auth.php?action=me');
        if (res.data.success) {
          setUser(res.data.user);
          await AsyncStorage.setItem('user', JSON.stringify(res.data.user));
        } else {
          await AsyncStorage.removeItem('user');
          setUser(null);
        }
      } catch (err) {
        // If 401 Unauthorized, the session has expired or is invalid
        if (err.response?.status === 401) {
          await AsyncStorage.removeItem('user');
          setUser(null);
        } else {
          console.error('Auth check failed:', err);
        }
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await client.post('backend/api/auth.php?action=login', { email, password });
      if (res.data.success) {
        setUser(res.data.user);
        await AsyncStorage.setItem('user', JSON.stringify(res.data.user));
        return { success: true, user: res.data.user };
      }
      return { success: false, error: res.data.error || res.data.message || 'Invalid credentials' };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || err.response?.data?.message || 'Network error' };
    }
  };

  const register = async (userData) => {
    try {
      const payload = {
        ...userData,
        role: userData.role === 'landlord' ? 'landlord' : 'tenant'
      };
      const res = await client.post('backend/api/auth.php?action=register', payload);
      if (res.data.success) {
        setUser(res.data.user);
        await AsyncStorage.setItem('user', JSON.stringify(res.data.user));
        return { success: true, user: res.data.user };
      }
      return { success: false, error: res.data.error || res.data.message || 'Registration failed' };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || err.response?.data?.message || 'Network error' };
    }
  };

  const logout = async () => {
    try {
      await client.post('backend/api/auth.php?action=logout', {});
      setUser(null);
      await AsyncStorage.removeItem('user');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, newInquiryCount, fetchNewInquiryCount }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
