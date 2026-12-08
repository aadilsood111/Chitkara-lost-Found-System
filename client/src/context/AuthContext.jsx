import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const DEMO_STUDENTS = [
  {
    name: 'Alex Morgan',
    rollNumber: '2400000001',
    email: 'alex.morgan@chitkara.edu.in',
    department: 'CUIET - Computer Science & Engineering',
    role: 'Student'
  },
  {
    name: 'Jordan Lee',
    rollNumber: '2400000002',
    email: 'jordan.lee@chitkara.edu.in',
    department: 'CUIET - AI & Machine Learning',
    role: 'Student'
  },
  {
    name: 'Taylor Kim',
    rollNumber: '2400000003',
    email: 'taylor.kim@chitkara.edu.in',
    department: 'CUIET - Software Engineering',
    role: 'Student'
  }
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('chitkara_auth_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      const storedToken = localStorage.getItem('chitkara_auth_token');
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
          } else {
            logout();
          }
        } catch (err) {
          console.error('Session validation error:', err);
          logout();
        }
      }
      setLoading(false);
    };

    fetchCurrentUser();
  }, []);

  // Step 1: Validate Chitkara email & password, trigger OTP email
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  };

  // Step 2: Verify 6-digit OTP and complete login
  const verifyOtp = async (email, otp) => {
    const res = await api.post('/auth/verify-otp', { email, otp });
    if (res.data.success) {
      localStorage.setItem('chitkara_auth_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      return { success: true, user: res.data.user, message: res.data.message };
    }
    return { success: false, message: res.data.message };
  };

  const resendOtp = async (otpSessionToken) => {
    const res = await api.post('/auth/resend-otp', { otpSessionToken });
    return res.data;
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    if (res.data.success) {
      localStorage.setItem('chitkara_auth_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      return {
        success: true,
        user: res.data.user,
        message: res.data.message,
        emailSent: res.data.emailSent
      };
    }
    return { success: false, message: res.data.message };
  };

  const quickDemoLogin = async (index) => {
    const student = DEMO_STUDENTS[index] || DEMO_STUDENTS[0];
    return await login(student.email, 'password123');
  };

  const logout = () => {
    localStorage.removeItem('chitkara_auth_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        verifyOtp,
        resendOtp,
        register,
        quickDemoLogin,
        logout,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
