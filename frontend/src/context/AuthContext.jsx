import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const u = localStorage.getItem('bfsi_user');
      return u ? JSON.parse(u) : null;
    } catch { return null; }
  });

  const login = (userData, accessToken) => {
    setUser(userData);
    localStorage.setItem('bfsi_user', JSON.stringify(userData));
    localStorage.setItem('bfsi_token', accessToken);
    localStorage.setItem('token', accessToken);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('bfsi_user');
    localStorage.removeItem('bfsi_token');
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
  };

  const getToken = () => {
    return localStorage.getItem('bfsi_token') || localStorage.getItem('token') || null;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, getToken, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthContext;
