import { createContext, useContext, useState } from 'react';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  function login({ customer: userData, token: authToken, role: userRole }) {
    setCustomer(userData);
    setToken(authToken);
    setRole(userRole);
  }

  function logout() {
    setCustomer(null);
    setToken(null);
    setRole(null);
  }

  const value = {
    customer,
    token,
    role,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
