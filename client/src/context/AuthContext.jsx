import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const DEMO_STUDENTS = [
  {
    name: 'Aadil Sood',
    rollNumber: '2410991201',
    email: 'aadil.sood@chitkara.edu.in',
    department: 'CUIET - Computer Science & Engineering',
    role: 'Student'
  },
  {
    name: 'Rohit Sharma',
    rollNumber: '2410991202',
    email: 'rohit.cuiet@chitkara.edu.in',
    department: 'CUIET - AI & Machine Learning',
    role: 'Student'
  },
  {
    name: 'Simran Kaur',
    rollNumber: '2410991203',
    email: 'simran.k@chitkara.edu.in',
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

  const login = async (identifier, password) => {
    const res = await api.post('/auth/login', { identifier, password });
    if (res.data.success) {
      localStorage.setItem('chitkara_auth_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      return { success: true, user: res.data.user };
    }
    return { success: false, message: res.data.message };
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    if (res.data.success) {
      localStorage.setItem('chitkara_auth_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      return { success: true, user: res.data.user };
    }
    return { success: false, message: res.data.message };
  };

  const quickDemoLogin = async (index) => {
    const student = DEMO_STUDENTS[index] || DEMO_STUDENTS[0];
    return await login(student.rollNumber, 'password123');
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
